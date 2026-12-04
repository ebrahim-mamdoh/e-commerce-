-- =====================================================================
-- Ashour e-commerce — Row Level Security
-- Principle: anonymous visitors can READ the published catalog and public
-- content only. All writes to catalog/content require staff role, settings
-- and team management require admin. Orders are created exclusively via
-- the place_order() function (security definer) so prices are computed
-- server-side from the database, never trusted from the browser.
-- =====================================================================

-- Enable RLS on every public table
do $$
declare t text;
begin
  foreach t in array array[
    'roles','profiles','categories','brands','products','product_images','product_variants',
    'product_specifications','product_attributes','inventory','related_products','product_reviews',
    'customers','addresses','carts','cart_items','wishlists','wishlist_items','orders','order_items',
    'order_status_history','coupons','promotions','promotion_products','banners','homepage_sections',
    'bridal_packages','bridal_package_items','store_settings','content_pages']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Table privileges (RLS still applies on top of these)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.orders, public.order_items from authenticated;
grant update on public.orders to authenticated;   -- staff status updates (RLS-limited)
grant usage on sequence public.order_number_seq to authenticated;

-- Helper macro: drop + create policy
-- ---------- roles ----------
drop policy if exists roles_read on public.roles;
create policy roles_read on public.roles for select using (true);

-- ---------- profiles ----------
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_staff());
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- ---------- Public catalog read + staff write ----------
-- categories
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select
  using (is_visible or public.is_staff());
drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- brands
drop policy if exists brands_read on public.brands;
create policy brands_read on public.brands for select using (true);
drop policy if exists brands_write on public.brands;
create policy brands_write on public.brands for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- products
drop policy if exists products_read on public.products;
create policy products_read on public.products for select
  using (status = 'published' or public.is_staff());
drop policy if exists products_write on public.products;
create policy products_write on public.products for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- product child tables: readable when the parent product is readable
do $$
declare t text;
begin
  foreach t in array array['product_images','product_variants','product_specifications','product_attributes','inventory']
  loop
    execute format('drop policy if exists %I_read on public.%I', t, t);
    execute format($p$create policy %I_read on public.%I for select using (
      exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_staff()))
    )$p$, t, t);
    execute format('drop policy if exists %I_write on public.%I', t, t);
    execute format('create policy %I_write on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t, t);
  end loop;
end $$;

drop policy if exists related_products_read on public.related_products;
create policy related_products_read on public.related_products for select using (true);
drop policy if exists related_products_write on public.related_products;
create policy related_products_write on public.related_products for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- reviews: approved are public; signed-in users may submit (pending approval)
drop policy if exists reviews_read on public.product_reviews;
create policy reviews_read on public.product_reviews for select
  using (is_approved or user_id = (select auth.uid()) or public.is_staff());
drop policy if exists reviews_insert on public.product_reviews;
create policy reviews_insert on public.product_reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and is_approved = false and is_demo = false);
drop policy if exists reviews_staff on public.product_reviews;
create policy reviews_staff on public.product_reviews for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------- Customers & personal data ----------
drop policy if exists customers_staff on public.customers;
create policy customers_staff on public.customers for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists customers_self_read on public.customers;
create policy customers_self_read on public.customers for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists addresses_own on public.addresses;
create policy addresses_own on public.addresses for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists addresses_staff_read on public.addresses;
create policy addresses_staff_read on public.addresses for select to authenticated
  using (public.is_staff());

drop policy if exists carts_own on public.carts;
create policy carts_own on public.carts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists cart_items_own on public.cart_items;
create policy cart_items_own on public.cart_items for all to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid())));

drop policy if exists wishlists_own on public.wishlists;
create policy wishlists_own on public.wishlists for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists wishlist_items_own on public.wishlist_items;
create policy wishlist_items_own on public.wishlist_items for all to authenticated
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = (select auth.uid())))
  with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = (select auth.uid())));

-- ---------- Orders ----------
drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());
drop policy if exists orders_staff_update on public.orders;
create policy orders_staff_update on public.orders for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists order_items_read on public.order_items;
create policy order_items_read on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_staff())));

drop policy if exists order_history_read on public.order_status_history;
create policy order_history_read on public.order_status_history for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_staff())));
drop policy if exists order_history_staff_insert on public.order_status_history;
create policy order_history_staff_insert on public.order_status_history for insert to authenticated
  with check (public.is_staff());

-- ---------- Marketing & content ----------
drop policy if exists coupons_staff on public.coupons;
create policy coupons_staff on public.coupons for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists promotions_read on public.promotions;
create policy promotions_read on public.promotions for select using (is_active or public.is_staff());
drop policy if exists promotions_write on public.promotions;
create policy promotions_write on public.promotions for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists promotion_products_read on public.promotion_products;
create policy promotion_products_read on public.promotion_products for select using (true);
drop policy if exists promotion_products_write on public.promotion_products;
create policy promotion_products_write on public.promotion_products for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists banners_read on public.banners;
create policy banners_read on public.banners for select using (is_active or public.is_staff());
drop policy if exists banners_write on public.banners;
create policy banners_write on public.banners for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists homepage_sections_read on public.homepage_sections;
create policy homepage_sections_read on public.homepage_sections for select using (true);
drop policy if exists homepage_sections_write on public.homepage_sections;
create policy homepage_sections_write on public.homepage_sections for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists bridal_packages_read on public.bridal_packages;
create policy bridal_packages_read on public.bridal_packages for select using (is_published or public.is_staff());
drop policy if exists bridal_packages_write on public.bridal_packages;
create policy bridal_packages_write on public.bridal_packages for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists bridal_items_read on public.bridal_package_items;
create policy bridal_items_read on public.bridal_package_items for select using (true);
drop policy if exists bridal_items_write on public.bridal_package_items;
create policy bridal_items_write on public.bridal_package_items for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists store_settings_read on public.store_settings;
create policy store_settings_read on public.store_settings for select using (true);
drop policy if exists store_settings_write on public.store_settings;
create policy store_settings_write on public.store_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists content_pages_read on public.content_pages;
create policy content_pages_read on public.content_pages for select using (is_published or public.is_staff());
drop policy if exists content_pages_write on public.content_pages;
create policy content_pages_write on public.content_pages for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------- Storage: public media bucket, staff-only writes ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do nothing;

-- Public bucket: files are served by public URL without a select policy.
-- Listing objects is restricted to staff.
drop policy if exists media_public_read on storage.objects;
drop policy if exists media_staff_read on storage.objects;
create policy media_staff_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_staff());
drop policy if exists media_staff_insert on storage.objects;
create policy media_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());
drop policy if exists media_staff_update on storage.objects;
create policy media_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_staff());
drop policy if exists media_staff_delete on storage.objects;
create policy media_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());
