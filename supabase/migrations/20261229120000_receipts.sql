-- Sent, delivered and seen.
--
-- A message is delivered to someone once their app has loaded it, and seen once they have read it.
-- Both are a moment per member: everything up to that moment has been delivered or seen.

alter table public.conversation_members
  add column last_delivered_at timestamptz not null default now();
-- For older messages, only what was read is known to have arrived.
update public.conversation_members set last_delivered_at = last_read_at;

grant select (last_delivered_at) on public.conversation_members to authenticated;

-- Called by the app when its chat list has new messages.
create function public.mark_delivered()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.conversation_members m
  set last_delivered_at = c.last_message_at
  from public.conversations c
  where c.id = m.conversation_id
    and m.user_id = (select auth.uid())
    and c.last_message_at > greatest(m.last_delivered_at, m.last_read_at);
$$;
revoke execute on function public.mark_delivered() from public, anon, authenticated;
grant execute on function public.mark_delivered() to authenticated;

-- Tells everyone who has the chat open. Also runs when someone replies, because replying moves
-- their read marker.
create function private.broadcast_receipt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    jsonb_build_object(
      'user_id', new.user_id,
      'last_delivered_at', new.last_delivered_at,
      'last_read_at', new.last_read_at
    ),
    'receipt',
    'conversation:' || new.conversation_id::text,
    true
  );
  return null;
end;
$$;
revoke execute on function private.broadcast_receipt() from public;

create trigger on_receipt_broadcast
  after update of last_delivered_at, last_read_at on public.conversation_members
  for each row
  when (
    old.last_delivered_at is distinct from new.last_delivered_at
    or old.last_read_at is distinct from new.last_read_at
  )
  execute function private.broadcast_receipt();
