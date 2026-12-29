-- A colour for every person and group, picked at random when they are created.
-- It is a position on the colour wheel. The app decides how light or strong to draw it.
-- Nobody can change it: updates are granted per column, and these are not granted.

alter table public.profiles
  add column hue smallint not null default floor(random() * 360) check (hue between 0 and 359);

-- Direct chats use the colour of the other person instead.
alter table public.conversations
  add column hue smallint not null default floor(random() * 360) check (hue between 0 and 359);

-- Both functions are the same as before, with the colour. A new column means making them again.
drop function public.search_people(text);
create function public.search_people(p_query text)
returns table (id uuid, username text, display_name text, avatar_path text, hue smallint)
language sql
stable
set search_path = ''
as $$
  with q as (
    -- Treat % and _ in the search text as ordinary characters.
    select regexp_replace(btrim(ltrim(btrim(p_query), '@')), '([\\%_])', '\\\1', 'g') as term
  )
  select p.id, p.username, p.display_name, p.avatar_path, p.hue
  from public.profiles p, q
  where q.term <> ''
    and p.id <> (select auth.uid())
    and p.onboarded_at is not null
    and (p.username ilike q.term || '%' or p.display_name ilike '%' || q.term || '%')
  order by p.username ilike q.term || '%' desc, p.username
  limit 20;
$$;

drop function public.list_conversations();
create function public.list_conversations()
returns table (
  id uuid,
  type public.conversation_type,
  title text,
  avatar_path text,
  hue smallint,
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
    case when c.type = 'group' then c.hue else other.hue end,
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
    select p.id, p.username, p.display_name, p.avatar_path, p.hue, p.last_seen_at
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

revoke execute on function public.search_people(text), public.list_conversations()
  from public, anon, authenticated;
grant execute on function public.search_people(text), public.list_conversations() to authenticated;
