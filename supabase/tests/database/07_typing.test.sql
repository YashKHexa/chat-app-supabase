-- Who can say that they are typing, and who is told.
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
  ('c0000000-0000-4000-8000-000000000003', 'carol@test.local'),
  ('d0000000-0000-4000-8000-000000000004', 'dave@test.local');
update public.profiles set display_name = 'Alice' where id = 'a0000000-0000-4000-8000-000000000001';
insert into public.conversations (id, type, title) values ('e0000000-0000-4000-8000-000000000005', 'group', 'Team');
insert into public.conversation_members (conversation_id, user_id)
select 'e0000000-0000-4000-8000-000000000005', id from auth.users
where id in ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000003');

create view tests.typing as
  select topic, payload, private from realtime.messages
  where event = 'typing' and payload ->> 'conversation_id' = 'e0000000-0000-4000-8000-000000000005';

-- ------------------------------------------------ members
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.send_typing('e0000000-0000-4000-8000-000000000005', true);
reset role;
select set_eq('select topic from tests.typing',
  array['user:b0000000-0000-4000-8000-000000000002', 'user:c0000000-0000-4000-8000-000000000003'],
  'every other member is told, and nobody else');
select ok((select bool_and(private) from tests.typing), 'only on private channels');
select is((select payload - 'id' from tests.typing limit 1),
  '{"conversation_id": "e0000000-0000-4000-8000-000000000005", "user_id": "a0000000-0000-4000-8000-000000000001", "name": "Alice", "typing": true}'::jsonb,
  'they are told who is typing, and where');

-- ------------------------------------------------ outsiders
select tests.sign_in('d0000000-0000-4000-8000-000000000004');
select public.send_typing('e0000000-0000-4000-8000-000000000005', true);
reset role;
select is((select count(*)::int from tests.typing), 2, 'an outsider cannot say that they are typing');
select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select public.send_typing('e0000000-0000-4000-8000-000000000005', true)$$, '42501', null, 'neither can signed-out visitors');
reset role;

select * from finish();
rollback;
