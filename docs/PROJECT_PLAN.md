# Ashour — Project Plan

## 1. Goal

A production-ready Arabic (Egyptian, RTL) e‑commerce platform for **عاشور —
مؤسسة عاشور ("اسمنا ضمان")**, a family electrical appliances & houseware retailer
with 50+ years of history, plus an admin dashboard that lets the owner run the
catalogue, orders and homepage without a developer.

## 2. Scope

### Storefront
- Home: announcement bar, hero carousel (banners), departments grid, best
  sellers, annual festival block, offers rail, bridal ("جهاز العروسة") packages,
  promo banners, department rails, brands, new arrivals, trust, illustrative
  testimonials, newsletter, footer. Every block is driven by
  `homepage_sections` + `banners` and editable from the admin.
- Navigation: sticky header, live search suggestions (Arabic-normalised),
  mega menu (desktop), drawer (mobile), breadcrumbs.
- Listing pages: `/category/[slug]`, `/brand/[slug]`, `/offers`,
  `/offers/[slug]`, `/search` with filters (price, brand, availability,
  attributes), sort, pagination, active chips and result counts.
- Product page: gallery, price/discount, stock, warranty, delivery note,
  quantity, add to cart, wishlist, compare, key features, grouped specs,
  related / bought-together / similar products, JSON-LD Product schema.
- Bridal: `/bridal` packages and `/bridal/[slug]` customisable package
  (optional items toggle, live total, add whole package to cart).
- Cart (persistent), wishlist, compare (up to 4), checkout (COD & card on
  delivery; online card shown "قريبًا" until a provider is configured),
  order confirmation, login/register, account (orders, addresses, profile),
  content pages, contact page.
- SEO: metadata per page, Open Graph, `sitemap.xml`, `robots.txt`, structured
  data (Organization, Product, BreadcrumbList).

### Admin (`/admin`, staff/admin only)
Overview KPIs + demo-labelled sales chart · Products CRUD (images upload,
specs, attributes, price, stock, flags, status) · Categories · Brands · Orders
(detail, status timeline, notes) · Customers · Inventory / low stock ·
Promotions & coupons · Homepage (banners & sections) · Bridal packages ·
Content pages · Store settings (contact, shipping, payment methods, demo mode)
· Team & roles.

## 3. Architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, strict TypeScript | Server components, ISR, server actions |
| Styling | Tailwind CSS v4 tokens | Fast, consistent RTL-friendly design system |
| Data | Supabase Postgres + RLS + RPC | Security enforced in the database |
| Auth | Supabase Auth (email/password) via `@supabase/ssr` cookies | SSR-safe sessions |
| Files | Supabase Storage `media` bucket | Product/banner images uploaded by staff |
| Forms | react-hook-form + zod | Typed validation with Arabic messages |
| Client state | zustand + localStorage | Cart, wishlist, compare persist without login |
| Charts | recharts | Admin dashboard |
| Hosting | Vercel | Native Next.js hosting |

Security model:
- Only the **publishable** Supabase key is used by the app. No service-role key
  exists in code, env files or Vercel.
- `src/proxy.ts` refreshes sessions and redirects signed-out users away from
  `/admin` and `/account`; the admin layout re-checks `is_staff()` on the
  server; every server action re-checks the role; RLS is the final guard.
- Prices/stock/totals are computed in `place_order` (never trusted from the browser).

Rendering:
- Catalogue pages use a cookie-less Supabase client and ISR
  (`revalidate = 300`); admin mutations call `revalidatePath` so changes
  appear on the storefront immediately.
- Account, checkout and admin pages are dynamic (per-user).

## 4. Content & honesty rules

- Prices are **indicative December 2026 market prices**, not Ashour's actual
  selling prices; the footer and product pages say so and invite customers to
  confirm with the store.
- Phone numbers, addresses and branches are **not invented**: the contact page
  shows only verified channels (email, Instagram, Facebook) and the owner fills
  the rest from Admin → Settings.
- No official distributor/partnership claims; brands are typographic tiles.
- Testimonials are labelled "نماذج توضيحية"; no fake reviews.
- All seeded rows carry `is_demo = true`; demo orders use fake names/phones
  ("عميل تجريبي").
- Online payment is shown as unavailable until a provider is integrated.

## 5. Milestones

1. Research & brand analysis → `docs/ASHOUR_BRAND_RESEARCH.md` ✅
2. Design system → `docs/DESIGN_SYSTEM.md` ✅
3. Database schema, RLS, functions, migrations → `docs/DATABASE_SCHEMA.md` ✅
4. Catalogue data (174 products, 45 subcategories, 32 brands, bundles) & images ✅
5. Storefront
6. Cart, checkout, accounts
7. Admin dashboard
8. QA: typecheck, lint, build, browser E2E on mobile/tablet/desktop
9. GitHub + Vercel deployment → `docs/DEPLOYMENT.md`
10. Handoff report → `docs/HANDOFF.md`

## 6. Go-live checklist for Ashour (owner actions)

- [ ] Fill phone, WhatsApp, address, map link, working hours in Admin → Settings.
- [ ] Replace illustrative product images with real photos.
- [ ] Review and confirm every price, warranty and stock quantity.
- [ ] Turn **demo mode** off and delete/archive demo orders when going live.
- [ ] Configure custom SMTP in Supabase Auth (the default sender is rate-limited).
- [ ] Decide on an online payment provider (Paymob / Fawry / Kashier) if needed.
- [ ] Connect a custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL`.
- [ ] Change the demo admin password and invite real staff accounts.
