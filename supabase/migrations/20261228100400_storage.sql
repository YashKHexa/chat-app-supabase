-- Buckets and file access.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2 * 1024 * 1024,
   array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  -- No HTML or SVG: both can carry scripts.
  ('chat-attachments', 'chat-attachments', false, 25 * 1024 * 1024,
   array[
     'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
     'video/mp4', 'video/webm', 'video/quicktime',
     'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/webm',
     'application/pdf', 'text/plain', 'text/csv',
     'application/zip', 'application/x-zip-compressed',
     'application/msword', 'application/vnd.ms-excel', 'application/vnd.ms-powerpoint',
     'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
     'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
     'application/vnd.openxmlformats-officedocument.presentationml.presentation'
   ]);

-- avatars/<user id>/<file>            the user's own picture
-- avatars/groups/<conversation>/<file> a group picture, managed by group admins
create function private.can_manage_avatar(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when split_part(p_name, '/', 1) = 'groups' then exists (
      select 1 from private.my_admin_conversation_ids() as id
      where id::text = split_part(p_name, '/', 2)
    )
    else split_part(p_name, '/', 1) = (select auth.uid())::text
  end;
$$;

-- chat-attachments/<conversation>/<user id>/<file>
create function private.can_read_attachment(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.my_conversation_ids() as id
    where id::text = split_part(p_name, '/', 1)
  );
$$;

revoke execute on function
  private.can_manage_avatar(text), private.can_read_attachment(text)
from public;
grant execute on function
  private.can_manage_avatar(text), private.can_read_attachment(text)
to authenticated;

create policy "Users can see avatar files they manage"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and private.can_manage_avatar(name));

create policy "Users can upload avatars they manage"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and private.can_manage_avatar(name));

create policy "Users can delete avatars they manage"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and private.can_manage_avatar(name));

create policy "Members can read attachments"
  on storage.objects for select to authenticated
  using (bucket_id = 'chat-attachments' and private.can_read_attachment(name));

create policy "Members can upload attachments to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'chat-attachments'
    and split_part(name, '/', 2) = (select auth.uid())::text
    and private.can_read_attachment(name)
  );

create policy "Members can delete their own attachments"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'chat-attachments'
    and split_part(name, '/', 2) = (select auth.uid())::text
    and private.can_read_attachment(name)
  );
