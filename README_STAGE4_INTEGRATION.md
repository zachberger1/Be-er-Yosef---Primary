# Be'er Yosef Stage 4 — Supabase connection

This patch connects the Stage 3 public location cards and homepage slideshow to Supabase, while keeping the existing design classes.

## 1) Apply the database update

If you already ran the Stage 4 SQL, run the **updated** `supabase/schema.sql` in Supabase SQL Editor. This is safe to rerun: it uses idempotent table/policy setup and adds the public aggregate RPC `public_location_totals()` which reveals only paid totals by location, not individual donation records.

## 2) Add dependency

From your website project root (the folder containing `package.json`):

```bash
npm install @supabase/supabase-js
```

## 3) Add environment variables

Create `.env.local` in the project root. Copy from `.env.local.example` and replace the placeholder with your publishable key. Never put a service-role key in this file's `NEXT_PUBLIC_` variables or in browser code.

## 4) Copy integration files

Copy the `src` directory from this package into your project `src` directory, replacing the matching files and adding the new files. The updated `src/app/page.tsx` and `src/app/locations/page.tsx` are included in this patch.

## 5) Restart

Stop the dev server, then:

```bash
npm run dev
```

## How it behaves

- Public records are loaded from `locations` where `show_publicly = true` and `status != inactive`.
- Homepage slideshow uses only records marked `show_in_slideshow = true`.
- Homepage featured cards use `is_featured = true`.
- `/locations` shows all public records.
- Fundraising raised totals are loaded through a safe aggregate RPC that returns only paid donations grouped by location.
- If Supabase isn't configured, is unreachable, or returns no locations, the website uses the Stage 3 sample locations as a fallback.

## Adding your first locations

In Supabase Dashboard → Table Editor → `locations`, insert location rows. Use lowercase status values (`active`, `upcoming`, `completed`, `inactive`). `goal_amount` is in the currency's minor unit? **No**: it is stored as whole units as currently expected by the frontend (e.g., 12000). Add an `image_url` as a publicly accessible URL or use the `location-images` storage bucket. Set `show_publicly`, `is_featured`, `show_in_slideshow`, and `sort_order` as appropriate.

## Note
This is public-read integration only. Admin login, upload UI, server-side privileged operations, and Stripe remain later stages. Donation totals will stay at zero until verified paid donation records exist.
