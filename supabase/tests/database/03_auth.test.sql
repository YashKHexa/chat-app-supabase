-- Profile creation and the account takeover guard.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id, email, encrypted_password, raw_user_meta_data) values
  ('a0000000-0000-4000-8000-000000000001', 'owner@test.local', 'attacker-hash', '{"display_name":"  Ann  "}'),
  ('b0000000-0000-4000-8000-000000000002', 'other@test.local', 'other-hash', '{"display_name":"   "}'),
  ('c0000000-0000-4000-8000-000000000003', 'long@test.local', null, jsonb_build_object('full_name', repeat('x', 500)));

select is((select display_name from public.profiles where id = 'a0000000-0000-4000-8000-000000000001'), 'Ann', 'the name is trimmed');
select is((select display_name from public.profiles where id = 'b0000000-0000-4000-8000-000000000002'), 'New user', 'a blank name gets a default');
select is((select char_length(display_name) from public.profiles where id = 'c0000000-0000-4000-8000-000000000003'), 60, 'a long name is shortened');
select ok((select username not like '%owner%' from public.profiles where id = 'a0000000-0000-4000-8000-000000000001'), 'the username does not reveal the email');

insert into auth.sessions (id, user_id) values
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001'),
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000002');

insert into auth.identities (provider_id, user_id, identity_data, provider) values
  ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '{}', 'email');
select is((select encrypted_password from auth.users where id = 'a0000000-0000-4000-8000-000000000001'), 'attacker-hash', 'an email sign-up keeps its password');

insert into auth.identities (provider_id, user_id, identity_data, provider) values
  ('google-123', 'a0000000-0000-4000-8000-000000000001', '{}', 'google');
select is((select encrypted_password from auth.users where id = 'a0000000-0000-4000-8000-000000000001'), null, 'linking Google clears the old password');
select is((select count(*)::int from auth.sessions where user_id = 'a0000000-0000-4000-8000-000000000001'), 0, 'linking Google ends existing sessions');
select is((select encrypted_password from auth.users where id = 'b0000000-0000-4000-8000-000000000002'), 'other-hash', 'other accounts are not touched');
select is((select count(*)::int from auth.sessions where user_id = 'b0000000-0000-4000-8000-000000000002'), 1, 'other sessions are not touched');

select throws_ok($$update auth.users set email = 'victim@test.local' where id = 'b0000000-0000-4000-8000-000000000002'$$,
  'P0001', null, 'an account cannot be moved to another email');

select * from finish();
rollback;
