# PlaySlot

A premium sports ground discovery and booking platform built with Next.js, TypeScript, Tailwind CSS, Supabase, and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Configure Supabase

1. Create a Supabase project at https://supabase.com/ if you do not already have one.
2. Copy `.env.example` to `.env.local` in the project root.
3. In Supabase, open **Project Settings → API** and copy the **Project URL** and **anon/public key** into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

4. In the Supabase SQL editor, run `supabase/migrations/202611230001_initial_schema.sql`. The migration creates the profile table and automatically creates a customer profile when a user registers.
5. Optionally run `supabase/seed.sql` for starter locations, sports, and add-ons.
6. In **Authentication → URL Configuration**, set the site URL to `http://localhost:3000` for local development.
7. Restart the dev server after changing `.env.local`.

Never place the Supabase service-role key in frontend or environment variables exposed to the browser.

The login and registration pages use Supabase Auth. Supabase stores account credentials; the browser client persists the authenticated session. If email confirmation is enabled, new users must follow the confirmation link before logging in. Without the Supabase environment variables, the forms display a setup error and do not save credentials locally.

## First administrator

Do not allow public registration to assign admin roles. Create the first account normally, then set its profile role to `admin` directly in Supabase with SQL:

```sql
update public.profiles set role = 'admin' where id = 'USER_UUID';
```

## Routes

- `/` — customer homepage
- `/grounds` — ground browsing
- `/login` and `/register` — authentication screens
- `/bookings` — customer booking history
- `/admin` — protected admin interface

## Validation

- `npm run lint`
- `npm run build`

The migration implements role checks, RLS, a customer/admin profile model, normalized booking entities, unique slot booking protection, and public read policies for venue discovery.
