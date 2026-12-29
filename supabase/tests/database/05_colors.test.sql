-- Colours are stored, shown to everyone, and cannot be changed.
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
  ('b0000000-0000-4000-8000-000000000002', 'bob@test.local');
select ok((select bool_and(hue between 0 and 359) from public.profiles), 'everyone has a colour');
update public.profiles set hue = 200, username = 'bob_test', onboarded_at = now()
where id = 'b0000000-0000-4000-8000-000000000002';

select tests.sign_in('a0000000-0000-4000-8000-000000000001');
select public.create_direct_conversation('b0000000-0000-4000-8000-000000000002');
select is((select hue from public.list_conversations()), 200::smallint, 'a direct chat has the colour of the other person');
select is((select hue from public.search_people('bob_test')), 200::smallint, 'people search returns the same colour');

select public.create_group('Team', array['b0000000-0000-4000-8000-000000000002']::uuid[]);
create temp table seen as select id, hue from public.list_conversations() where type = 'group';
select is((select hue from seen), (select c.hue from public.conversations c join seen using (id)), 'a group has its own colour');
update public.conversations set title = 'Renamed' where id = (select id from seen);
select is((select hue from public.list_conversations() where title = 'Renamed'), (select hue from seen), 'renaming a group keeps its colour');

select throws_ok($$update public.profiles set hue = 1 where id = auth.uid()$$, '42501', null, 'nobody can change their colour');
select throws_ok($$update public.conversations set hue = 1$$, '42501', null, 'admins cannot change the colour of a group');

reset role;
select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select * from public.list_conversations()$$, '42501', null, 'signed-out visitors have no chat list');
select throws_ok($$select * from public.search_people('bob')$$, '42501', null, 'signed-out visitors cannot search people');
reset role;

select * from finish();
rollback;
