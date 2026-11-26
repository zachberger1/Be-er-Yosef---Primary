# Be'er Yosef — Architecture & Stage 1 Plan

## Scope decision

- Public routes: `/`, `/about`, `/locations`, `/donate`.
- No individual location detail pages in this stage. Location CTAs go to the donation flow, carrying the selected location when applicable.
- Private route: `/admin` and protected admin subroutes as needed.
- Jerusalem is the initial operating area; the data model supports other cities later.

## Stack

- Next.js App Router + React + TypeScript
- Tailwind CSS
- Supabase: PostgreSQL database, Auth, and Storage
- Stripe Checkout for payments
- Stripe webhook for authoritative payment confirmation
- Vercel for deployment
- Lucide icons; lightweight motion only where it improves usability

## Why Supabase

Supabase provides relational data for locations and donations, authentication for the admin area, and image storage in one platform. PostgreSQL makes fundraising totals and location-specific reporting straightforward. Keep payment processing in Stripe and never store card details in our database.

## Routes

- `/` — hero location slideshow, project intro, story, featured locations, project impact, donate CTA
- `/about` — mission, origin story, goals, water accessibility, future vision
- `/locations` — public list of active/upcoming/completed locations with status and progress
- `/donate` — general or location-specific donation selection, amounts, donor details, checkout handoff
- `/admin` — secure admin dashboard (protected)

No `/locations/[slug]` pages at this stage.

## Data model (initial)

### `locations`
- `id` UUID primary key
- `slug` unique text (internal identifier; not a public detail route)
- `name` text
- `city` text, default Jerusalem
- `address` text nullable
- `description` text
- `image_path` text nullable (Supabase Storage)
- `goal_amount` integer (minor currency units; currency configurable, initially ILS)
- `status` enum/text: `active`, `upcoming`, `completed`, `inactive`
- `show_in_home_slideshow` boolean
- `show_on_locations_page` boolean
- `sort_order` integer
- `created_at`, `updated_at`

### `donations`
- `id` UUID primary key
- `stripe_checkout_session_id` unique text nullable
- `stripe_payment_intent_id` text nullable
- `location_id` UUID nullable FK to `locations` (null means general project donation)
- `amount` integer (minor currency units)
- `currency` text
- `donor_name` text nullable
- `donor_email` text nullable
- `payment_status` enum/text: `pending`, `confirmed`, `failed`, `refunded`
- `created_at`, `confirmed_at` nullable

Only verified Stripe webhook events can mark donations as confirmed. Fundraising totals are calculated from confirmed records, never from browser-submitted data or success-page visits.


### `site_settings` (single settings record or key/value table)
- project name and short description
- home headline/subheadline and CTA text
- about/story content
- contact email/phone (optional)
- Instagram URL
- donation currency and suggested amounts
- updated timestamp

### Admin/auth
Use Supabase Auth. Restrict management access to explicitly authorized admin accounts. Enforce authorization in server-side handlers and database Row Level Security policies; hiding admin links is not security.


## Storage

- Supabase Storage bucket for location photos and other website images.
- Validate file type and size; use generated unique names; do not accept arbitrary executable files.
- Public read access only for approved website imagery; upload/delete restricted to admins.


## Donation flow

1. Visitor selects general donation or a specific location and chooses a suggested/custom amount.
2. Server validates amount, currency, and location ID.
3. Server creates a pending donation record and Stripe Checkout Session.
4. Visitor completes or cancels checkout.
5. Stripe webhook verifies its signature and updates payment status idempotently.
6. Public fundraising totals update from confirmed donations.
7. Success/cancel pages provide clear status, but never independently confirm a payment.

Keep Stripe secret key and webhook signing secret server-only. Use idempotency protections for webhook processing.


## Initial project structure

```text
beer-yosef/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                 # Home
│   │   ├── about/page.tsx
│   │   ├── locations/page.tsx
│   │   └── donate/page.tsx
│   ├── admin/
│   │   ├── login/page.tsx
│   │   └── page.tsx                 # Dashboard
│   ├── api/
│   │   ├── donations/checkout/route.ts
│   │   └── stripe/webhook/route.ts
│   ├── donation-success/page.tsx
│   ├── donation-cancelled/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── layout/                      # Nav, footer, mobile menu
│   ├── home/                         # Hero slideshow, story, impact sections
│   ├── locations/                     # Location list cards, progress display
│   ├── donations/                     # Donation form and amount controls
│   └── ui/                            # Shared UI primitives
├── lib/
│   ├── supabase/                      # Client/server helpers
│   ├── stripe.ts
│   ├── validations/
│   └── utils.ts
├── types/
├── public/
│   ├── images/
│   └── icons/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── middleware.ts                         # Auth/session protection as appropriate
├── .env.example
└── README.md
```

## Design foundation (to establish in Stage 2)

- Primary: clear water-inspired blues, with navy for text and contrast.
- Background alternation: pure white and very light off-white/gray (`white-80` feel).
- Avoid overly rounded, repetitive card grids and generic landing-page styling.
- Use strong typography, photography, spacious editorial composition, subtle water-inspired details, and restrained motion.
- Responsive and accessible: keyboard navigation, visible focus states, sufficient contrast, reduced-motion support, and semantic headings.

## Environment variables (planned)

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never commit real secrets. `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET` are server-only.

## Build stages

1. Architecture (this document)
2. Visual system and shared layout
3. Public pages with responsive behavior and database-ready interfaces
4. Supabase schema, RLS, auth, storage, and dynamic content
5. Admin tools for locations, donations, and content
6. Stripe checkout + verified webhooks + totals
7. Testing, accessibility, performance, deployment

## Explicitly deferred

- Individual location detail pages
- Memorial/in-honor dedication workflow
- Recurring donations
- Donor public listing
- Multi-filter-per-location management
- Map visualization
- Hebrew RTL interface
- Multi-city operations UI

The schema and route structure should avoid blocking these later additions, but they are not part of the current implementation.
