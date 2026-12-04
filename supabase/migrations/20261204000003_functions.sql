-- =====================================================================
-- Ashour e-commerce — business functions
-- =====================================================================

-- ---------- Ratings cache on products ----------------------------------
alter table public.products add column if not exists rating_avg numeric(3, 2) not null default 0;
alter table public.products add column if not exists rating_count int not null default 0;

create or replace function public.refresh_product_rating()
returns trigger language plpgsql security definer set search_path = '' as $$
declare pid uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products p set
    rating_avg = coalesce((select round(avg(r.rating)::numeric, 2) from public.product_reviews r where r.product_id = pid and r.is_approved), 0),
    rating_count = (select count(*) from public.product_reviews r where r.product_id = pid and r.is_approved)
  where p.id = pid;
  return null;
end $$;

drop trigger if exists product_reviews_rating on public.product_reviews;
create trigger product_reviews_rating
  after insert or update or delete on public.product_reviews
  for each row execute function public.refresh_product_rating();

-- ---------- Arabic-aware search -----------------------------------------
create or replace function public.normalize_ar(input text)
returns text language sql immutable parallel safe set search_path = '' as $$
  select lower(
    translate(
      regexp_replace(coalesce(input, ''), '[ًٌٍَُِّْـ]', '', 'g'),
      'أإآٱةى',
      'ااااهي'
    )
  );
$$;

create or replace function public.search_products(q text, max_results int default 40)
returns setof public.products
language sql stable security invoker set search_path = '' as $$
  with term as (select public.normalize_ar(trim(q)) as t)
  select p.*
  from public.products p
  left join public.brands b on b.id = p.brand_id
  left join public.categories c on c.id = p.category_id
  left join public.categories pc on pc.id = c.parent_id
  , term
  where length(term.t) > 0 and (
       public.normalize_ar(p.name_ar) like '%' || term.t || '%'
    or lower(coalesce(p.name_en, '')) like '%' || term.t || '%'
    or lower(coalesce(p.model, '')) like '%' || term.t || '%'
    or lower(coalesce(b.name, '')) like '%' || term.t || '%'
    or public.normalize_ar(b.name_ar) like '%' || term.t || '%'
    or public.normalize_ar(c.name_ar) like '%' || term.t || '%'
    or public.normalize_ar(pc.name_ar) like '%' || term.t || '%'
    or exists (select 1 from unnest(p.tags) tg where public.normalize_ar(tg) like '%' || term.t || '%')
  )
  order by
    (public.normalize_ar(p.name_ar) like term.t || '%') desc,
    (lower(coalesce(b.name, '')) = term.t or public.normalize_ar(b.name_ar) = term.t) desc,
    p.is_best_seller desc,
    p.sort_order,
    p.created_at desc
  limit greatest(1, least(max_results, 100));
$$;

-- ---------- Coupons --------------------------------------------------------
-- Returns the discount a coupon would give on a subtotal, without exposing
-- the coupons table to the public.
create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.coupons;
declare d numeric := 0;
begin
  select * into c from public.coupons where code = upper(trim(p_code));
  if not found or not c.is_active then
    return jsonb_build_object('valid', false, 'message', 'كود الخصم غير صحيح');
  end if;
  if (c.starts_at is not null and now() < c.starts_at) or (c.ends_at is not null and now() > c.ends_at) then
    return jsonb_build_object('valid', false, 'message', 'كود الخصم غير متاح حاليًا');
  end if;
  if c.usage_limit is not null and c.used_count >= c.usage_limit then
    return jsonb_build_object('valid', false, 'message', 'تم استخدام كود الخصم بالكامل');
  end if;
  if p_subtotal < c.min_order_total then
    return jsonb_build_object('valid', false, 'message', 'الحد الأدنى للطلب لاستخدام الكود ' || c.min_order_total::int || ' ج.م');
  end if;
  if c.discount_type = 'percent' then
    d := round(p_subtotal * c.discount_value / 100, 2);
  else
    d := c.discount_value;
  end if;
  if c.max_discount is not null then d := least(d, c.max_discount); end if;
  d := least(d, p_subtotal);
  return jsonb_build_object('valid', true, 'code', c.code, 'discount', d, 'description', c.description);
end $$;

-- ---------- Order placement -------------------------------------------------
-- p_payload shape:
-- {
--   "customer": {"full_name","phone","email"},
--   "address": {"governorate","city","street","building","floor","notes"},
--   "payment_method": "cod" | "card_on_delivery" | ...,
--   "coupon_code": "OPTIONAL",
--   "notes": "optional",
--   "items": [{"product_id": uuid, "quantity": int}]
-- }
create or replace function public.place_order(p_payload jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.store_settings;
  v_user uuid := (select auth.uid());
  v_name text := trim(coalesce(p_payload #>> '{customer,full_name}', ''));
  v_phone text := regexp_replace(coalesce(p_payload #>> '{customer,phone}', ''), '[^0-9+]', '', 'g');
  v_email text := nullif(trim(coalesce(p_payload #>> '{customer,email}', '')), '');
  v_method text := coalesce(p_payload ->> 'payment_method', 'cod');
  v_coupon text := nullif(upper(trim(coalesce(p_payload ->> 'coupon_code', ''))), '');
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_shipping numeric := 0;
  v_total numeric;
  v_order_id uuid;
  v_order_number text;
  v_customer_id uuid;
  v_coupon_result jsonb;
  item jsonb;
  prod record;
  v_qty int;
  v_count int := 0;
begin
  select * into s from public.store_settings where id = 1;

  if length(v_name) < 3 then raise exception 'INVALID_NAME'; end if;
  if v_phone !~ '^(\+?20)?0?1[0125][0-9]{8}$' then raise exception 'INVALID_PHONE'; end if;
  if coalesce(p_payload #>> '{address,governorate}', '') = '' or coalesce(p_payload #>> '{address,street}', '') = '' then
    raise exception 'INVALID_ADDRESS';
  end if;
  if not coalesce((s.payment_methods ->> v_method)::boolean, false) then
    raise exception 'PAYMENT_METHOD_UNAVAILABLE';
  end if;
  if jsonb_typeof(p_payload -> 'items') <> 'array' or jsonb_array_length(p_payload -> 'items') = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_array_length(p_payload -> 'items') > 50 then raise exception 'TOO_MANY_ITEMS'; end if;

  -- Validate items and compute subtotal from DB prices
  for item in select * from jsonb_array_elements(p_payload -> 'items') loop
    v_qty := greatest(1, least(20, coalesce((item ->> 'quantity')::int, 1)));
    select p.id, p.price, p.status, coalesce(i.quantity, 0) as stock
      into prod
      from public.products p left join public.inventory i on i.product_id = p.id
      where p.id = (item ->> 'product_id')::uuid;
    if not found or prod.status <> 'published' then raise exception 'PRODUCT_UNAVAILABLE'; end if;
    if prod.stock < v_qty then raise exception 'OUT_OF_STOCK'; end if;
    v_subtotal := v_subtotal + prod.price * v_qty;
  end loop;

  if v_coupon is not null then
    v_coupon_result := public.validate_coupon(v_coupon, v_subtotal);
    if (v_coupon_result ->> 'valid')::boolean then
      v_discount := (v_coupon_result ->> 'discount')::numeric;
    else
      v_coupon := null;
    end if;
  end if;

  v_shipping := case
    when s.free_shipping_threshold is not null and (v_subtotal - v_discount) >= s.free_shipping_threshold then 0
    else s.default_shipping_fee end;
  v_total := v_subtotal - v_discount + v_shipping;

  -- Upsert customer record by phone
  insert into public.customers (user_id, full_name, phone, email, governorate, city, is_demo)
  values (v_user, v_name, v_phone, v_email, p_payload #>> '{address,governorate}', p_payload #>> '{address,city}', s.demo_mode)
  on conflict (phone) do update set
    full_name = excluded.full_name,
    email = coalesce(excluded.email, public.customers.email),
    governorate = excluded.governorate,
    city = excluded.city,
    user_id = coalesce(public.customers.user_id, excluded.user_id)
  returning id into v_customer_id;

  v_order_number := 'ASH-' || to_char(now() at time zone 'Africa/Cairo', 'YYMMDD') || '-' || nextval('public.order_number_seq');

  insert into public.orders (
    order_number, user_id, customer_id, status, payment_method, payment_status,
    customer_name, customer_phone, customer_email, shipping_address,
    subtotal, discount_total, shipping_fee, total, coupon_code, customer_notes, is_demo
  ) values (
    v_order_number, v_user, v_customer_id, 'pending', v_method::public.payment_method, 'unpaid',
    v_name, v_phone, v_email, coalesce(p_payload -> 'address', '{}'::jsonb),
    v_subtotal, v_discount, v_shipping, v_total, v_coupon, nullif(trim(coalesce(p_payload ->> 'notes', '')), ''), s.demo_mode
  ) returning id into v_order_id;

  for item in select * from jsonb_array_elements(p_payload -> 'items') loop
    v_qty := greatest(1, least(20, coalesce((item ->> 'quantity')::int, 1)));
    insert into public.order_items (order_id, product_id, product_name, product_model, image_url, unit_price, quantity, line_total)
    select v_order_id, p.id, p.name_ar, p.model,
           (select pi.url from public.product_images pi where pi.product_id = p.id order by pi.sort_order limit 1),
           p.price, v_qty, p.price * v_qty
    from public.products p where p.id = (item ->> 'product_id')::uuid;
    update public.inventory set quantity = quantity - v_qty where product_id = (item ->> 'product_id')::uuid;
    v_count := v_count + v_qty;
  end loop;

  if v_coupon is not null then
    update public.coupons set used_count = used_count + 1 where code = v_coupon;
  end if;

  insert into public.order_status_history (order_id, status, note, created_by)
  values (v_order_id, 'pending', 'تم استلام الطلب من الموقع', v_user);

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'shipping', v_shipping,
    'total', v_total,
    'items', v_count,
    'is_demo', s.demo_mode
  );
end $$;

revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;
grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
grant execute on function public.search_products(text, int) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Staff: update order status with history ------------------------
create or replace function public.update_order_status(p_order_id uuid, p_status public.order_status, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  update public.orders set status = p_status,
    payment_status = case when p_status = 'delivered' and payment_method in ('cod', 'card_on_delivery') then 'paid'::public.payment_status else payment_status end
  where id = p_order_id;
  insert into public.order_status_history (order_id, status, note, created_by)
  values (p_order_id, p_status, nullif(trim(coalesce(p_note, '')), ''), (select auth.uid()));
end $$;
revoke all on function public.update_order_status(uuid, public.order_status, text) from public;
grant execute on function public.update_order_status(uuid, public.order_status, text) to authenticated;

-- ---------- Admin: dashboard metrics -----------------------------------------
create or replace function public.admin_dashboard_metrics()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  select jsonb_build_object(
    'revenue_total', coalesce((select sum(total) from public.orders where status not in ('cancelled', 'returned')), 0),
    'revenue_30d', coalesce((select sum(total) from public.orders where status not in ('cancelled', 'returned') and created_at > now() - interval '30 days'), 0),
    'orders_total', (select count(*) from public.orders),
    'orders_pending', (select count(*) from public.orders where status in ('pending', 'confirmed', 'processing')),
    'products_total', (select count(*) from public.products),
    'products_published', (select count(*) from public.products where status = 'published'),
    'customers_total', (select count(*) from public.customers),
    'low_stock', (select count(*) from public.inventory where quantity <= low_stock_threshold),
    'demo_orders', (select count(*) from public.orders where is_demo),
    'sales_by_day', coalesce((
      select jsonb_agg(jsonb_build_object('day', d::date, 'total', coalesce(t.total, 0), 'orders', coalesce(t.cnt, 0)) order by d)
      from generate_series((now() - interval '29 days')::date, now()::date, interval '1 day') d
      left join (
        select (created_at at time zone 'Africa/Cairo')::date as day, sum(total) as total, count(*) as cnt
        from public.orders where status not in ('cancelled', 'returned')
        group by 1
      ) t on t.day = d::date
    ), '[]'::jsonb),
    'top_products', coalesce((
      select jsonb_agg(x) from (
        select oi.product_name as name, sum(oi.quantity) as qty, sum(oi.line_total) as revenue
        from public.order_items oi join public.orders o on o.id = oi.order_id
        where o.status not in ('cancelled', 'returned')
        group by oi.product_name order by sum(oi.line_total) desc limit 6
      ) x
    ), '[]'::jsonb),
    'status_breakdown', coalesce((
      select jsonb_object_agg(status, cnt) from (select status, count(*) cnt from public.orders group by status) y
    ), '{}'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_dashboard_metrics() from public;
grant execute on function public.admin_dashboard_metrics() to authenticated;

-- ---------- Seed defaults ------------------------------------------------------
insert into public.store_settings (id, email, social, default_shipping_fee, free_shipping_threshold, delivery_note, announcement, footer_about)
values (
  1,
  'ismaelashour1@gmail.com',
  '{"facebook": "https://www.facebook.com/isma3elashour", "instagram": "https://www.instagram.com/ismael.ashour"}'::jsonb,
  0,
  null,
  'يتم تأكيد موعد التوصيل والتركيب هاتفيًا بعد تأكيد الطلب.',
  'مهرجان عاشور السنوي للخصومات يبدأ أول يناير — جهّز قائمتك من دلوقتي',
  'عاشور — أكثر من 50 سنة في تجارة الأجهزة الكهربائية والأدوات المنزلية. اسمنا ضمان.'
)
on conflict (id) do nothing;
