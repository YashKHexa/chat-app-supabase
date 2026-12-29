-- Typing also shows in the chat list, so it goes to user:<id>, which everyone listens to all the
-- time, instead of a typing:<id> topic for the open chat. The database sends it, so nobody can
-- pretend that someone else is typing.

create function public.send_typing(p_conversation_id uuid, p_typing boolean)
returns void
language sql
security definer
set search_path = ''
as $$
  select realtime.send(
    jsonb_build_object(
      'conversation_id', me.conversation_id,
      'user_id', me.user_id,
      'name', profile.display_name,
      'typing', p_typing
    ),
    'typing',
    'user:' || other.user_id::text,
    true
  )
  from public.conversation_members me
  join public.profiles profile on profile.id = me.user_id
  join public.conversation_members other
    on other.conversation_id = me.conversation_id and other.user_id <> me.user_id
  where me.conversation_id = p_conversation_id
    and me.user_id = (select auth.uid());
$$;
revoke execute on function public.send_typing(uuid, boolean) from public, anon, authenticated;
grant execute on function public.send_typing(uuid, boolean) to authenticated;

-- The old topic is gone.
drop policy "Members can send typing events" on realtime.messages;

create or replace function private.can_receive_topic(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case split_part(p_topic, ':', 1)
    when 'user' then p_topic = 'user:' || (select auth.uid())::text
    when 'presence' then p_topic = 'presence:online'
    when 'conversation' then exists (
      select 1 from public.conversation_members
      where user_id = (select auth.uid())
        and 'conversation:' || conversation_id::text = p_topic
    )
    else false
  end;
$$;
