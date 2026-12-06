#!/usr/bin/env node
// Idempotent demo-catalog seeder.
//   node --env-file=.env.local scripts/seed.mjs [--orders] [--reset-orders]
// Signs in as an administrator (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD) and
// writes through Row Level Security with the publishable key — no service-role
// key is required. Every seeded row is flagged is_demo = true.
import { createClient } from "@supabase/supabase-js";
import { departments, brands } from "./catalog/taxonomy.mjs";
import { buildProducts } from "./catalog/enrich.mjs";
import { bridalPackages, banners, promotions, coupons, homepageSections, contentPages } from "./catalog/content.mjs";
import { moveImagesToStorage } from "./storage-images.mjs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
if (!url || !key || !email || !password) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD");
  process.exit(1);
}
const args = new Set(process.argv.slice(2));
const sb = createClient(url, key, { auth: { persistSession: false } });

const must = (res, label) => {
  if (res.error) throw new Error(`${label}: ${res.error.message}`);
  return res.data;
};
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

async function main() {
  must(await sb.auth.signInWithPassword({ email, password }), "sign in");
  const isAdmin = must(await sb.rpc("is_admin"), "is_admin");
  if (!isAdmin) throw new Error("Seed user is not an admin");
  console.log("✓ signed in as admin");

  // ---- Categories ------------------------------------------------------------
  const builtForImages = buildProducts();
  const subImage = {};
  for (const p of builtForImages) subImage[p.category_slug] ??= p.images[0].url;
  const deptImage = { "large-appliances": "/catalog/fridge-inox.svg", cooking: "/catalog/cooker-inox.svg", "small-appliances": "/catalog/airfryer-black.svg", "cooling-heating": "/catalog/ac-split-white.svg", "tv-audio": "/catalog/tv-black.svg", "home-care": "/catalog/vacuum-red.svg", "personal-care": "/catalog/hairdryer-navy.svg", houseware: "/catalog/tray-wood.svg" };
  const parentRows = departments.map((d, i) => ({
    slug: d.slug, name_ar: d.name_ar, name_en: d.name_en, icon: d.icon, description: d.description,
    image_url: deptImage[d.slug] ?? null, sort_order: i + 1, is_visible: true, is_featured: true, parent_id: null, is_demo: true,
  }));
  const parents = must(await sb.from("categories").upsert(parentRows, { onConflict: "slug" }).select("id, slug"), "parents");
  const parentId = Object.fromEntries(parents.map((r) => [r.slug, r.id]));
  const childRows = departments.flatMap((d) =>
    d.children.map(([slug, name_ar, name_en, icon, description], i) => ({
      slug, name_ar, name_en, icon, description, image_url: subImage[slug] ?? null, parent_id: parentId[d.slug], sort_order: i + 1, is_visible: true, is_featured: false, is_demo: true,
    })),
  );
  const children = must(await sb.from("categories").upsert(childRows, { onConflict: "slug" }).select("id, slug"), "children");
  const categoryId = Object.fromEntries([...parents, ...children].map((r) => [r.slug, r.id]));
  console.log(`✓ categories: ${parents.length} departments, ${children.length} subcategories`);

  // ---- Brands -------------------------------------------------------------------
  const brandRows = brands.map(([slug, name, name_ar, country, featured], i) => ({
    slug, name, name_ar, country, is_featured: featured, sort_order: i + 1, logo_url: null,
    description: `منتجات ${name_ar} المتوفرة لدى عاشور.`, is_demo: true,
  }));
  const brandData = must(await sb.from("brands").upsert(brandRows, { onConflict: "slug" }).select("id, slug"), "brands");
  const brandId = Object.fromEntries(brandData.map((r) => [r.slug, r.id]));
  console.log(`✓ brands: ${brandData.length}`);

  // ---- Products -------------------------------------------------------------------
  const built = buildProducts();
  const slugs = new Set();
  for (const p of built) {
    if (slugs.has(p.slug)) throw new Error(`Duplicate product slug ${p.slug}`);
    slugs.add(p.slug);
  }
  const productRows = built.map((p) => ({
    slug: p.slug, sku: p.sku, name_ar: p.name_ar, name_en: p.name_en, model: p.model,
    brand_id: p.brand_slug ? brandId[p.brand_slug] : null, category_id: categoryId[p.category_slug],
    short_description: p.short_description, description: p.description, key_features: p.key_features,
    price: p.price, compare_at_price: p.compare_at_price, warranty_months: p.warranty_months, warranty_text: p.warranty_text,
    color: p.color, tags: p.tags, status: p.status, is_featured: p.is_featured, is_best_seller: p.is_best_seller, is_new: p.is_new,
    sort_order: p.sort_order, is_demo: true,
    created_at: new Date(p._now - p.created_offset_days * 86400000).toISOString(),
  }));
  const productData = [];
  for (const part of chunk(productRows, 50)) {
    productData.push(...must(await sb.from("products").upsert(part, { onConflict: "slug" }).select("id, slug, category_id"), "products"));
  }
  const productId = Object.fromEntries(productData.map((r) => [r.slug, r.id]));
  const ids = productData.map((r) => r.id);
  console.log(`✓ products: ${productData.length}`);

  // children: replace for seeded products
  for (const table of ["product_images", "product_specifications", "product_attributes"]) {
    for (const part of chunk(ids, 100)) must(await sb.from(table).delete().in("product_id", part), `clear ${table}`);
  }
  const images = built.flatMap((p) => p.images.map((im) => ({ ...im, product_id: productId[p.slug] })));
  const specs = built.flatMap((p) => p.specs.map((s) => ({ ...s, product_id: productId[p.slug] })));
  const attrs = built.flatMap((p) => p.attributes.map((a) => ({ ...a, product_id: productId[p.slug] })));
  for (const part of chunk(images, 500)) must(await sb.from("product_images").insert(part), "images");
  for (const part of chunk(specs, 500)) must(await sb.from("product_specifications").insert(part), "specs");
  for (const part of chunk(attrs, 500)) must(await sb.from("product_attributes").insert(part), "attributes");
  const inventory = built.map((p) => ({ product_id: productId[p.slug], quantity: p.stock, low_stock_threshold: 3 }));
  for (const part of chunk(inventory, 200)) must(await sb.from("inventory").upsert(part, { onConflict: "product_id" }), "inventory");
  console.log(`✓ images ${images.length}, specs ${specs.length}, attributes ${attrs.length}, inventory ${inventory.length}`);

  // ---- Related products ---------------------------------------------------------------
  for (const part of chunk(ids, 100)) must(await sb.from("related_products").delete().in("product_id", part), "clear related");
  const bySub = {};
  built.forEach((p) => (bySub[p.category_slug] ??= []).push(p));
  const deptOf = {};
  departments.forEach((d) => d.children.forEach(([s]) => (deptOf[s] = d.slug)));
  const complements = {
    refrigerators: ["deep-freezers", "water-dispensers"], "deep-freezers": ["refrigerators"],
    "automatic-washers": ["clothes-dryers", "irons"], "semi-automatic-washers": ["irons", "steam-care"],
    "gas-cookers": ["cooker-hoods", "microwaves"], "built-in-ovens": ["hobs", "cooker-hoods"], hobs: ["built-in-ovens", "cooker-hoods"],
    "smart-tvs": ["soundbars", "streaming-devices"], soundbars: ["smart-tvs"], "split-ac": ["fans"], kettles: ["toasters-sandwich", "coffee-machines"],
    "air-fryers": ["food-processors", "blenders"], blenders: ["hand-blenders", "juicers"], "coffee-machines": ["serving-sets", "kettles"],
    "serving-sets": ["coffee-machines", "cookware"], cookware: ["kitchen-tools", "gas-cookers"], "vacuum-cleaners": ["robot-vacuums", "irons"],
  };
  const related = [];
  for (const p of built) {
    const pid = productId[p.slug];
    const siblings = (bySub[p.category_slug] ?? []).filter((x) => x.slug !== p.slug).slice(0, 6);
    siblings.forEach((s) => related.push({ product_id: pid, related_id: productId[s.slug], relation: "related" }));
    const comp = complements[p.category_slug] ?? [];
    comp.forEach((c) => {
      const pick = (bySub[c] ?? []).find((x) => x.is_best_seller) ?? (bySub[c] ?? [])[0];
      if (pick) related.push({ product_id: pid, related_id: productId[pick.slug], relation: "bought_together" });
    });
  }
  for (const part of chunk(related, 500)) must(await sb.from("related_products").upsert(part, { onConflict: "product_id,related_id,relation" }), "related");
  console.log(`✓ related links: ${related.length}`);

  // ---- Bridal packages -------------------------------------------------------------------
  for (const pkg of bridalPackages) {
    const { items, ...row } = pkg;
    const saved = must(await sb.from("bridal_packages").upsert({ ...row, is_published: true, is_demo: true }, { onConflict: "slug" }).select("id").single(), `package ${pkg.slug}`);
    must(await sb.from("bridal_package_items").delete().eq("package_id", saved.id), "clear package items");
    const rows = items.map(([slug, optional], i) => {
      if (!productId[slug]) throw new Error(`Package ${pkg.slug}: unknown product ${slug}`);
      return { package_id: saved.id, product_id: productId[slug], quantity: 1, is_optional: optional, sort_order: i };
    });
    must(await sb.from("bridal_package_items").insert(rows), "package items");
  }
  console.log(`✓ bridal packages: ${bridalPackages.length}`);

  // ---- Banners (replace demo banners) ---------------------------------------------------------
  must(await sb.from("banners").delete().eq("is_demo", true), "clear banners");
  must(await sb.from("banners").insert(banners.map((b) => ({ ...b, is_active: true, is_demo: true }))), "banners");
  console.log(`✓ banners: ${banners.length}`);

  // ---- Homepage sections ------------------------------------------------------------------------
  must(await sb.from("homepage_sections").upsert(homepageSections.map((s) => ({ ...s, is_visible: true })), { onConflict: "key" }), "sections");
  console.log(`✓ homepage sections: ${homepageSections.length}`);

  // ---- Promotions -------------------------------------------------------------------------------
  for (const promo of promotions) {
    const { products: selector, ...row } = promo;
    const saved = must(await sb.from("promotions").upsert({ ...row, is_active: true, is_demo: true }, { onConflict: "slug" }).select("id").single(), `promotion ${promo.slug}`);
    must(await sb.from("promotion_products").delete().eq("promotion_id", saved.id), "clear promo products");
    let chosen;
    if (selector === "on_sale_large") {
      chosen = built.filter((p) => p.compare_at_price && ["large-appliances", "cooling-heating", "tv-audio", "cooking"].includes(deptOf[p.category_slug])).slice(0, 16);
    } else {
      chosen = built.filter((p) => selector.includes(p.category_slug));
    }
    if (chosen.length) must(await sb.from("promotion_products").insert(chosen.map((p) => ({ promotion_id: saved.id, product_id: productId[p.slug] }))), "promo products");
  }
  console.log(`✓ promotions: ${promotions.length}`);

  // ---- Coupons & content -------------------------------------------------------------------------
  must(await sb.from("coupons").upsert(coupons.map((c) => ({ ...c, is_active: true, is_demo: true })), { onConflict: "code" }), "coupons");
  must(await sb.from("content_pages").upsert(contentPages.map((c) => ({ ...c, is_published: true })), { onConflict: "slug" }), "content");
  console.log(`✓ coupons ${coupons.length}, content pages ${contentPages.length}`);

  // ---- Images: everything the store shows is served from Supabase storage ------------------------
  // Runs before the demo orders so their item snapshots copy the bucket URLs.
  const moved = await moveImagesToStorage(sb, { supabaseUrl: url, apply: true, log: () => {} });
  console.log(`✓ images in Supabase storage: ${moved.uploaded} uploaded, ${moved.rows} row(s) pointed at the bucket`);
  if (moved.missing.length) console.warn(`⚠ ${moved.missing.length} image path(s) not found locally or in the bucket`);

  if (args.has("--orders")) await seedOrders(built, productId);
  console.log("Done.");
}

// ---- Demonstration orders (clearly marked is_demo, fictional customers) -----------------------
async function seedOrders(built, productId) {
  const existing = must(await sb.from("orders").select("id", { count: "exact", head: true }).eq("is_demo", true), "count orders");
  const { count } = await sb.from("orders").select("id", { count: "exact", head: true }).eq("is_demo", true);
  if (count && !args.has("--reset-orders")) {
    console.log(`• ${count} demo orders already exist — skipping (use --reset-orders to add more)`);
    return existing;
  }
  const anon = createClient(url, key, { auth: { persistSession: false } });
  const names = ["أحمد", "منى", "محمود", "سارة", "كريم", "هبة", "يوسف", "نورهان", "عمرو", "ريم", "مصطفى", "دينا", "طارق", "إسراء", "حسن"];
  const govs = [["الجيزة", "الدقي"], ["القاهرة", "مدينة نصر"], ["القليوبية", "بنها"], ["المنوفية", "شبين الكوم"], ["الشرقية", "الزقازيق"], ["الغربية", "طنطا"]];
  const statuses = ["delivered", "delivered", "delivered", "shipped", "processing", "confirmed", "pending", "pending", "cancelled"];
  const inStock = built.filter((p) => p.stock > 4);
  let made = 0;
  for (let i = 0; i < 28; i++) {
    const n = 1 + (i % 3);
    const items = Array.from({ length: n }, (_, k) => inStock[(i * 11 + k * 17) % inStock.length]);
    const uniq = [...new Map(items.map((p) => [p.slug, p])).values()];
    const [gov, city] = govs[i % govs.length];
    const payload = {
      customer: { full_name: `عميل تجريبي — ${names[i % names.length]}`, phone: `0100000${String(1000 + i).slice(-4)}`, email: null },
      address: { governorate: gov, city, street: "عنوان تجريبي للعرض", building: String(10 + i), notes: "طلب تجريبي (بيانات عرض)" },
      payment_method: i % 4 === 0 ? "card_on_delivery" : "cod",
      coupon_code: i % 7 === 0 ? "ASHOUR5" : null,
      items: uniq.map((p) => ({ product_id: productId[p.slug], quantity: 1 })),
    };
    const res = await anon.rpc("place_order", { p_payload: payload });
    if (res.error) { console.warn("order failed:", res.error.message); continue; }
    const daysAgo = Math.floor((i * 29) / 28);
    const createdAt = new Date(Date.now() - daysAgo * 86400000 - (i % 9) * 3600000).toISOString();
    const status = statuses[i % statuses.length];
    must(await sb.from("orders").update({ created_at: createdAt }).eq("id", res.data.order_id), "backdate");
    if (status !== "pending") must(await sb.rpc("update_order_status", { p_order_id: res.data.order_id, p_status: status, p_note: "تحديث تجريبي" }), "status");
    made++;
  }
  console.log(`✓ demo orders: ${made}`);
}

main().catch((e) => {
  console.error("✗", e.message);
  process.exit(1);
});
