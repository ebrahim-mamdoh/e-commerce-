# Ashour — Database Schema (Supabase / Postgres)

Migrations live in `supabase/migrations/` and are idempotent
(`create … if not exists`, `create or replace`, guarded `create type`):

| File | Content |
|---|---|
| `20261204000001_core_schema.sql` | Enums, tables, indexes, triggers, profile bootstrap |
| `20261204000002_rls_policies.sql` | RLS on every table, grants, storage bucket + policies |
| `20261204000003_functions.sql` | Ratings cache, Arabic search, coupons, `place_order`, order status, dashboard metrics, default settings |

Seed data: `npm run seed` (and `npm run seed:orders` for demo orders). The seed
signs in as an admin account and writes **through RLS** — no service‑role key is
used or stored anywhere.

## 1. Roles & auth

- `auth.users` (Supabase Auth) → `profiles` row created by the
  `handle_new_user` trigger with `role = 'customer'`.
- `app_role` enum: `customer`, `staff`, `admin`.
- `is_staff()` / `is_admin()` — `security definer` helpers used by every policy.
- `guard_profile_role` trigger: only admins (or the database owner in the SQL
  editor) can change a role, so a customer cannot promote themselves by
  updating their own profile.

## 2. Catalogue

| Table | Key columns | Notes |
|---|---|---|
| `categories` | `parent_id`, `slug`, `name_ar`, `icon`, `image_url`, `is_visible`, `is_featured`, `sort_order` | 2-level tree (departments → subcategories). `on delete restrict` protects categories that still have children/products. |
| `brands` | `slug`, `name`, `name_ar`, `country`, `is_featured` | No logos stored by default (no official partnership claims). |
| `products` | `slug`, `sku`, `name_ar`, `model`, `brand_id`, `category_id`, `price`, `compare_at_price` (> price), `key_features[]`, `warranty_months`, `status` (draft/published/archived), `is_featured/is_best_seller/is_new`, `rating_avg/count`, `is_demo` | Trigram indexes on names/model for search. |
| `product_images` | `url`, `alt`, `sort_order` | URLs are either `/catalog/*.svg` placeholders or Supabase Storage public URLs. |
| `product_specifications` | `group_name`, `label`, `value`, `is_key` | Grouped spec table on the PDP. |
| `product_attributes` | `key`, `label`, `value`, `numeric_value` | Facets for filtering (capacity, screen size, HP…). |
| `product_variants` | `name`, `color_hex`, `price_delta`, `stock_quantity` | Ready for colour/size variants. |
| `inventory` | `quantity`, `low_stock_threshold` | One row per product. |
| `related_products` | `relation` = `related` \| `bought_together` | Curated cross-sell. |
| `product_reviews` | `rating`, `is_approved` | Public sees approved only; signed-in users can submit (pending). No fake reviews are seeded. |

## 3. Customers & commerce

| Table | Notes |
|---|---|
| `customers` | One row per phone number (guest or registered); created/updated by `place_order`. |
| `addresses` | Saved addresses per auth user (own rows only). |
| `carts`, `cart_items`, `wishlists`, `wishlist_items` | Per-user server persistence (the storefront currently persists cart/wishlist in localStorage; tables are ready for sync). |
| `orders` | `order_number` (`ASH-YYMMDD-####`), status, payment method/status, customer snapshot, `shipping_address` jsonb, totals, coupon, notes, `is_demo`. |
| `order_items` | Snapshot of name/model/image/price at purchase time. |
| `order_status_history` | Timeline of status changes with notes and actor. |
| `coupons` | `percent`/`fixed`, min order, max discount, window, usage limit. |

**Orders can only be created through `place_order(jsonb)`** (security definer):
direct `insert` on `orders`/`order_items` is revoked from API roles. The
function re-reads prices and stock from the database (the browser cannot set
prices), validates the Egyptian mobile number, checks the payment method is
enabled in settings, applies the coupon, computes shipping, decrements stock
and writes the first history entry. While `store_settings.demo_mode = true`
every order is stored with `is_demo = true`.

## 4. Marketing & content

| Table | Notes |
|---|---|
| `banners` | `placement` hero/promo/strip, copy, CTA, image, theme, schedule. |
| `promotions` + `promotion_products` | Campaign landing pages (`/offers/[slug]`). |
| `homepage_sections` | Ordered, toggleable homepage blocks with jsonb `config` (e.g. `{source: "best_sellers", limit: 12}`). |
| `bridal_packages` + `bridal_package_items` | "جهاز العروسة" bundles; items can be optional (customer can remove them). |
| `content_pages` | Markdown pages (about, delivery, warranty, returns, privacy, terms). |
| `store_settings` (single row) | Contact info, social, shipping fee & free threshold, announcement, enabled payment methods, `demo_mode`. |

## 5. RPC functions

| Function | Who | Purpose |
|---|---|---|
| `search_products(q, max_results)` | anyone | Arabic-normalised search across name, model, brand, category, tags |
| `normalize_ar(text)` | internal | Unifies أ/إ/آ→ا, ة→ه, ى→ي, strips tashkeel |
| `validate_coupon(code, subtotal)` | anyone | Returns `{valid, discount, message}` |
| `place_order(payload)` | anyone | Creates an order safely (see above) |
| `update_order_status(order_id, status, note)` | staff | Status change + history; COD marked paid on delivery |
| `admin_dashboard_metrics()` | staff | KPIs, 30-day sales series, top products, status breakdown |

## 6. Row Level Security summary

| Data | anon | customer | staff | admin |
|---|---|---|---|---|
| Published catalogue, visible categories, brands, active banners/promotions, published bridal & content, settings | read | read | read/write | read/write |
| Draft/archived products, hidden categories | – | – | read/write | read/write |
| Own profile | – | read/update (not role) | read all | read/update all (roles) |
| Own addresses, cart, wishlist | – | full | – | – |
| Orders | via `place_order` only | read own | read/update | read/update |
| Customers | – | read own | read/write | read/write |
| Coupons | – (validate via RPC) | – | read/write | read/write |
| `store_settings` | read | read | read | update |
| Storage `media` bucket | public file URLs | – | upload/update/delete | upload/update/delete |

## 7. Entity overview

```
categories ─┬─< categories (children)
            └─< products >── brands
products ─┬─< product_images
          ├─< product_specifications / product_attributes / product_variants
          ├── inventory
          ├─< related_products >── products
          ├─< product_reviews
          ├─< promotion_products >── promotions
          └─< bridal_package_items >── bridal_packages
auth.users ── profiles
          ├─< addresses, carts ─< cart_items, wishlists ─< wishlist_items
          └─< orders ─< order_items, order_status_history
customers ─< orders
```
