# Be'er Yosef — Stage 5A: Admin authentication and dashboard shell

This package is based on the uploaded `beeryosef-primary` project. It preserves the public pages and styles, and adds the first secure admin foundation.

## Included

- `/admin-login`: email/password login using Supabase Auth.
- `/admin`: server-protected admin dashboard.
- Server-side Supabase client with cookie-based sessions (`@supabase/ssr`).
- Admin authorization based on the Supabase user's **app_metadata.role = admin** claim.
- Sign-out action.
- Admin-only dashboard counts for locations.
- Admin-specific styling and navigation shell.
- Public header/footer are hidden on `/admin` routes only.

The Locations, Slideshow, Donations, and Settings navigation entries are placeholders for later Stage 5 sub-stages. They are not active management tools yet.

## 1. Copy the files

Extract this ZIP. Copy its `src` folder into your existing project and allow it to merge/replace files.

The only existing files intentionally replaced are:
- `src/app/layout.tsx`
- `src/app/globals.css`

The rest are new files. Keep your existing `.env.local` in the project root; this ZIP intentionally does not contain credentials.

## 2. Install the Supabase SSR package

Run from the project root:

```bash
npm install @supabase/ssr
```

This updates `package.json` and your package lock file.

## 3. Create an admin account

In Supabase Dashboard:
1. Open **Authentication → Users**.
2. Add/invite the administrator account using an email you control.
3. Confirm the account is present.

Do not enable public sign-ups for the admin dashboard.

## 4. Grant the admin role

In **SQL Editor**, replace the email below with the exact email address of the account you just created, then run:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object('role', 'admin')
where email = 'YOUR-ADMIN-EMAIL@example.com';
```

This writes the role to `app_metadata`, which the user cannot change through normal profile updates. Only grant this to trusted administrators.

## 5. Permit admins to read all location rows

The dashboard counts rows in `locations`. If Row Level Security is enabled and your existing policies only allow public rows, add this policy in SQL Editor:

```sql
create policy "Admins can read all locations"
on public.locations
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

If a policy with this name already exists, do not create it again. This policy grants read access only; it does not grant insert, update, or delete. Those permissions will be added deliberately in Stage 5C.

## 6. Run locally

```bash
npm run dev
```

Open:
- Public site: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin-login`

Sign in with the account you created and granted the admin role. An account without the role will be signed out and shown an authorization error.

## Security notes

- Keep `.env.local` out of ZIPs, Git commits, and public repositories.
- The `NEXT_PUBLIC_SUPABASE_ANON_KEY` / publishable key is intended for browser use; never put a Supabase service-role key in a `NEXT_PUBLIC_` variable.
- Access is checked on the server using `auth.getUser()` and the `app_metadata.role` claim.
- Database RLS remains the actual data boundary. Do not rely on hiding admin URLs or UI elements.
- No donation amount is editable in this stage. Stripe-verified donation accounting will be handled separately.
