-- Functions the app calls through the Data API.
-- They are security definer because they write rows clients may not write directly, so each one
-- checks the caller's rights itself.

create function private.require_user()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  return v_user;
end;
$$;

-- Role of the caller in a group. Raises if they are not in it.
create function private.require_group_role(p_conversation_id uuid, p_roles public.member_role[])
returns public.member_role
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role public.member_role;
begin
  select m.role into v_role
  from public.conversation_members m
  join public.conversations c on c.id = m.conversation_id
  where m.conversation_id = p_conversation_id
    and m.user_id = private.require_user()
    and c.type = 'group';

  if v_role is null or v_role <> all (p_roles) then
    raise exception 'You do not have permission to do that' using errcode = '42501';
  end if;
  return v_role;
end;
$$;

-- ---------------------------------------------------------------- people

create function public.search_people(p_query text)
returns table (id uuid, username text, display_name text, avatar_path text)
language sql
stable
set search_path = ''
as $$
  with q as (
    -- Treat % and _ in the search text as ordinary characters.
    select regexp_replace(btrim(ltrim(btrim(p_query), '@')), '([\\%_])', '\\\1', 'g') as term
  )
  select p.id, p.username, p.display_name, p.avatar_path
  from public.profiles p, q
  where q.term <> ''
    and p.id <> (select auth.uid())
    and p.onboarded_at is not null
    and (p.username ilike q.term || '%' or p.display_name ilike '%' || q.term || '%')
  order by p.username ilike q.term || '%' desc, p.username
  limit 20;
$$;

create function public.touch_last_seen()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set last_seen_at = now() where id = (select auth.uid());
$$;

-- ---------------------------------------------------------------- conversations

create function public.create_direct_conversation(p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := private.require_user();
  v_key text := least(v_me, p_user_id)::text || ':' || greatest(v_me, p_user_id)::text;
  v_id uuid;
begin
  if p_user_id = v_me then
    raise exception 'You cannot start a chat with yourself' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'That person no longer exists' using errcode = 'P0002';
  end if;

  insert into public.conversations (type, direct_key, created_by)
  values ('direct', v_key, v_me)
  on conflict (direct_key) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id from public.conversations where direct_key = v_key;
  else
    insert into public.conversation_members (conversation_id, user_id)
    values (v_id, v_me), (v_id, p_user_id);
  end if;
  return v_id;
end;
$$;

create function private.insert_group_members(p_conversation_id uuid, p_user_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Lock the group so two admins adding people at once cannot pass the limit together.
  perform 1 from public.conversations where id = p_conversation_id for update;

  insert into public.conversation_members (conversation_id, user_id)
  select p_conversation_id, p.id
  from public.profiles p
  where p.id = any (p_user_ids)
  on conflict do nothing;

  if (select count(*) from public.conversation_members where conversation_id = p_conversation_id) > 100 then
    raise exception 'A group can have at most 100 members' using errcode = '22023';
  end if;
end;
$$;

create function public.create_group(p_title text, p_user_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := private.require_user();
  v_id uuid;
begin
  insert into public.conversations (type, title, created_by)
  values ('group', btrim(p_title), v_me)
  returning id into v_id;

  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_id, v_me, 'owner');

  perform private.insert_group_members(v_id, p_user_ids);
  return v_id;
end;
$$;

create function public.add_group_members(p_conversation_id uuid, p_user_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_group_role(p_conversation_id, '{owner,admin}');
  perform private.insert_group_members(p_conversation_id, p_user_ids);
end;
$$;

create function public.remove_group_member(p_conversation_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_my_role public.member_role := private.require_group_role(p_conversation_id, '{owner,admin}');
begin
  -- Admins can remove members. Only the owner can remove admins. Nobody can remove the owner.
  delete from public.conversation_members
  where conversation_id = p_conversation_id
    and user_id = p_user_id
    and (role = 'member' or (role = 'admin' and v_my_role = 'owner'));
  if not found then
    raise exception 'You do not have permission to remove this person' using errcode = '42501';
  end if;
end;
$$;

create function public.set_member_role(
  p_conversation_id uuid, p_user_id uuid, p_role public.member_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_group_role(p_conversation_id, '{owner}');
  if p_role = 'owner' then
    raise exception 'A group can only have one owner' using errcode = '22023';
  end if;
  update public.conversation_members
  set role = p_role
  where conversation_id = p_conversation_id and user_id = p_user_id and role <> 'owner';
  if not found then
    raise exception 'That person is not in this group' using errcode = 'P0002';
  end if;
end;
$$;

create function public.leave_group(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_group_role(p_conversation_id, '{owner,admin,member}');
  delete from public.conversation_members
  where conversation_id = p_conversation_id and user_id = auth.uid();
end;
$$;

-- Runs when an owner leaves or their account is deleted: the longest-standing admin takes over,
-- or the longest-standing member. An empty group is deleted.
create function private.hand_over_group()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.conversations where id = old.conversation_id and type = 'group'
  ) then
    return null;
  end if;

  if not exists (
    select 1 from public.conversation_members where conversation_id = old.conversation_id
  ) then
    delete from public.conversations where id = old.conversation_id;
  elsif old.role = 'owner' then
    update public.conversation_members
    set role = 'owner'
    where conversation_id = old.conversation_id
      and user_id = (
        select user_id from public.conversation_members
        where conversation_id = old.conversation_id
        order by role = 'admin' desc, joined_at, user_id
        limit 1
      );
  end if;
  return null;
end;
$$;

create trigger on_member_removed_hand_over
  after delete on public.conversation_members
  for each row execute function private.hand_over_group();

-- ---------------------------------------------------------------- messages

create function private.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
  set last_message_at = greatest(last_message_at, new.created_at)
  where id = new.conversation_id;
  -- Sending a message means the sender has read everything before it.
  update public.conversation_members
  set last_read_at = greatest(last_read_at, new.created_at)
  where conversation_id = new.conversation_id and user_id = new.sender_id;
  return null;
end;
$$;

create trigger on_message_touch_conversation
  after insert on public.messages
  for each row execute function private.touch_conversation();

create function public.edit_message(p_message_id uuid, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.messages
  set body = btrim(p_body), edited_at = now()
  where id = p_message_id
    and sender_id = private.require_user()
    and deleted_at is null
    and conversation_id in (select private.my_conversation_ids());
  if not found then
    raise exception 'You cannot edit this message' using errcode = '42501';
  end if;
end;
$$;

-- Keeps the row so the thread can show "Message deleted", but removes the content.
create function public.delete_message(p_message_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.messages
  set body = '', attachments = '[]'::jsonb, deleted_at = now()
  where id = p_message_id
    and sender_id = private.require_user()
    and deleted_at is null
    and conversation_id in (select private.my_conversation_ids());
  if not found then
    raise exception 'You cannot delete this message' using errcode = '42501';
  end if;
end;
$$;

create function public.mark_read(p_conversation_id uuid, p_up_to timestamptz)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.conversation_members
  set last_read_at = least(p_up_to, clock_timestamp())
  where conversation_id = p_conversation_id
    and user_id = (select auth.uid())
    and last_read_at < least(p_up_to, clock_timestamp());
$$;

create function public.list_conversations()
returns table (
  id uuid,
  type public.conversation_type,
  title text,
  avatar_path text,
  last_message_at timestamptz,
  my_role public.member_role,
  muted boolean,
  other_user_id uuid,
  other_username text,
  other_last_seen_at timestamptz,
  last_message_sender_id uuid,
  last_message_sender_name text,
  last_message_body text,
  last_message_attachments int,
  last_message_deleted boolean,
  unread_count int
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    c.type,
    case when c.type = 'group' then c.title else coalesce(other.display_name, 'Deleted user') end,
    case when c.type = 'group' then c.avatar_path else other.avatar_path end,
    c.last_message_at,
    me.role,
    me.muted,
    other.id,
    other.username,
    other.last_seen_at,
    last.sender_id,
    sender.display_name,
    left(last.body, 200),
    jsonb_array_length(last.attachments),
    last.deleted_at is not null,
    unread.total
  from public.conversation_members me
  join public.conversations c on c.id = me.conversation_id
  left join lateral (
    select p.id, p.username, p.display_name, p.avatar_path, p.last_seen_at
    from public.conversation_members m
    join public.profiles p on p.id = m.user_id
    where c.type = 'direct' and m.conversation_id = c.id and m.user_id <> me.user_id
    limit 1
  ) other on true
  left join lateral (
    select m.id, m.sender_id, m.body, m.attachments, m.deleted_at
    from public.messages m
    where m.conversation_id = c.id
    order by m.created_at desc, m.id desc
    limit 1
  ) last on true
  left join public.profiles sender on sender.id = last.sender_id
  cross join lateral (
    -- Stops counting at 100, which the app shows as "99+".
    select count(*)::int as total
    from (
      select 1
      from public.messages m
      where m.conversation_id = c.id
        and m.created_at > me.last_read_at
        and m.sender_id is distinct from me.user_id
        and m.deleted_at is null
      limit 100
    ) capped
  ) unread
  where me.user_id = (select auth.uid())
    -- An empty direct chat is only shown to the person who opened it.
    and (c.type = 'group' or last.id is not null or c.created_by = me.user_id)
  order by c.last_message_at desc;
$$;

-- Matches every word as a prefix, so "hel wor" finds "hello world".
create function public.search_messages(
  p_query text, p_conversation_id uuid default null, p_limit int default 50
)
returns table (
  id uuid,
  conversation_id uuid,
  sender_id uuid,
  sender_name text,
  body text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select to_tsquery(
      'simple'::regconfig,
      string_agg(quote_literal(lexeme) || ':*', ' & ')
    ) as query
    from unnest(to_tsvector('simple'::regconfig, left(p_query, 200)))
  )
  select m.id, m.conversation_id, m.sender_id, p.display_name, m.body, m.created_at
  from q
  join public.messages m on m.search @@ q.query
  left join public.profiles p on p.id = m.sender_id
  where m.deleted_at is null
    and m.conversation_id in (select private.my_conversation_ids())
    and (p_conversation_id is null or m.conversation_id = p_conversation_id)
  order by m.created_at desc
  limit least(greatest(p_limit, 1), 100);
$$;

-- ---------------------------------------------------------------- access

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.search_people(text),
  public.touch_last_seen(),
  public.create_direct_conversation(uuid),
  public.create_group(text, uuid[]),
  public.add_group_members(uuid, uuid[]),
  public.remove_group_member(uuid, uuid),
  public.set_member_role(uuid, uuid, public.member_role),
  public.leave_group(uuid),
  public.edit_message(uuid, text),
  public.delete_message(uuid),
  public.mark_read(uuid, timestamptz),
  public.list_conversations(),
  public.search_messages(text, uuid, int)
to authenticated;

revoke execute on function
  private.require_user(),
  private.require_group_role(uuid, public.member_role[]),
  private.insert_group_members(uuid, uuid[]),
  private.hand_over_group(),
  private.touch_conversation()
from public;
