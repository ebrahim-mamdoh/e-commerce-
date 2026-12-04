import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  Banner,
  Brand,
  BridalPackage,
  BridalPackageWithItems,
  Category,
  CategoryNode,
  HomepageSection,
  ProductAttribute,
  ProductCard,
  ProductDetail,
  Promotion,
  StoreSettings,
} from "@/lib/types";

/** Every cached catalogue read carries this tag; admin mutations expire it. */
export const CATALOG_TAG = "catalog";
const REVALIDATE_SECONDS = 300;

function cached<A extends unknown[], R>(key: string, fn: (...args: A) => Promise<R>) {
  return unstable_cache(fn, [key], { tags: [CATALOG_TAG], revalidate: REVALIDATE_SECONDS });
}

export const PRODUCT_CARD_SELECT = `
  id, slug, sku, name_ar, name_en, model, price, compare_at_price,
  is_new, is_best_seller, is_featured, rating_avg, rating_count, created_at, sort_order, tags,
  category_id, brand_id,
  brand:brands(id, slug, name, name_ar),
  category:categories(id, slug, name_ar, parent_id),
  images:product_images(url, alt, sort_order),
  inventory(quantity, low_stock_threshold)
`;

export type PoolProduct = ProductCard & {
  sort_order: number;
  tags: string[];
  category_id: string;
  brand_id: string | null;
  category: (ProductCard["category"] & { parent_id: string | null }) | null;
  attributes: ProductAttribute[];
};

type Row = Record<string, unknown>;

function normalizeCard<T extends Row>(row: T) {
  const images = (Array.isArray(row.images) ? row.images : []) as ProductCard["images"];
  images.sort((a, b) => a.sort_order - b.sort_order);
  return {
    ...row,
    price: Number(row.price),
    compare_at_price: row.compare_at_price == null ? null : Number(row.compare_at_price),
    rating_avg: Number(row.rating_avg ?? 0),
    rating_count: Number(row.rating_count ?? 0),
    images,
    inventory: (Array.isArray(row.inventory) ? row.inventory[0] : row.inventory) ?? null,
  } as unknown as T & ProductCard;
}

// ---------------------------------------------------------------------------
// Store settings
// ---------------------------------------------------------------------------
export const getSettings = cached("settings", async (): Promise<StoreSettings> => {
  const { data, error } = await createPublicClient().from("store_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return {
    ...data,
    default_shipping_fee: Number(data.default_shipping_fee),
    free_shipping_threshold: data.free_shipping_threshold == null ? null : Number(data.free_shipping_threshold),
  } as StoreSettings;
});

// ---------------------------------------------------------------------------
// Categories & brands
// ---------------------------------------------------------------------------
export const getCategories = cached("categories", async (): Promise<Category[]> => {
  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, parent_id, slug, name_ar, name_en, description, image_url, icon, sort_order, is_visible, is_featured")
    .eq("is_visible", true)
    .order("sort_order");
  if (error) throw error;
  return data as Category[];
});

export async function getCategoryTree(): Promise<CategoryNode[]> {
  const all = await getCategories();
  return all
    .filter((c) => !c.parent_id)
    .map((d) => ({ ...d, children: all.filter((c) => c.parent_id === d.id) }));
}

export const getBrands = cached("brands", async (): Promise<Brand[]> => {
  const { data, error } = await createPublicClient()
    .from("brands")
    .select("id, slug, name, name_ar, logo_url, description, country, sort_order, is_featured")
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return data as Brand[];
});

// ---------------------------------------------------------------------------
// Product pool — all published products with facet attributes. The catalogue
// is a few hundred SKUs, so listings filter this cached pool in memory.
// ---------------------------------------------------------------------------
export const getProductPool = cached("product-pool", async (): Promise<PoolProduct[]> => {
  const client = createPublicClient();
  const out: PoolProduct[] = [];
  const pageSize = 500;
  for (let from = 0; from < 10_000; from += pageSize) {
    const { data, error } = await client
      .from("products")
      .select(`${PRODUCT_CARD_SELECT}, attributes:product_attributes(key, label, value, numeric_value)`)
      .eq("status", "published")
      .order("sort_order")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    out.push(...(data as Row[]).map((r) => normalizeCard(r) as unknown as PoolProduct));
    if (data.length < pageSize) break;
  }
  return out;
});

export async function getProductsByIds(ids: string[]) {
  const pool = await getProductPool();
  const byId = new Map(pool.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is PoolProduct => Boolean(p));
}

export const searchProductIds = async (q: string, limit = 60): Promise<string[]> => {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return [];
  return unstable_cache(
    async () => {
      const { data, error } = await createPublicClient().rpc("search_products", { q: term, max_results: limit });
      if (error) throw error;
      return ((data ?? []) as { id: string }[]).map((r) => r.id);
    },
    ["search", term, String(limit)],
    { tags: [CATALOG_TAG], revalidate: REVALIDATE_SECONDS },
  )();
};

// ---------------------------------------------------------------------------
// Product detail
// ---------------------------------------------------------------------------
export type ProductPageData = {
  product: ProductDetail;
  related: PoolProduct[];
  boughtTogether: PoolProduct[];
  similar: PoolProduct[];
};

export const getProductBySlug = async (slug: string): Promise<ProductPageData | null> =>
  unstable_cache(
    async () => {
      const client = createPublicClient();
      const { data, error } = await client
        .from("products")
        .select(
          `${PRODUCT_CARD_SELECT}, short_description, description, key_features, warranty_months, warranty_text, color, status,
           specs:product_specifications(id, group_name, label, value, is_key, sort_order),
           attributes:product_attributes(key, label, value, numeric_value),
           links:related_products!related_products_product_id_fkey(related_id, relation)`,
        )
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const row = normalizeCard(data as Row) as unknown as ProductDetail & {
        links: { related_id: string; relation: string }[];
      };
      row.specs.sort((a, b) => a.sort_order - b.sort_order);
      const pool = await getProductPool();
      const byId = new Map(pool.map((p) => [p.id, p]));
      const pick = (rel: string) =>
        row.links
          .filter((l) => l.relation === rel)
          .map((l) => byId.get(l.related_id))
          .filter((p): p is PoolProduct => Boolean(p));
      const related = pick("related");
      const boughtTogether = pick("bought_together").slice(0, 4);
      const self = byId.get(row.id);
      const similar = pool
        .filter((p) => p.id !== row.id && p.category?.parent_id === self?.category?.parent_id && p.category_id !== row.category_id)
        .slice(0, 12);
      const { links: _links, ...product } = row;
      void _links;
      return { product, related, boughtTogether, similar };
    },
    ["product", slug],
    { tags: [CATALOG_TAG], revalidate: REVALIDATE_SECONDS },
  )();

// ---------------------------------------------------------------------------
// Homepage, banners, promotions, bridal, content
// ---------------------------------------------------------------------------
function activeNow<T extends { starts_at?: string | null; ends_at?: string | null }>(row: T) {
  const now = Date.now();
  return (!row.starts_at || Date.parse(row.starts_at) <= now) && (!row.ends_at || Date.parse(row.ends_at) >= now);
}

export const getHomepage = cached("homepage", async () => {
  const client = createPublicClient();
  const [sections, banners] = await Promise.all([
    client.from("homepage_sections").select("*").eq("is_visible", true).order("sort_order"),
    client.from("banners").select("*").eq("is_active", true).order("sort_order"),
  ]);
  if (sections.error) throw sections.error;
  if (banners.error) throw banners.error;
  return {
    sections: sections.data as HomepageSection[],
    banners: (banners.data as (Banner & { starts_at: string | null; ends_at: string | null })[]).filter(activeNow),
  };
});

export const getPromotions = cached("promotions", async () => {
  const { data, error } = await createPublicClient()
    .from("promotions")
    .select("*, items:promotion_products(product_id)")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data as (Promotion & { items: { product_id: string }[] })[])
    .filter(activeNow)
    .map(({ items, ...p }) => ({ ...p, productIds: items.map((i) => i.product_id) }));
});

export async function getPromotion(slug: string) {
  return (await getPromotions()).find((p) => p.slug === slug) ?? null;
}

export const getBridalPackages = cached("bridal", async (): Promise<BridalPackageWithItems[]> => {
  const { data, error } = await createPublicClient()
    .from("bridal_packages")
    .select("*, items:bridal_package_items(product_id, quantity, is_optional, sort_order)")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw error;
  const pool = await getProductPool();
  const byId = new Map(pool.map((p) => [p.id, p]));
  return (data as (BridalPackage & { items: { product_id: string; quantity: number; is_optional: boolean; sort_order: number }[] })[]).map(
    (pkg) => ({
      ...pkg,
      package_price: pkg.package_price == null ? null : Number(pkg.package_price),
      items: pkg.items
        .sort((a, b) => a.sort_order - b.sort_order)
        .flatMap((i) => {
          const product = byId.get(i.product_id);
          return product ? [{ quantity: i.quantity, is_optional: i.is_optional, sort_order: i.sort_order, product }] : [];
        }),
    }),
  );
});

export const getContentPage = async (slug: string) =>
  unstable_cache(
    async () => {
      const { data, error } = await createPublicClient()
        .from("content_pages")
        .select("slug, title, body, updated_at")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (error) throw error;
      return data as { slug: string; title: string; body: string; updated_at: string } | null;
    },
    ["content", slug],
    { tags: [CATALOG_TAG], revalidate: REVALIDATE_SECONDS },
  )();

export const getContentPages = cached("content-pages", async () => {
  const { data, error } = await createPublicClient()
    .from("content_pages")
    .select("slug, title, updated_at")
    .eq("is_published", true);
  if (error) throw error;
  return data as { slug: string; title: string; updated_at: string }[];
});
