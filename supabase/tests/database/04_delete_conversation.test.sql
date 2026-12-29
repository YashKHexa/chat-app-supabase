-- Who can delete a chat, and what the others still see.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create schema tests;
grant usage on schema tests to authenticated, anon;
create function tests.sign_in(p_user uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims',
           json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
$$;

insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'alice@test.local'),
  ('b0000000-0000-4000-8000-000000000002', 'bob@test.local'),
  ('c0000000-0000-4000-8000-000000000003', 'carol@test.local');

create table tests.ids (name text primary key, id uuid);
grant all on tests.ids to authenticated;

-- ------------------------------------------------ empty direct chat
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
insert into tests.ids values ('direct', public.create_direct_conversation('b0000000-0000-4000-8000-000000000002'));
select is((select count(*)::int from public.list_conversations()), 1, 'an empty chat is shown to the person who opened it');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.list_conversations()), 0, 'an empty chat is not shown to the other person');
select public.create_direct_conversation('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from public.list_conversations()), 1, 'it is shown once they open it too');

-- ------------------------------------------------ deleting a direct chat
insert into public.messages (id, conversation_id, body)
select '10000000-0000-4000-8000-000000000001', id, 'Old secret' from tests.ids where name = 'direct';

select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select throws_ok($$select public.delete_conversation((select id from tests.ids where name = 'direct'))$$,
  'P0002', null, 'an outsider cannot delete a chat');

select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.delete_conversation((select id from tests.ids where name = 'direct'));
select is((select count(*)::int from public.list_conversations()), 0, 'a deleted chat leaves the list');
select is((select count(*)::int from public.messages), 0, 'its messages cannot be read any more');
select is((select count(*)::int from public.search_messages('secret')), 0, 'its messages cannot be found any more');
select throws_ok($$select cleared_at from public.conversation_members$$, '42501', null, 'nobody can look up who deleted a chat');

select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select is((select last_message_body from public.list_conversations()), 'Old secret', 'the other person keeps the chat');
select is((select count(*)::int from public.messages), 1, 'the other person keeps the messages');

-- ------------------------------------------------ coming back
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select is(public.create_direct_conversation('b0000000-0000-4000-8000-000000000002'),
  (select id from tests.ids where name = 'direct'), 'starting the chat again opens the same one');
select ok((select last_message_body is null and unread_count = 0 from public.list_conversations()), 'it starts out empty');
select public.delete_conversation((select id from tests.ids where name = 'direct'));

select tests.sign_in('b0000000-0000-4000-8000-000000000002');
insert into public.messages (conversation_id, body) select id, 'New message' from tests.ids where name = 'direct';
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select ok((select last_message_body = 'New message' and unread_count = 1 from public.list_conversations()),
  'a new message brings the chat back');
select is((select string_agg(body, ',') from public.messages), 'New message', 'without the deleted messages');

-- ------------------------------------------------ deleted by both
select public.delete_conversation((select id from tests.ids where name = 'direct'));
reset role;
select is((select count(*)::int from public.messages where conversation_id = (select id from tests.ids where name = 'direct')),
  2, 'nothing is removed while one person still has the chat');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select public.delete_conversation((select id from tests.ids where name = 'direct'));
reset role;
select is((select count(*)::int from public.conversations where id = (select id from tests.ids where name = 'direct')),
  0, 'the chat is removed once both have deleted it');
select is((select count(*)::int from public.messages where id = '10000000-0000-4000-8000-000000000001'),
  0, 'and so are its messages');

-- ------------------------------------------------ groups
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
insert into tests.ids values ('group', public.create_group('Team', array[
  'b0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000003']::uuid[]));
select public.set_member_role((select id from tests.ids where name = 'group'), 'b0000000-0000-4000-8000-000000000002', 'admin');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select throws_ok($$select public.delete_conversation((select id from tests.ids where name = 'group'))$$,
  '42501', null, 'an admin cannot delete the group');
select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select throws_ok($$select public.delete_conversation((select id from tests.ids where name = 'group'))$$,
  '42501', null, 'a member cannot delete the group');
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.delete_conversation((select id from tests.ids where name = 'group'));
reset role;
select is((select count(*)::int from public.conversations where id = (select id from tests.ids where name = 'group')),
  0, 'the owner can delete the group for everyone');

select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select public.delete_conversation(gen_random_uuid())$$, '42501', null, 'signed-out visitors cannot delete chats');
reset role;

select * from finish();
rollback;
