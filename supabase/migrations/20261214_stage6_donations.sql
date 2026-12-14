-- =====================================================================
-- Be'er Yosef — Stage 6: Stripe donations (database changes)
--
-- Run this ONCE in: Supabase Dashboard -> SQL Editor -> New query.
-- It is additive and safe to re-run: no tables or data are deleted.
--
-- Amount convention after this migration:
--   donations.amount        = AGOROT (1 ILS = 100 agorot), e.g. 18 ILS = 1800
--   locations.goal_amount   = whole SHEKELS (unchanged), e.g. 12000
--   public_location_totals  = AGOROT; the website divides by 100
-- =====================================================================

begin;

-- 1) Fix the test location: its slug and name start with a tab character.
update public.locations
set slug = btrim(slug, E' \t\r\n'),
    name = btrim(name, E' \t\r\n')
where slug <> btrim(slug, E' \t\r\n')
   or name <> btrim(name, E' \t\r\n');

-- 2) Donations: new columns.
alter table public.donations
  add column if not exists dedication_type text,
  add column if not exists updated_at timestamptz not null default now();

-- dedication_type: 'in_memory_of' or 'in_honor_of' (or null = no dedication).
alter table public.donations drop constraint if exists donations_dedication_type_check;
alter table public.donations
  add constraint donations_dedication_type_check
  check (dedication_type is null or dedication_type in ('in_memory_of', 'in_honor_of'));

-- 3) Allow an 'expired' status (checkout abandoned / timed out in Stripe).
alter table public.donations drop constraint if exists donations_payment_status_check;
alter table public.donations
  add constraint donations_payment_status_check
  check (payment_status in ('pending', 'paid', 'failed', 'expired', 'refunded'));

-- 4) Currency is stored lowercase, as Stripe uses it (currently always 'ils').
alter table public.donations drop constraint if exists donations_currency_check;
alter table public.donations
  add constraint donations_currency_check
  check (currency = lower(currency) and length(currency) = 3);

-- 5) A location that has donations can no longer be deleted.
--    Previously ON DELETE SET NULL would silently turn its donations into
--    general donations. Set the location's status to 'inactive' instead.
alter table public.donations drop constraint if exists donations_location_id_fkey;
alter table public.donations
  add constraint donations_location_id_fkey
  foreign key (location_id) references public.locations(id) on delete restrict;

-- 6) Indexes for totals and lookups.
create index if not exists donations_location_status_idx
  on public.donations (location_id, payment_status);
create index if not exists donations_payment_intent_idx
  on public.donations (stripe_payment_intent_id);

-- 7) Keep updated_at current (reuses the existing touch_updated_at function).
drop trigger if exists donations_touch_updated_at on public.donations;
create trigger donations_touch_updated_at
  before update on public.donations
  for each row execute function public.touch_updated_at();

-- 8) Log of processed Stripe webhook events (duplicate protection).
--    RLS on with no policies: only the server (service role) can use it.
create table if not exists public.stripe_events (
  id           text primary key,          -- Stripe event id, e.g. evt_...
  type         text not null,
  processed_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security;

-- 9) Public totals: paid, location-specific, ILS donations only (in agorot).
--    Same signature as before, so the website code keeps working.
create or replace function public.public_location_totals()
returns table(location_id uuid, total_raised bigint)
language sql
stable
security definer
set search_path to 'public'
as $$
  select d.location_id, coalesce(sum(d.amount), 0)::bigint as total_raised
  from public.donations d
  where d.payment_status = 'paid'
    and d.location_id is not null
    and d.currency = 'ils'
  group by d.location_id;
$$;

-- 10) Admin check: the website authorizes admins with the auth
--     app_metadata.role = 'admin' claim, but the database checked only the
--     (empty) admins table. Accept either, so admins can read donations.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
      or exists (select 1 from public.admins where user_id = auth.uid());
$$;

commit;
