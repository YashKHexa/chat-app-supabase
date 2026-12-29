-- Deleting a chat.
--
-- A direct chat is deleted for one person: the messages so far are hidden from them, and the chat
-- comes back with the next message. Once nobody can see it any more it is really removed.
-- A group is deleted for everyone, by its owner.

alter table public.conversation_members
  -- Messages up to and including this moment are hidden from this member.
  add column cleared_at timestamptz,
  -- Keeps a chat without visible messages out of this member's list.
  add column hidden boolean not null default false;

-- An empty direct chat is only shown to the person who opened it.
update public.conversation_members m
set hidden = true
from public.conversations c
where c.id = m.conversation_id
  and c.type = 'direct'
  and c.created_by is distinct from m.user_id;

-- Column grants, so the other person cannot tell that a chat was deleted.
revoke select on public.conversation_members from authenticated;
grant select (conversation_id, user_id, role, joined_at, last_read_at, muted)
  on public.conversation_members to authenticated;

-- ---------------------------------------------------------------- reading

create function private.is_cleared(p_conversation_id uuid, p_created_at timestamptz)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation_id
      and user_id = (select auth.uid())
      and cleared_at >= p_created_at
  );
$$;
revoke execute on function private.is_cleared(uuid, timestamptz) from public;
grant execute on function private.is_cleared(uuid, timestamptz) to authenticated;

alter policy "Members can read messages" on public.messages
  using (
    conversation_id in (select private.my_conversation_ids())
    and not private.is_cleared(conversation_id, created_at)
  );

-- Same as before, without the messages this member has deleted.
create or replace function public.list_conversations()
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
      and (me.cleared_at is null or m.created_at > me.cleared_at)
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
        and m.created_at > greatest(me.last_read_at, me.cleared_at)
        and m.sender_id is distinct from me.user_id
        and m.deleted_at is null
      limit 100
    ) capped
  ) unread
  where me.user_id = (select auth.uid())
    and (last.id is not null or not me.hidden)
  order by c.last_message_at desc;
$$;

-- Matches every word as a prefix, so "hel wor" finds "hello world".
create or replace function public.search_messages(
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
    and not private.is_cleared(m.conversation_id, m.created_at)
    and (p_conversation_id is null or m.conversation_id = p_conversation_id)
  order by m.created_at desc
  limit least(greatest(p_limit, 1), 100);
$$;

-- ---------------------------------------------------------------- starting and deleting

-- Same as before, and brings back a chat the caller had deleted.
create or replace function public.create_direct_conversation(p_user_id uuid)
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
    update public.conversation_members
    set hidden = false
    where conversation_id = v_id and user_id = v_me;
  else
    insert into public.conversation_members (conversation_id, user_id, hidden)
    values (v_id, v_me, false), (v_id, p_user_id, true);
  end if;
  return v_id;
end;
$$;

create function public.delete_conversation(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := private.require_user();
  v_chat public.conversations;
begin
  -- Locked, so a message sent at the same moment lands after the delete and is not lost.
  select c.* into v_chat
  from public.conversations c
  where c.id = p_conversation_id
    and c.id in (select private.my_conversation_ids())
  for update;
  if not found then
    raise exception 'This chat no longer exists' using errcode = 'P0002';
  end if;

  if v_chat.type = 'group' then
    perform private.require_group_role(p_conversation_id, '{owner}');
    delete from public.conversations where id = p_conversation_id;
    return;
  end if;

  update public.conversation_members
  set hidden = true, cleared_at = v_chat.last_message_at
  where conversation_id = p_conversation_id and user_id = v_me;

  delete from public.conversations c
  where c.id = p_conversation_id
    and not exists (
      select 1
      from public.conversation_members m
      where m.conversation_id = c.id
        and (not m.hidden or exists (
          select 1 from public.messages
          where conversation_id = c.id
            and (m.cleared_at is null or created_at > m.cleared_at)
        ))
    );

  -- Closes the chat in this person's other tabs. A real delete already announces itself.
  if not found then
    perform realtime.send(
      jsonb_build_object('conversation_id', p_conversation_id, 'actor_id', v_me),
      'conversation_removed',
      'user:' || v_me::text,
      true
    );
  end if;
end;
$$;
revoke execute on function public.delete_conversation(uuid) from public, anon, authenticated;
grant execute on function public.delete_conversation(uuid) to authenticated;

-- ---------------------------------------------------------------- announcing

-- Same as before, and says who did it, so the app does not tell people about their own action.
create or replace function private.broadcast_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation uuid := coalesce(new.conversation_id, old.conversation_id);
  v_user uuid := coalesce(new.user_id, old.user_id);
begin
  -- Sending a message also moves the sender's own read marker, from inside a trigger. That needs no
  -- event of its own, because the message already announces itself.
  if tg_op = 'UPDATE' and old.role = new.role and pg_trigger_depth() > 1 then
    return null;
  end if;

  -- The person affected. A removed member uses this to leave the chat straight away.
  perform realtime.send(
    jsonb_build_object('conversation_id', v_conversation, 'actor_id', auth.uid()),
    case tg_op when 'DELETE' then 'conversation_removed' else 'conversation_changed' end,
    'user:' || v_user::text,
    true
  );
  -- Everyone who has the chat open. Reading and muting are private, so they are not announced.
  if tg_op <> 'UPDATE' or old.role is distinct from new.role then
    perform realtime.send(
      jsonb_build_object('user_id', v_user),
      'members_changed',
      'conversation:' || v_conversation::text,
      true
    );
  end if;
  return null;
end;
$$;
