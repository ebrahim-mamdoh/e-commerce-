# Ashour — Deployment Guide

## 1. Where everything lives

| Piece | Location |
| --- | --- |
| Source code | GitHub `ebrahim-mamdoh/e-commerce-` (branch `main`) |
| Hosting | Vercel, account **Ebrahim Borham**, project **ashour-store** |
| Database, auth, file storage | Supabase project `emfndynrwsmhdjaacxsk` |

Every push to `main` triggers a new production deployment on Vercel. Pushes to other branches get preview URLs.

## 2. Environment variables

Only three variables are needed by the running site. All three are **public by design** (they are compiled into the browser bundle) and are protected by Row Level Security in the database, not by secrecy.

| Variable | Value | Where |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://emfndynrwsmhdjaacxsk.supabase.co` | Vercel + `.env.local` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → *publishable* key | Vercel + `.env.local` |
| `NEXT_PUBLIC_SITE_URL` | The public site address, e.g. `https://ashour-store.vercel.app` (no trailing slash). Used for sitemap, canonical URLs and Open Graph. | Vercel + `.env.local` |

Local-only (never add these to Vercel):

| Variable | Purpose |
| --- | --- |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | An existing **admin** account used by `npm run seed` to write the demo catalog through RLS. |

The project never uses the Supabase **service role / secret key**. Do not add it anywhere.

After changing a variable in Vercel (Project → Settings → Environment Variables), redeploy (Deployments → ⋯ → Redeploy) because `NEXT_PUBLIC_*` values are baked in at build time.

## 3. Database setup (fresh Supabase project)

Run the four migrations **in order** in Supabase → SQL Editor (or with the Supabase CLI):

1. `supabase/migrations/20261204000001_core_schema.sql` — tables, enums, indexes, triggers, profile bootstrap
2. `supabase/migrations/20261204000002_rls_policies.sql` — RLS on every table, grants, `media` storage bucket + policies
3. `supabase/migrations/20261204000003_functions.sql` — RPCs (`place_order`, `update_order_status`, dashboard metrics…) and default store settings
4. `supabase/migrations/20261204000004_engagement.sql` — newsletter sign-ups and contact-form messages

Then create the first administrator:

1. Register normally on the site (`/register`) or create the user in Supabase → Authentication.
2. In the SQL Editor (runs as the database owner, which the role-guard trigger allows):
   ```sql
   update public.profiles set role = 'admin' where email = 'owner@example.com';
   ```
3. From then on, add staff from the dashboard: **فريق العمل والصلاحيات** (`/admin/team`).

## 4. Loading the demo catalog

```powershell
npm install
npm run seed          # categories, brands, 174 products, banners, sections, bridal packages, promotions, pages
npm run seed:orders   # optional: 28 clearly-marked demo orders
```

The seed is idempotent (upserts by slug/code). It only replaces rows it owns (products by slug, banners/promotions flagged `is_demo`). Re-running it **resets stock quantities and prices of seeded products** to the seed values, so do not run it against live data once real prices are entered.

## 5. Local development

```powershell
copy .env.example .env.local   # then fill the values
npm install
npm run dev                    # http://localhost:3000
```

Quality checks (all must pass before pushing):

```powershell
npm run typecheck
npx eslint .
npm test
npm run build
```

## 6. Caching and how admin changes reach the storefront

Catalog pages use ISR (5-minute revalidation) plus a `catalog` cache tag. Every admin save calls `refreshStorefront()`, so edits made **in the dashboard** appear on the storefront immediately. Changes made directly in Supabase (SQL editor, seed script) appear within ≤ 5 minutes, or immediately after any dashboard save / a redeploy.

## 7. Security model (summary)

- RLS is enabled on every table; anonymous users can only read published catalog content and call `place_order`.
- Staff/admin rights come from `profiles.role`, checked in the database (`is_staff()`, `is_admin()`), in `src/proxy.ts`, and again in every server action (`requireStaff` / `requireAdmin`). Hiding links is never the only protection.
- Customers cannot change their own role (trigger `guard_profile_role`).
- Uploads go to the `media` bucket; only staff can write.

## 8. Go-live checklist (before real customers)

- [ ] **Supabase Auth**: decide on "Confirm email" (Authentication → Providers → Email) and configure custom **SMTP** — the default sender is heavily rate-limited.
- [ ] Supabase → Advisors: review Security and Performance advisors.
- [ ] Fill real **phone, WhatsApp, address, map link, working hours** in Admin → إعدادات المتجر (none were invented).
- [ ] Set the real **shipping fee / free-delivery threshold** in settings (currently 0 / none → shown as "يتحدد عند تأكيد الطلب").
- [ ] Replace illustrative product images with real photos; confirm every **price, warranty and stock** (seed values are indicative only).
- [ ] Turn **demo mode off** in settings; archive or delete demo orders, demo coupons, demo promotions.
- [ ] Delete or change the passwords of the demo accounts (`admin@ashour.demo`, `customer@ashour.demo`); create real staff accounts.
- [ ] Online payment is **not** operational. Integrating a provider (Paymob, Fawry, Kashier…) requires a merchant account and server-side webhook handling; until then checkout is cash/card on delivery only.
- [ ] Connect a custom domain in Vercel (Project → Settings → Domains) and update `NEXT_PUBLIC_SITE_URL`, then redeploy.
- [ ] Add the production domain to Supabase → Authentication → URL Configuration (Site URL + Redirect URLs).

## 9. Rollback

Vercel → Project → Deployments → pick a previous good deployment → ⋯ → **Promote to Production** (instant). Database changes are not rolled back by this; take a backup (Supabase → Database → Backups) before running new migrations.
