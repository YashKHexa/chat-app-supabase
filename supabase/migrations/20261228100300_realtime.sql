-- Private realtime channels.
--
--   conversation:<id>  message and member changes, sent only by the database
--   typing:<id>        typing indicators, sent by members
--   user:<id>          "something in your chat list changed", sent only by the database
--   presence:online    who is online
--
-- Typing has its own topic because a client that may send on a topic may send any event there.
-- If members could send on conversation:<id>, they could fake messages from other people.

create function private.can_receive_topic(p_topic text)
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
    when 'typing' then exists (
      select 1 from public.conversation_members
      where user_id = (select auth.uid())
        and 'typing:' || conversation_id::text = p_topic
    )
    else false
  end;
$$;
revoke execute on function private.can_receive_topic(text) from public;
grant execute on function private.can_receive_topic(text) to authenticated;

create policy "Users can receive on their own topics"
  on realtime.messages for select to authenticated
  using (private.can_receive_topic((select realtime.topic())));

create policy "Members can send typing events"
  on realtime.messages for insert to authenticated
  with check (
    extension = 'broadcast'
    and (select realtime.topic()) like 'typing:%'
    and private.can_receive_topic((select realtime.topic()))
  );

create policy "Users can share that they are online"
  on realtime.messages for insert to authenticated
  with check (extension = 'presence' and (select realtime.topic()) = 'presence:online');

-- ---------------------------------------------------------------- senders

create function private.notify_members(p_conversation_id uuid, p_event text, p_payload jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  select realtime.send(p_payload, p_event, 'user:' || user_id::text, true)
  from public.conversation_members
  where conversation_id = p_conversation_id;
$$;

create function private.broadcast_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    to_jsonb(new) - 'search',
    case tg_op when 'INSERT' then 'message_created' else 'message_updated' end,
    'conversation:' || new.conversation_id::text,
    true
  );
  perform private.notify_members(
    new.conversation_id,
    'conversation_changed',
    jsonb_build_object('conversation_id', new.conversation_id)
  );
  return null;
exception when others then
  -- A broadcast problem must never stop the message from being saved. Clients catch up when
  -- they reconnect.
  raise warning 'Broadcast for message % failed: %', new.id, sqlerrm;
  return null;
end;
$$;

create trigger on_message_broadcast
  after insert or update on public.messages
  for each row execute function private.broadcast_message();

create function private.broadcast_membership()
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
    jsonb_build_object('conversation_id', v_conversation),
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

create trigger on_membership_broadcast
  after insert or delete or update of role, muted, last_read_at on public.conversation_members
  for each row execute function private.broadcast_membership();

create function private.broadcast_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.notify_members(
    new.id, 'conversation_changed', jsonb_build_object('conversation_id', new.id)
  );
  return null;
end;
$$;

create trigger on_conversation_broadcast
  after update of title, avatar_path on public.conversations
  for each row
  when (old.title is distinct from new.title or old.avatar_path is distinct from new.avatar_path)
  execute function private.broadcast_conversation();

revoke execute on function
  private.notify_members(uuid, text, jsonb),
  private.broadcast_message(),
  private.broadcast_membership(),
  private.broadcast_conversation()
from public;
