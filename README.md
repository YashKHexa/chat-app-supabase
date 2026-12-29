# Konvo

Realtime chat built with React and Supabase. There is no custom backend: Supabase handles accounts, data, live updates, files and notifications.

One-to-one chats, groups, file sharing, typing indicators, sent, delivered and seen ticks, online status, unread counts, message search and push notifications.

## Run it locally

You need Node.js 22 or later and Docker Desktop.

```sh
npm install
npx supabase start    # prints the local URL and keys
npm run dev           # http://localhost:5173
```

Create `.env.local` first:

| Name                            | Value                                                      |
| ------------------------------- | ---------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Project URL. Locally `http://127.0.0.1:54321`              |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Starts with `sb_publishable_`. Never use a secret key here |
| `VITE_VAPID_PUBLIC_KEY`         | Optional. Turns on push notifications                      |
| `VITE_TURNSTILE_SITE_KEY`       | Optional. Turns on the CAPTCHA                             |

## Test it

```sh
npm run test:db     # who can read and change what
npm run test:e2e    # two people chatting in real browsers
```

Both need the local stack running.

## Format it

Prettier runs when you save, if your editor has the extension. For every file at once:

```sh
npm run format
```

## Where things are

```
public/                icon, app manifest, service worker
public/emoji/          names for the emoji picker, from emojibase-data 18.0.0
src/components/        shared building blocks
src/components/ui/     shadcn components, set to Konvo's sizes and colours
src/layout/            page frame
src/features/          one folder per feature
src/lib/               Supabase client, types, formatting
supabase/migrations/   tables, access rules, triggers, buckets
supabase/functions/    push notifications, weekly file cleanup
```

After changing a migration, refresh the types:

```sh
npx supabase db reset
npx supabase gen types --lang typescript --local > src/lib/database.types.ts
```

## AI design skills

The skills are not in Git. To install them:

```sh
npx skills install
npx ui-ux-pro-max-cli@latest init --ai claude
npx impeccable install --providers=claude
```

UI UX Pro Max needs Python 3. The rules for using them are in `CLAUDE.md`.

## Deploy

1. Connect the project: `npx supabase login`, then `npx supabase link --project-ref <ref>`.
2. Push the database: `npx supabase db push --remote`.
3. Push the functions: `npx supabase functions deploy`.
4. In the Supabase dashboard:
   - **Auth > Email:** confirm email off, minimum password length 8.
   - **Auth > URL Configuration:** set the site URL and allow `<site>/auth/callback`.
   - **Auth > Sessions:** access token expiry time 900 seconds.
   - **Auth > Google:** add the client ID and secret.
   - **Realtime > Settings:** turn off public access.
5. In Cloudflare, create a Worker named `konvo` from this repo. Build command `npm run build`, deploy command `npx wrangler deploy`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as build variables.
6. Put the site's address in **Auth > URL Configuration** (step 4).

### Push notifications

1. Create a key pair: `npx web-push generate-vapid-keys`.
2. Add these Edge Function secrets in the dashboard: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (your site's URL) and `FUNCTION_SHARED_SECRET` (a long random value).
3. In the SQL editor, tell the database where to call:

   ```sql
   select vault.create_secret('https://<ref>.supabase.co', 'project_url');
   select vault.create_secret('<the same FUNCTION_SHARED_SECRET>', 'function_shared_secret');
   ```

4. Set `VITE_VAPID_PUBLIC_KEY` and build again.

## Accounts without email

Konvo sends no email, so addresses are not verified and there is no "forgot password". An admin can set a temporary password with `scripts/reset-password.mjs`.
