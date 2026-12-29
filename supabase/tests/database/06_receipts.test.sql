-- Who can mark messages as delivered or seen, and who is told.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create schema tests;
grant usage on schema tests to authenticated;
create function tests.sign_in(p_user uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims',
           json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
$$;

insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'alice@test.local'),
  ('b0000000-0000-4000-8000-000000000002', 'bob@test.local'),
  ('c0000000-0000-4000-8000-000000000003', 'carol@test.local');
insert into public.conversations (id, type, title, last_message_at)
values ('e0000000-0000-4000-8000-000000000005', 'group', 'Team', now() - interval '1 day');
insert into public.conversation_members (conversation_id, user_id, last_read_at, last_delivered_at)
select 'e0000000-0000-4000-8000-000000000005', id, now() - interval '1 day', now() - interval '1 day'
from auth.users
where id in ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002');

create function tests.receipts(p_user uuid) returns int language sql security definer as $$
  select count(*)::int from realtime.messages
  where topic = 'conversation:e0000000-0000-4000-8000-000000000005'
    and event = 'receipt' and payload ->> 'user_id' = p_user::text;
$$;
create view tests.bob as
  select last_delivered_at, last_read_at from public.conversation_members
  where conversation_id = 'e0000000-0000-4000-8000-000000000005'
    and user_id = 'b0000000-0000-4000-8000-000000000002';
alter view tests.bob set (security_invoker = true);
grant select on tests.bob to authenticated;

-- ------------------------------------------------ sent
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
insert into public.messages (conversation_id, body) values ('e0000000-0000-4000-8000-000000000005', 'Hello');
select ok((select last_delivered_at < now() and last_read_at < now() from tests.bob), 'a new message is not delivered or seen yet');
select public.mark_delivered();
select ok((select last_delivered_at < now() from tests.bob), 'the sender cannot mark it as delivered to someone else');
select throws_ok($$update public.conversation_members set last_delivered_at = now()$$, '42501', null, 'the marker cannot be set directly');

-- ------------------------------------------------ delivered
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select public.mark_delivered();
select public.mark_delivered();
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select ok((select last_delivered_at = created_at and last_read_at < created_at from tests.bob, public.messages), 'the sender sees that it was delivered, and not read');
select is(tests.receipts('b0000000-0000-4000-8000-000000000002'), 1, 'people with the chat open are told once');

-- ------------------------------------------------ seen
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select public.mark_read(conversation_id, created_at) from public.messages;
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select ok((select last_read_at = created_at from tests.bob, public.messages), 'the sender sees that it was read');
select is(tests.receipts('b0000000-0000-4000-8000-000000000002'), 2, 'people with the chat open are told that it was read');
select isnt(tests.receipts('a0000000-0000-4000-8000-000000000001'), 0, 'sending also tells the others that the earlier messages were read');

-- ------------------------------------------------ outsiders
select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from tests.bob), 0, 'an outsider cannot see who read what');
reset role;
select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select public.mark_delivered()$$, '42501', null, 'signed-out visitors cannot mark anything');
reset role;

select * from finish();
rollback;
