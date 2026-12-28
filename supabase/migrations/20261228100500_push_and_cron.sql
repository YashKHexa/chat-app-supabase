-- Push notifications and the weekly file cleanup.
--
-- Both need two Vault secrets, created once per project (see README):
--   project_url             e.g. https://<project ref>.supabase.co
--   function_shared_secret  the same value as the Edge Function secret FUNCTION_SHARED_SECRET
-- Until they exist, nothing is called and the rest of the app works normally.

create extension if not exists pg_net;
create extension if not exists pg_cron;

create function private.call_edge_function(p_name text, p_body jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'project_url';
  select decrypted_secret into v_secret
  from vault.decrypted_secrets where name = 'function_shared_secret';
  if v_url is null or v_secret is null then
    return;
  end if;

  perform net.http_post(
    url := v_url || '/functions/v1/' || p_name,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-function-secret', v_secret
    ),
    body := p_body,
    timeout_milliseconds := 10000
  );
end;
$$;

create function private.push_new_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.conversation_members m
    join public.push_subscriptions s on s.user_id = m.user_id
    where m.conversation_id = new.conversation_id
      and m.user_id is distinct from new.sender_id
      and not m.muted
  ) then
    perform private.call_edge_function('send-push', jsonb_build_object('message_id', new.id));
  end if;
  return null;
exception when others then
  -- A notification problem must never stop the message from being saved.
  raise warning 'Push notification for message % failed: %', new.id, sqlerrm;
  return null;
end;
$$;

create trigger on_message_push
  after insert on public.messages
  for each row execute function private.push_new_message();

-- A browser keeps its endpoint when a different person signs in on it, so saving moves the
-- endpoint to the current user instead of leaving it with the previous one.
create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Only real browser push services, so the function cannot be pointed at other servers.
  if p_endpoint !~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/' then
    raise exception 'Unsupported push service' using errcode = '22023';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (private.require_user(), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update
  set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end;
$$;

-- Files older than a day that no message refers to: abandoned uploads and deleted messages.
create function public.list_orphaned_attachments(p_limit int)
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  with used as (
    select a ->> 'path' as path
    from public.messages m, jsonb_array_elements(m.attachments) a
    where m.attachments <> '[]'::jsonb
  )
  select o.name
  from storage.objects o
  where o.bucket_id = 'chat-attachments'
    and o.created_at < now() - interval '1 day'
    and not exists (select 1 from used where used.path = o.name)
  order by o.created_at
  limit p_limit;
$$;

revoke execute on function
  private.call_edge_function(text, jsonb), private.push_new_message()
from public;
revoke execute on function
  public.save_push_subscription(text, text, text), public.list_orphaned_attachments(int)
from public, anon, authenticated;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.list_orphaned_attachments(int) to service_role;

select cron.schedule(
  'cleanup-attachments',
  '0 3 * * 0',
  $$select private.call_edge_function('cleanup-attachments', '{}'::jsonb)$$
);
