# Ashour — Final Handoff Report

Date: 4 December 2026

| | |
| --- | --- |
| **Live website** | https://ashour-store.vercel.app |
| **Admin dashboard** | https://ashour-store.vercel.app/admin (sign-in page: `/admin/login`) |
| **Source code** | https://github.com/ebrahim-mamdoh/e-commerce- (branch `main`) |
| **Hosting** | Vercel, account Ebrahim Borham, project `ashour-store` (auto-deploys on every push to `main`) |
| **Backend** | Supabase project `emfndynrwsmhdjaacxsk` |

---

## 1. Project summary

A complete Arabic (Egyptian, RTL) e-commerce platform for **مؤسسة عاشور — "اسمنا ضمان"**, built as a proposed digital channel for a 50-year-old appliances and houseware retailer. It has three parts:
- a premium storefront,
- a working administration dashboard,
- a real Supabase database with Row Level Security.

It is seeded with a realistic, interconnected demo catalog. Online payment is intentionally **not** enabled. Checkout is cash or card **on delivery**, and while demo mode is on every order is flagged as a demonstration order.

## 2. Brand research findings

Full detail is in `docs/ASHOUR_BRAND_RESEARCH.md`.

- **Name and slogan.** The correct name is **عاشور** (not عشور). The slogan **"اسمنا ضمان"** and the hashtag `#عاشور_اسمنا_ضمااان` appear on almost every post.
- **Identity.** The logo is a gold "ashour" wordmark with a wall-socket "o" on charcoal. Staff wear navy uniforms, and festival campaigns use red and gold. The site palette follows this (charcoal + champagne gold, with festival red for offers). The site's logo is a re-creation, so the official vector file must be supplied.
- **Heritage.** The business presents itself as 50 years old ("50 سنة ثقة … 50 سنة ضمان"), a family business with a large uniformed team.
- **Signature campaign.** The **annual discount festival (مهرجان عاشور السنوي)** starts on 1 January. Its core customer segment is **brides and families preparing a new home (جهاز العروسة)**.
- **Brands seen in Ashour content.** Midea, Toshiba, Bosch, Trust, White Whale, Universal and Kenwood. These appear only as products for sale; **no partnership or authorised-dealer claim is made**.
- **Contact details.** Only an email address and the social accounts are public. The address, phone, WhatsApp number and opening hours were **not** found and were **not** invented.
- **UX benchmarks.** Carrefour Egypt and HyperOne were used for UX patterns and price calibration only.

## 3. Implemented features

**Storefront**
- **Home page:** hero carousel, department grid, product rails (offers, best sellers, new arrivals), festival block with countdown, bridal packages, brand rail, trust strip, newsletter.
- **Product listings:** category, brand, search and offers pages. Filters cover price, brand, sub-category, attributes (capacity, size, …) and availability. You can sort and paginate, and filters are stored in the URL.
- **Search:** live suggestions in the header plus a full results page.
- **Product page:** gallery, prices with discount badge, key features, grouped specifications, warranty text, stock status, quantity, add to cart / buy now, wishlist, compare, related products.
- **Cart, wishlist and compare:** these persist on the device. Compare holds up to 4 products and shows their specs side by side.
- **Checkout:** cash on delivery or card on delivery, with zod validation, coupon codes and Egyptian governorates. Prices and stock are re-checked on the server by a database function. Online card and InstaPay are shown as *unavailable*.
- **Customer accounts:** register, login, order history, order details, saved addresses.
- **Bridal (جهاز العروسة):** 6 bundles, each with item lists and a "add whole package to cart" button.
- **Content and SEO basics:** content pages (about, delivery, warranty, returns, privacy, terms), a contact form, metadata, Open Graph, sitemap.xml, robots.txt, structured URLs.
- **Layout and accessibility:** mobile-first from 320 px, with no horizontal overflow at 320 / 375 / 430 / 768 px. Accessible labels, keyboard navigation and focus states are in place.

**Admin dashboard:** see section 7.

## 4. Technology stack

- **App:** Next.js 16.5 (App Router, Server Components, Server Actions, ISR + cache tags), React 19.3, strict TypeScript.
- **UI and forms:** Tailwind CSS v4 with design tokens, Lucide icons, React Hook Form + Zod, Zustand (cart / wishlist / compare), Recharts (dashboard), Sonner (toasts).
- **Backend:** Supabase (Postgres, Auth, Storage) through `@supabase/ssr`, using only the publishable key.
- **Testing and hosting:** Vitest, ESLint; deployed on Vercel.

## 5. Database architecture

The full schema is in `docs/DATABASE_SCHEMA.md`, and the migrations are in `supabase/migrations/`.

**Tables:**
- **Catalog:** `categories` (two levels), `brands`, `products`, `product_images`, `product_specifications`, `product_attributes`, `inventory`, `related_products`.
- **Merchandising:** `promotions` + `promotion_products`, `coupons`, `banners`, `homepage_sections`, `bridal_packages` + items, `content_pages`, `store_settings`.
- **People and orders:** `profiles` (with roles), `addresses`, `wishlists`, `orders`, `order_items`, `order_status_history`.
- **Engagement:** `newsletter_subscribers`, `contact_messages`.

**Server-side functions:**
- `place_order`: atomic order placement. It re-prices on the server, validates coupons and stock, and decrements inventory.
- `update_order_status`: status changes with history.
- Dashboard metrics.

**Storage:** the `media` bucket holds uploaded images.

## 6. Seeded catalog statistics

| Item | Count |
| --- | --- |
| Departments / sub-categories | 8 / 45 |
| Brands | 32 |
| Products | **174** (348 images, 1,457 specification rows, 597 filter attributes, 755 related-product links) |
| Bridal packages | 6 |
| Hero/promo banners | 7 |
| Homepage sections | 12 |
| Promotions / coupons | 3 / 3 |
| Content pages | 6 |
| Demonstration orders | 28 (fictional customers, flagged `is_demo`) |

The demo data is clearly separated from real data:
- Seeded rows carry `is_demo = true`.
- Every price is labelled "سعر استرشادي — يتم تأكيد السعر النهائي والتوفر عند تأكيد الطلب" (indicative price, confirmed when the order is confirmed).
- Warranty text says the manufacturer's warranty applies and its duration is confirmed with the order.
- Stock quantities are demo values.

Product images are original illustrations generated for this project. **No external image URLs were invented.**

## 7. Admin capabilities

All of these were tested end-to-end on localhost.

| Area | What the owner can do |
| --- | --- |
| Overview | Sales, order and customer KPIs, sales chart, latest orders, low-stock alerts |
| Products | Create, edit, publish / hide / archive / delete. Multi-image upload with reordering; specs, attributes, price, discount price, stock, warranty, badges |
| Categories | Two-level tree, icon, image, order, visibility |
| Brands | Logo, description, order, visibility |
| Inventory | Inline stock and low-stock threshold editing, low-stock filter |
| Orders | Filter, search, open details, change status with notes (stock is optionally returned on cancel / return), payment status, internal notes, call / WhatsApp links |
| Customers | List, details, order history, internal notes |
| Promotions | Campaigns with dates, discount type, product picker |
| Coupons | Percentage or fixed, minimum order, usage limit, dates, enable / disable |
| Homepage | Hero and promo banners (image, text, link, schedule), section order and visibility, product-rail sources |
| Bridal | Packages with an item picker, quantities, optional items |
| Content pages | Markdown editor with preview |
| Messages | Contact-form messages and newsletter subscribers |
| Settings *(admin only)* | Store contacts, social links, shipping fee, free-shipping threshold, announcement bar, demo mode, payment methods (online payment locked off) |
| Team *(admin only)* | Grant or revoke the staff / admin role. The last admin can't remove their own role |

Every save refreshes the storefront cache, so changes show up immediately.

## 8. Security measures

- **Database access rules:** Row Level Security is on for every table.
  - Anonymous visitors can read only published content and can only create orders through `place_order`.
  - Customers see only their own profile, addresses and orders.
- **Roles:** stored in `profiles.role` and checked in four places: in the database (`is_staff()`, `is_admin()`), in `src/proxy.ts`, in the admin layout, and again in **every server action**. Hiding menu links is never the only protection.
- **No privilege escalation:** the `guard_profile_role` trigger stops users from changing their own role.
- **No service-role key** anywhere in the code, the repo, or Vercel. The browser only gets the publishable key.
- **Input validation:** zod on the client and on the server, plus database check constraints.
- **Secrets:** `.env.local` and `ADMIN_ACCESS.local.md` are gitignored. The repo was scanned for secrets before the first push.
- **Verified live against the database:**
  - Without signing in: inserts, updates, admin functions and uploads are all rejected.
  - Signed in as a customer: `/admin` returns "not authorised", role changes are rejected, and writes to products, inventory and banners affect 0 rows.

## 9. Testing results

| Check | Result |
| --- | --- |
| `tsc --noEmit` | ✅ 0 errors |
| `eslint .` | ✅ 0 problems |
| Vitest unit tests (listing / filter logic, validation, utilities) | ✅ 29 / 29 |
| `next build` | ✅ success (48 routes) |
| Admin E2E (browser): create product → visible in store; edit price → discount badge in store; add category; create banner → on home page; change order status → history updated; save settings; coupon create/delete; delete test data | ✅ |
| Security E2E (anonymous + customer session) | ✅ all forbidden actions rejected |
| Responsive check 320 / 375 / 430 / 768 px | ✅ no horizontal overflow |
| Production smoke test (home, category, product, search, offers, bridal, brands, cart, checkout, content page, sitemap, robots, search API, 404, admin redirect) | ✅ |

### Performance and SEO (PageSpeed Insights, mobile, 4 Dec 2026)

| Page | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 98 | 100 | 100 | 100 |
| Product | 96 | 100 | 100 | 100 |
| Category | 94 | 100 | 100 | 100 |

The following are in place:
- **Open Graph cards:** branded 1200×630 PNG cards for every public page type (home, products, categories, brands, offers, bridal packages, content pages). Pages without their own card use the site card.
- **Structured data:** Organization/Store, WebSite search, Product/Offer, ItemList, BreadcrumbList and FAQPage.
- **AI crawlers:** `/llms.txt`, and robots.txt allows AI search crawlers.
- **Search Console:** ownership verified and the sitemap submitted.
- **Missing pages:** return a real HTTP 404.

The plan and the full details are in `docs/PERFORMANCE_SEO_PLAN.md`.

## 10. Deployment status

The site is deployed to production on Vercel from GitHub `main`, and every push redeploys automatically. Environment variables are set: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`. Details are in `docs/DEPLOYMENT.md`.

## 11–12. URLs

- Website: **https://ashour-store.vercel.app**
- Admin: **https://ashour-store.vercel.app/admin**

## 13. Secure access to the admin account

- A demonstration **admin** account and a demonstration **customer** account exist in Supabase Auth.
- Their emails and passwords are **not** in the repository. They are in `ADMIN_ACCESS.local.md` on the development machine (gitignored) and should be shared with the owner privately, not by public message.
- Sign in at `/admin/login`.
- Before going live:
  1. Create the owner's real account at `/register`.
  2. Make it admin from **فريق العمل والصلاحيات** (or with the SQL in `docs/DEPLOYMENT.md`).
  3. Then remove the admin role from the demo admin, or change its password in Supabase → Authentication → Users.

## 14. Remaining limitations

- **Online payment is not integrated.** A real provider (Paymob, Fawry, Kashier, …) needs a merchant account and webhook handling.
- **No transactional emails or SMS** for orders yet. The owner confirms orders by phone or WhatsApp from the dashboard.
- **Supabase Auth still uses the default email sender**, which is rate-limited. Configure custom SMTP and decide on email confirmation.
- **Visuals are placeholders:** product images are illustrations, and the logo is a faithful re-creation. Both should be replaced with real photos and the official logo file.
- **Delivery is not automated.** There are no shipping zones or courier integration; the fee is a single setting and currently shows "decided on confirmation".
- **Interface language:** the storefront is Arabic only.

## 15. What the owner must provide before going live

1. **Store contacts:** phone, WhatsApp, address(es), map link, opening hours. Enter them in Admin → إعدادات المتجر.
2. **Prices, stock and warranty:** real selling prices, real stock and real warranty terms for every product. All seeded values are indicative.
3. **Brand assets and photos:** the official logo file and real product photos.
4. **Delivery and installation policy:** fees and areas, then set the shipping fee and threshold in settings.
5. **Festival details:** the actual dates, gifts and terms for the annual festival (the site makes no specific promise).
6. **Policies:** confirmation of the return/exchange policy and the content-page texts.
7. **Brand relationships:** any official dealer relationships that *may* be stated on the site (none are claimed today).
8. **Domain:** a custom domain if wanted (then update `NEXT_PUBLIC_SITE_URL` and Supabase Auth URLs).
9. **Payment and launch:** a payment provider account if online payment is wanted. Then turn demo mode off and archive the demo orders, coupons and promotions.

---

## How-to guides (for the owner)

All of these are done from **https://ashour-store.vercel.app/admin** after signing in.

### Add a product
1. **المنتجات** → **منتج جديد**.
2. Fill in:
   - **Names:** Arabic name (required) and English name (the link slug is generated from it).
   - **Identifiers:** SKU, model, brand and category.
   - **Prices:** the price, plus a "before discount" price if it's on offer.
   - **Stock:** quantity and low-stock alert level.
3. **Images:** upload one or more, drag to reorder; the first one is the main image.
4. Add **key features** and **specifications** (group / label / value; tick "key" to show it near the price). Add **attributes** (for example `capacity_l = 18`) so the product appears in filters.
5. Choose **منشور** (published) and save. It appears in the store immediately.

### Manage categories
1. **الأقسام** → **قسم جديد**.
2. Choose a parent department to create a sub-category, then set the name, link, icon, image and order.
3. Edit or hide any category from its row. A category that still contains products can't be deleted until they are moved.

### Update prices
- **Quick:** in **المنتجات**, open the product, change **السعر** (and **السعر قبل الخصم** to show a discount badge), then save.
- **Stock only:** **المخزون** lets you edit quantities inline.

### Upload images
- In any image field (product, category, brand, banner, bridal package), click **رفع صورة** and pick a file. It is stored in Supabase Storage (`media`).
- You can also paste an existing image URL.
- Recommended sizes:
  - products: square, ≥ 1000 px, plain light background;
  - hero banners: a **photo** (JPG/PNG/WebP), ideally 2400 px or wider at about 3:2, gets the full-height photo layout. The photo fills the slide and is anchored to the bottom, so keep people in the lower two-thirds. The text sits top-right over a dark overlay. An **SVG illustration** keeps the split layout (text and illustration side by side).
  - The first hero slide currently uses the team photo in front of the shop (`public/hero/ashour-team.jpg`). It was upscaled 2× from the 1280 px original. For sharper results, upload the photographer's original file.

### Manage orders
1. **الطلبات**: filter by status or search by order number, name or phone.
2. Open an order to see items, totals, customer details and the status history.
3. Use the **call / WhatsApp** buttons to confirm with the customer.
4. Change the status (pending → confirmed → processing → shipped → delivered). You can add a note.
5. When cancelling or returning, tick "return to stock" to put the quantities back.
6. Update the payment status, and keep internal notes that the customer never sees.

### Create promotions
- **Campaign:** **العروض والحملات** → **عرض جديد**. Set the title, dates and discount label, then pick the products. The campaign gets its own page at `/offers/<slug>` and shows in the offers area.
- **Discount code:** **كوبونات الخصم** → **كوبون جديد**. Set the code, percentage or fixed amount, minimum order, usage limit and dates.
- **Per-product discount:** set **السعر قبل الخصم** on the product. The discount percentage badge is calculated automatically.

### Update homepage banners
1. **الصفحة الرئيسية** → **البانرات** → **بانر جديد**.
2. Choose the placement (hero carousel or promo), then the image, title, subtitle, button text and link.
3. Optionally set start and end dates, and the order.
4. Toggle it active and save. The home page updates immediately.
5. In the same screen, reorder, show or hide the home sections and change which products each rail shows.

---

## Demonstration script (18 steps)

1. Open https://ashour-store.vercel.app: the charcoal-and-gold identity, slogan "اسمنا ضمان" and 50-year story are shown.
2. Browse the departments grid and mega menu (174 products, 8 departments).
3. Search "ثلاجة" in the header (live suggestions) and open the full results.
4. Open a product: gallery, specs, warranty, related products.
5. Explore a category with filters (brand, price, capacity).
6. Open **العروض** and the festival campaign.
7. Open **جهاز العروسة** and add a whole package to the cart.
8. Review the cart → checkout (cash on delivery). The order is saved as a demonstration order.
9. Sign in at `/admin/login`.
10. **المنتجات → منتج جديد**: create a product and publish it.
11. Edit it, then change its price and add a "before discount" price.
12. Open it in the store: the new price and discount badge show immediately.
13. **الأقسام**: add a new sub-category; its page is live at once.
14. **الصفحة الرئيسية**: create a hero banner, then refresh the home page to see it.
15. **الطلبات**: open the order from step 8, change its status to confirmed with a note, and watch the history update.
16. Check the overview dashboard KPIs.
17. Turn the new product to draft: it disappears from the store.
18. Delete or archive the test data.
