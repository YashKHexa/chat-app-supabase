-- Who can read, send, edit, delete and search messages, and who can manage groups.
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
  ('c0000000-0000-4000-8000-000000000003', 'carol@test.local'),
  ('d0000000-0000-4000-8000-000000000004', 'dave@test.local');
update public.profiles set
  username = split_part(u.email, '@', 1) || '_pgtap', display_name = initcap(split_part(u.email, '@', 1)),
  onboarded_at = now()
from auth.users u
where u.id = profiles.id and u.email in ('alice@test.local', 'bob@test.local', 'carol@test.local', 'dave@test.local');

create table tests.ids (name text primary key, id uuid);
grant all on tests.ids to authenticated;

-- ------------------------------------------------ direct chat
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
insert into tests.ids values ('direct', public.create_direct_conversation('b0000000-0000-4000-8000-000000000002'));
select is(
  public.create_direct_conversation('b0000000-0000-4000-8000-000000000002'),
  (select id from tests.ids where name = 'direct'), 'opening the same direct chat twice returns the same one');
select throws_ok(
  $$select public.create_direct_conversation('a0000000-0000-4000-8000-000000000001')$$,
  '22023', null, 'cannot start a chat with yourself');
select lives_ok($$
  insert into public.messages (id, conversation_id, body)
  select '10000000-0000-4000-8000-000000000001', id, 'Hello world from Alice' from tests.ids where name = 'direct'
$$, 'a member can send a message');
select is((select sender_id from public.messages where id = '10000000-0000-4000-8000-000000000001'),
  'a0000000-0000-4000-8000-000000000001'::uuid, 'the sender is filled in by the server');
select throws_ok($$
  insert into public.messages (conversation_id, body, sender_id)
  select id, 'fake', 'b0000000-0000-4000-8000-000000000002' from tests.ids where name = 'direct'
$$, '42501', null, 'a member cannot set sender_id');
select throws_ok($$
  insert into public.messages (conversation_id, body, created_at)
  select id, 'fake', '2000-01-01' from tests.ids where name = 'direct'
$$, '42501', null, 'a member cannot set created_at');
select throws_ok($$
  insert into public.messages (conversation_id, body) select id, '   ' from tests.ids where name = 'direct'
$$, '23514', null, 'an empty message is refused');
select throws_ok($$
  insert into public.messages (conversation_id, attachments)
  select id, '[{"path":"other-conversation/x","name":"x","mime":"image/png","size":1}]' from tests.ids where name = 'direct'
$$, '23514', null, 'an attachment must belong to the same conversation');
select throws_ok($$
  insert into public.messages (conversation_id, attachments)
  select id, '[{"path":null}]' from tests.ids where name = 'direct'
$$, '23514', null, 'a malformed attachment is refused');
select throws_ok($$update public.messages set body = 'x'$$, '42501', null, 'messages cannot be updated directly');
select throws_ok($$delete from public.messages$$, '42501', null, 'messages cannot be deleted directly');

select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select is((select unread_count from public.list_conversations()), 1, 'the recipient has one unread message');
select is((select title from public.list_conversations()), 'Alice', 'a direct chat is named after the other person');
select is((select count(*)::int from public.search_messages('hel wor')), 1, 'search matches word prefixes');
select is((select count(*)::int from public.search_messages('it''s \ & | ! :* (')), 0, 'search survives special characters');
select is((select count(*)::int from public.search_messages('   ')), 0, 'an empty search finds nothing');
select throws_ok($$select public.edit_message('10000000-0000-4000-8000-000000000001', 'hacked')$$,
  '42501', null, 'cannot edit someone else''s message');
select throws_ok($$select public.delete_message('10000000-0000-4000-8000-000000000001')$$,
  '42501', null, 'cannot delete someone else''s message');
select public.mark_read((select id from tests.ids where name = 'direct'), clock_timestamp());
select is((select unread_count from public.list_conversations()), 0, 'marking as read clears the count');

-- ------------------------------------------------ outsider
select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.messages), 0, 'an outsider cannot read messages');
select is((select count(*)::int from public.conversations), 0, 'an outsider cannot see the conversation');
select is((select count(*)::int from public.conversation_members), 0, 'an outsider cannot see its members');
select is((select count(*)::int from public.search_messages('hello')), 0, 'an outsider cannot find messages in search');
select is((select count(*)::int from public.list_conversations()), 0, 'an outsider has an empty chat list');
select throws_ok($$
  insert into public.messages (conversation_id, body) select id, 'intruder' from tests.ids where name = 'direct'
$$, '42501', null, 'an outsider cannot send a message');
select throws_ok($$
  insert into public.conversation_members (conversation_id, user_id)
  select id, auth.uid() from tests.ids where name = 'direct'
$$, '42501', null, 'an outsider cannot add themselves');

-- ------------------------------------------------ signed out
select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select * from public.profiles$$, '42501', null, 'signed-out visitors cannot list people');
select throws_ok($$select * from public.messages$$, '42501', null, 'signed-out visitors cannot read messages');
select throws_ok($$select public.search_people('a')$$, '42501', null, 'signed-out visitors cannot search people');
reset role;

-- ------------------------------------------------ groups
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
insert into tests.ids values ('group', public.create_group('Team', array[
  'b0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000003',
  'a0000000-0000-4000-8000-000000000001']::uuid[]));
select is((select count(*)::int from public.conversation_members where conversation_id = (select id from tests.ids where name = 'group')),
  3, 'the group has its creator and both invited people');

select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select throws_ok($$update public.conversation_members set role = 'owner'$$, '42501', null, 'a member cannot change their own role');
select throws_ok($$select public.set_member_role((select id from tests.ids where name = 'group'), auth.uid(), 'admin')$$,
  '42501', null, 'a member cannot promote themselves');
select throws_ok($$select public.remove_group_member((select id from tests.ids where name = 'group'), 'c0000000-0000-4000-8000-000000000003')$$,
  '42501', null, 'a member cannot remove people');
select throws_ok($$select public.add_group_members((select id from tests.ids where name = 'group'), array['d0000000-0000-4000-8000-000000000004']::uuid[])$$,
  '42501', null, 'a member cannot add people');
update public.conversations set title = 'Hijacked' where id = (select id from tests.ids where name = 'group');
select is((select title from public.conversations where id = (select id from tests.ids where name = 'group')), 'Team',
  'a member cannot rename the group');
select lives_ok($$update public.conversation_members set muted = true
  where conversation_id = (select id from tests.ids where name = 'group') and user_id = auth.uid()$$, 'a member can mute the group');

select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.set_member_role((select id from tests.ids where name = 'group'), 'b0000000-0000-4000-8000-000000000002', 'admin');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select throws_ok($$select public.remove_group_member((select id from tests.ids where name = 'group'), 'a0000000-0000-4000-8000-000000000001')$$,
  '42501', null, 'an admin cannot remove the owner');
select throws_ok($$select public.add_group_members((select id from tests.ids where name = 'direct'), array['d0000000-0000-4000-8000-000000000004']::uuid[])$$,
  '42501', null, 'people cannot be added to a direct chat');
select lives_ok($$select public.remove_group_member((select id from tests.ids where name = 'group'), 'c0000000-0000-4000-8000-000000000003')$$,
  'an admin can remove a member');

select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.conversations), 0, 'a removed member loses access to the group');

select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.leave_group((select id from tests.ids where name = 'group'));
reset role;
select is((select role::text from public.conversation_members where conversation_id = (select id from tests.ids where name = 'group')),
  'owner', 'when the owner leaves, the admin takes over');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select public.leave_group((select id from tests.ids where name = 'group'));
reset role;
select is((select count(*)::int from public.conversations where id = (select id from tests.ids where name = 'group')),
  0, 'an empty group is deleted');

-- ------------------------------------------------ edit and delete
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.edit_message('10000000-0000-4000-8000-000000000001', 'Edited text');
select ok((select body = 'Edited text' and edited_at is not null from public.messages where id = '10000000-0000-4000-8000-000000000001'),
  'the sender can edit their message');
select public.delete_message('10000000-0000-4000-8000-000000000001');
select ok((select body = '' and deleted_at is not null from public.messages where id = '10000000-0000-4000-8000-000000000001'),
  'deleting a message removes its content');
select is((select count(*)::int from public.search_messages('edited')), 0, 'deleted messages are not searchable');

-- ------------------------------------------------ profiles
update public.profiles set display_name = 'Hacked' where id = 'b0000000-0000-4000-8000-000000000002';
select is((select display_name from public.profiles where id = 'b0000000-0000-4000-8000-000000000002'), 'Bob',
  'users cannot edit another profile');
select throws_ok($$update public.profiles set avatar_path = 'b0000000-0000-4000-8000-000000000002/x.png' where id = auth.uid()$$,
  '23514', null, 'an avatar must be in the user''s own folder');
select is((select count(*)::int from public.search_people('%')), 0, 'a wildcard does not list everyone');
select is((select username from public.search_people('@bob_pg')), 'bob_pgtap', 'people are found by username');

select * from finish();
rollback;
