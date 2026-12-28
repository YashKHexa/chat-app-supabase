-- Who can join channels, send on them, and open files.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create schema tests;
grant usage on schema tests to authenticated, anon;
create function tests.sign_in(p_user uuid, p_topic text default '') returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims',
           json_build_object('sub', p_user, 'role', 'authenticated')::text, true),
         set_config('realtime.topic', p_topic, true);
$$;

insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'alice@test.local'),
  ('b0000000-0000-4000-8000-000000000002', 'bob@test.local'),
  ('c0000000-0000-4000-8000-000000000003', 'carol@test.local');
insert into public.conversations (id, type, title) values ('e0000000-0000-4000-8000-000000000005', 'group', 'Team');
insert into public.conversation_members (conversation_id, user_id, role) values
  ('e0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001', 'owner'),
  ('e0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 'member');

-- ------------------------------------------------ receiving
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select ok(private.can_receive_topic('conversation:e0000000-0000-4000-8000-000000000005'), 'a member can join the conversation');
select ok(private.can_receive_topic('typing:e0000000-0000-4000-8000-000000000005'), 'a member can join typing');
select ok(private.can_receive_topic('user:b0000000-0000-4000-8000-000000000002'), 'a user can join their own topic');
select ok(private.can_receive_topic('presence:online'), 'a user can join presence');
select ok(not private.can_receive_topic('user:a0000000-0000-4000-8000-000000000001'), 'a user cannot join another user''s topic');
select ok(not private.can_receive_topic('anything-else'), 'unknown topics are refused');
select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select ok(not private.can_receive_topic('conversation:e0000000-0000-4000-8000-000000000005'), 'an outsider cannot join the conversation');
select ok(not private.can_receive_topic('typing:e0000000-0000-4000-8000-000000000005'), 'an outsider cannot join typing');

-- ------------------------------------------------ sending
select tests.sign_in('b0000000-0000-4000-8000-000000000002', 'typing:e0000000-0000-4000-8000-000000000005');
select lives_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'broadcast', true)$$,
  'a member can send typing events');
select tests.sign_in('b0000000-0000-4000-8000-000000000002', 'conversation:e0000000-0000-4000-8000-000000000005');
select throws_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'broadcast', true)$$,
  '42501', null, 'a member cannot fake events on the conversation topic');
select tests.sign_in('b0000000-0000-4000-8000-000000000002', 'user:b0000000-0000-4000-8000-000000000002');
select throws_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'broadcast', true)$$,
  '42501', null, 'a user cannot send on a user topic');
select tests.sign_in('c0000000-0000-4000-8000-000000000003', 'typing:e0000000-0000-4000-8000-000000000005');
select throws_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'broadcast', true)$$,
  '42501', null, 'an outsider cannot send typing events');
select tests.sign_in('c0000000-0000-4000-8000-000000000003', 'presence:online');
select lives_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'presence', true)$$,
  'a user can share that they are online');
select throws_ok($$insert into realtime.messages (topic, extension, private) values (realtime.topic(), 'broadcast', true)$$,
  '42501', null, 'a user cannot broadcast on the presence topic');

-- ------------------------------------------------ files
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('chat-attachments',
  'e0000000-0000-4000-8000-000000000005/b0000000-0000-4000-8000-000000000002/photo.png')$$, 'a member can upload a file');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('chat-attachments',
  'e0000000-0000-4000-8000-000000000005/a0000000-0000-4000-8000-000000000001/photo.png')$$,
  '42501', null, 'a member cannot upload into someone else''s folder');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('avatars', 'a0000000-0000-4000-8000-000000000001/x.png')$$,
  '42501', null, 'a user cannot upload another user''s avatar');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('avatars', 'groups/e0000000-0000-4000-8000-000000000005/x.png')$$,
  '42501', null, 'a plain member cannot upload the group picture');
select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from storage.objects where bucket_id = 'chat-attachments'), 1, 'another member can open the file');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('avatars', 'groups/e0000000-0000-4000-8000-000000000005/x.png')$$,
  'the group owner can upload the group picture');
select tests.sign_in('c0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from storage.objects), 0, 'an outsider cannot open the file');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('chat-attachments',
  'e0000000-0000-4000-8000-000000000005/c0000000-0000-4000-8000-000000000003/x.png')$$,
  '42501', null, 'an outsider cannot upload to the conversation');

-- ------------------------------------------------ push subscriptions
select throws_ok($$select public.save_push_subscription('https://evil.example/x', 'k', 'a')$$,
  '22023', null, 'only real push services are accepted');
select throws_ok($$select public.save_push_subscription('https://evil.example/fcm.googleapis.com/', 'k', 'a')$$,
  '22023', null, 'a push service name in the path is not enough');
select public.save_push_subscription('https://fcm.googleapis.com/fcm/send/abc', 'k', 'a');
select is((select count(*)::int from public.push_subscriptions), 1, 'a user can subscribe');
select throws_ok($$select p256dh from public.push_subscriptions$$, '42501', null, 'subscription keys are not readable');
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.push_subscriptions), 0, 'users cannot see each other''s subscriptions');
select public.save_push_subscription('https://fcm.googleapis.com/fcm/send/abc', 'k', 'a');
select is((select count(*)::int from public.push_subscriptions), 1, 'a shared browser moves to the user who signed in last');
select throws_ok($$select * from public.list_orphaned_attachments(1)$$, '42501', null, 'users cannot list orphaned files');
reset role;

-- ------------------------------------------------ broadcasts
select isnt((select count(*)::int from realtime.messages
  where topic = 'user:b0000000-0000-4000-8000-000000000002'), 0, 'members are told about changes');

-- Break broadcasting. The message must still be saved.
create or replace function private.notify_members(p_conversation_id uuid, p_event text, p_payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'broadcast is down';
end;
$$;
select tests.sign_in('b0000000-0000-4000-8000-000000000002');
select lives_ok($$insert into public.messages (conversation_id, body)
  values ('e0000000-0000-4000-8000-000000000005', 'still saved')$$, 'a message is saved even if broadcasting fails');

select * from finish();
rollback;
