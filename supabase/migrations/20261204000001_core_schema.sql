-- =====================================================================
-- Ashour e-commerce — core schema
-- Safe to run on an empty project. Uses IF NOT EXISTS where practical.
-- =====================================================================

create extension if not exists pg_trgm with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- Enums ----------------------------------------------------
do $$ begin
  create type public.app_role as enum ('customer', 'staff', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cod', 'card_on_delivery', 'online_card', 'instapay');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('unpaid', 'paid', 'refunded');
exception when duplicate_object then null; end $$;

-- ---------- Helpers --------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Roles & profiles -----------------------------------------
create table if not exists public.roles (
  role public.app_role primary key,
  label_ar text not null,
  description text
);

insert into public.roles (role, label_ar, description) values
  ('customer', 'عميل', 'Storefront customer'),
  ('staff', 'موظف', 'Manages catalog, orders, content'),
  ('admin', 'مدير', 'Full access including settings and team')
on conflict (role) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  email text,
  role public.app_role not null default 'customer' references public.roles (role),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_role_idx on public.profiles (role);

-- Role checks (security definer so they can be used inside RLS policies
-- without recursive policy evaluation).
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- New auth user -> profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only admins may change a role (protects against self-promotion).
-- API traffic connects as `authenticator`; trusted direct database sessions
-- (dashboard SQL editor, migrations) are allowed for bootstrapping the first admin.
create or replace function public.guard_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from old.role
     and not public.is_admin()
     and session_user not in ('postgres', 'supabase_admin') then
    raise exception 'Only administrators can change roles';
  end if;
  return new;
end $$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- Catalog ---------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete restrict,
  slug text not null unique,
  name_ar text not null,
  name_en text,
  description text,
  image_url text,
  icon text,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint categories_not_own_parent check (parent_id is null or parent_id <> id)
);
create index if not exists categories_parent_idx on public.categories (parent_id);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  name_ar text,
  logo_url text,
  description text,
  country text,
  sort_order int not null default 0,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint brands_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  name_ar text not null,
  name_en text,
  model text,
  brand_id uuid references public.brands (id) on delete set null,
  category_id uuid not null references public.categories (id) on delete restrict,
  short_description text,
  description text,
  key_features text[] not null default '{}',
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  warranty_months int check (warranty_months is null or warranty_months >= 0),
  warranty_text text,
  color text,
  tags text[] not null default '{}',
  status public.product_status not null default 'draft',
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_new boolean not null default false,
  sort_order int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint products_compare_gt_price check (compare_at_price is null or compare_at_price > price)
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_brand_idx on public.products (brand_id);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_price_idx on public.products (price);
create index if not exists products_created_idx on public.products (created_at desc);
create index if not exists products_name_ar_trgm on public.products using gin (name_ar extensions.gin_trgm_ops);
create index if not exists products_name_en_trgm on public.products using gin (name_en extensions.gin_trgm_ops);
create index if not exists products_model_trgm on public.products using gin (model extensions.gin_trgm_ops);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  sku text unique,
  color_hex text,
  price_delta numeric(12, 2) not null default 0,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_variants_product_idx on public.product_variants (product_id);

create table if not exists public.product_specifications (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  group_name text not null default 'عام',
  label text not null,
  value text not null,
  is_key boolean not null default false,
  sort_order int not null default 0
);
create index if not exists product_specs_product_idx on public.product_specifications (product_id, sort_order);

-- Filterable attributes (facets) e.g. capacity, screen size, type.
create table if not exists public.product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  key text not null,
  label text not null,
  value text not null,
  numeric_value numeric,
  unique (product_id, key)
);
create index if not exists product_attributes_key_value_idx on public.product_attributes (key, value);

create table if not exists public.inventory (
  product_id uuid primary key references public.products (id) on delete cascade,
  quantity int not null default 0 check (quantity >= 0),
  low_stock_threshold int not null default 3 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.related_products (
  product_id uuid not null references public.products (id) on delete cascade,
  related_id uuid not null references public.products (id) on delete cascade,
  relation text not null default 'related' check (relation in ('related', 'bought_together')),
  primary key (product_id, related_id, relation),
  check (product_id <> related_id)
);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  rating int not null check (rating between 1 and 5),
  title text,
  body text,
  is_approved boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists product_reviews_product_idx on public.product_reviews (product_id) where is_approved;

-- ---------- Customers, addresses, carts, wishlists --------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  full_name text not null,
  phone text not null unique,
  email text,
  governorate text,
  city text,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'المنزل',
  full_name text not null,
  phone text not null,
  governorate text not null,
  city text not null,
  street text not null,
  building text,
  floor text,
  notes text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  updated_at timestamptz not null default now()
);
create table if not exists public.cart_items (
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity int not null check (quantity between 1 and 20),
  added_at timestamptz not null default now(),
  primary key (cart_id, product_id)
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.wishlist_items (
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);

-- ---------- Orders -----------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  status public.order_status not null default 'pending',
  payment_method public.payment_method not null default 'cod',
  payment_status public.payment_status not null default 'unpaid',
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  shipping_address jsonb not null default '{}'::jsonb,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  discount_total numeric(12, 2) not null default 0 check (discount_total >= 0),
  shipping_fee numeric(12, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(12, 2) not null check (total >= 0),
  coupon_code text,
  customer_notes text,
  admin_notes text,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_customer_idx on public.orders (customer_id);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_model text,
  image_url text,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  note text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists order_status_history_order_idx on public.order_status_history (order_id, created_at);

-- ---------- Marketing --------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value numeric(12, 2) not null check (discount_value > 0),
  min_order_total numeric(12, 2) not null default 0,
  max_discount numeric(12, 2),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int,
  used_count int not null default 0,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupons_code_upper check (code = upper(code)),
  constraint coupons_percent_range check (discount_type <> 'percent' or discount_value <= 90)
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  badge text,
  image_url text,
  theme text not null default 'red' check (theme in ('red', 'gold', 'dark', 'navy', 'light')),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  sort_order int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotion_products (
  promotion_id uuid not null references public.promotions (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  primary key (promotion_id, product_id)
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null default 'hero' check (placement in ('hero', 'promo', 'strip')),
  eyebrow text,
  title text not null,
  subtitle text,
  cta_label text,
  cta_href text,
  image_url text,
  theme text not null default 'dark' check (theme in ('red', 'gold', 'dark', 'navy', 'light')),
  sort_order int not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title text not null,
  subtitle text,
  section_type text not null check (section_type in ('product_rail', 'category_grid', 'brand_rail', 'promo_banners', 'bridal', 'festival', 'trust', 'testimonials')),
  config jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.bridal_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tier text not null default 'complete' check (tier in ('essential', 'kitchen', 'large', 'complete', 'premium', 'custom')),
  tagline text,
  description text,
  highlights text[] not null default '{}',
  image_url text,
  package_price numeric(12, 2) check (package_price is null or package_price >= 0),
  is_published boolean not null default true,
  sort_order int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bridal_package_items (
  package_id uuid not null references public.bridal_packages (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  is_optional boolean not null default false,
  sort_order int not null default 0,
  primary key (package_id, product_id)
);

-- ---------- Store settings & content -----------------------------------
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'عاشور',
  store_name_en text not null default 'Ashour',
  legal_name text default 'مؤسسة عاشور',
  tagline text default 'اسمنا ضمان',
  logo_url text,
  email text,
  phone text,
  whatsapp text,
  address text,
  map_url text,
  working_hours text,
  social jsonb not null default '{}'::jsonb,
  currency text not null default 'EGP',
  default_shipping_fee numeric(12, 2) not null default 0,
  free_shipping_threshold numeric(12, 2),
  delivery_note text,
  announcement text,
  footer_about text,
  payment_methods jsonb not null default '{"cod": true, "card_on_delivery": true, "online_card": false, "instapay": false}'::jsonb,
  demo_mode boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.content_pages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  body text not null default '',
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------------------------------------
do $$
declare t text;
begin
  foreach t in array array['categories','brands','products','customers','orders','coupons','promotions','banners','homepage_sections','bridal_packages','store_settings','content_pages']
  loop
    execute format('drop trigger if exists %I_updated_at on public.%I', t, t);
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

drop trigger if exists inventory_updated_at on public.inventory;
create trigger inventory_updated_at before update on public.inventory
  for each row execute function public.set_updated_at();
