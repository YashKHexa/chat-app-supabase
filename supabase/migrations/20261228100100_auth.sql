-- Triggers on the auth schema.

-- Every new user gets a profile with a random username. They choose their own on first
-- sign-in, so nothing derived from the email address is ever shown to other people.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'user_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
    coalesce(
      nullif(btrim(left(btrim(coalesce(
        new.raw_user_meta_data ->> 'display_name',
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'name',
        ''
      )), 60)), ''),
      'New user'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Account takeover guard.
--
-- Email verification is off, so anyone can register someone else's address with a password.
-- Supabase treats that address as confirmed and links the real owner's Google login to the same
-- account. The first social login proves who owns the address, so whoever set the password
-- before that point loses access: the password is cleared and every open session is ended.
create function private.secure_account_on_social_link()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update auth.users
  set encrypted_password = null
  where id = new.user_id and coalesce(encrypted_password, '') <> '';

  if found then
    delete from auth.sessions where user_id = new.user_id;
  end if;

  return new;
end;
$$;

create trigger on_social_identity_linked
  after insert on auth.identities
  for each row
  when (new.provider <> 'email')
  execute function private.secure_account_on_social_link();

-- With verification off an email change also applies immediately, which would let someone move
-- their account onto an address they do not own and get past the guard above. The app does not
-- offer email changes, so they are refused here too.
create function private.prevent_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'Changing the account email is not supported' using errcode = 'P0001';
end;
$$;

create trigger on_auth_user_email_change
  before update of email on auth.users
  for each row
  when (old.email is not null and old.email is distinct from new.email)
  execute function private.prevent_email_change();

revoke execute on function
  private.handle_new_user(),
  private.secure_account_on_social_link(),
  private.prevent_email_change()
from public;
