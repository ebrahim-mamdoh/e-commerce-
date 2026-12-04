import { discountPercent } from "@/lib/utils";

/** Minimal product shape the listing engine needs (keeps it unit-testable). */
export type ListingItem = {
  id: string;
  price: number;
  compare_at_price: number | null;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  created_at: string;
  sort_order: number;
  brand: { slug: string; name: string; name_ar: string | null } | null;
  inventory: { quantity: number } | null;
  attributes: { key: string; label: string; value: string; numeric_value: number | null }[];
};

export const SORTS = {
  featured: "الأكثر ملاءمة",
  "best-selling": "الأكثر مبيعًا",
  newest: "الأحدث",
  "price-asc": "السعر: من الأقل للأعلى",
  "price-desc": "السعر: من الأعلى للأقل",
  discount: "أعلى خصم",
} as const;
export type SortKey = keyof typeof SORTS;

export type Filters = {
  brands: string[];
  min: number | null;
  max: number | null;
  inStock: boolean;
  onSale: boolean;
  attrs: Record<string, string[]>;
  sort: SortKey;
  page: number;
};

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const list = (v: string | string[] | undefined) =>
  (first(v) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const num = (v: string | string[] | undefined) => {
  const n = Number(first(v));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Attribute facets use `f_<key>=v1|v2` so values may contain commas. */
export function parseFilters(sp: SearchParamsRecord): Filters {
  const attrs: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (k.startsWith("f_") && first(v)) attrs[k.slice(2)] = first(v)!.split("|").filter(Boolean);
  }
  const sort = first(sp.sort) as SortKey | undefined;
  const page = Math.max(1, Math.floor(Number(first(sp.page)) || 1));
  return {
    brands: list(sp.brand),
    min: num(sp.min),
    max: num(sp.max),
    inStock: first(sp.stock) === "1",
    onSale: first(sp.sale) === "1",
    attrs,
    sort: sort && sort in SORTS ? sort : "featured",
    page,
  };
}

type Exclude = "brand" | `attr:${string}` | null;

function matches(p: ListingItem, f: Filters, skip: Exclude) {
  if (skip !== "brand" && f.brands.length && !(p.brand && f.brands.includes(p.brand.slug))) return false;
  if (f.min != null && p.price < f.min) return false;
  if (f.max != null && p.price > f.max) return false;
  if (f.inStock && !((p.inventory?.quantity ?? 0) > 0)) return false;
  if (f.onSale && !discountPercent(p.price, p.compare_at_price)) return false;
  for (const [key, values] of Object.entries(f.attrs)) {
    if (skip === `attr:${key}` || !values.length) continue;
    const a = p.attributes.find((x) => x.key === key);
    if (!a || !values.includes(a.value)) return false;
  }
  return true;
}

function sortItems<T extends ListingItem>(items: T[], sort: SortKey) {
  const s = [...items];
  const stockRank = (p: ListingItem) => ((p.inventory?.quantity ?? 0) > 0 ? 0 : 1);
  switch (sort) {
    case "price-asc":
      return s.sort((a, b) => a.price - b.price);
    case "price-desc":
      return s.sort((a, b) => b.price - a.price);
    case "newest":
      return s.sort((a, b) => Number(b.is_new) - Number(a.is_new) || Date.parse(b.created_at) - Date.parse(a.created_at));
    case "discount":
      return s.sort((a, b) => discountPercent(b.price, b.compare_at_price) - discountPercent(a.price, a.compare_at_price));
    case "best-selling":
      return s.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller) || a.sort_order - b.sort_order);
    default:
      return s.sort(
        (a, b) =>
          stockRank(a) - stockRank(b) ||
          Number(b.is_featured) - Number(a.is_featured) ||
          Number(b.is_best_seller) - Number(a.is_best_seller) ||
          a.sort_order - b.sort_order,
      );
  }
}

export type Facets = {
  brands: { slug: string; name: string; count: number }[];
  price: { min: number; max: number };
  attributes: { key: string; label: string; values: { value: string; count: number }[] }[];
  inStockCount: number;
  onSaleCount: number;
};

const NUMERIC_FIRST = (a: string, b: string) => {
  const na = parseFloat(a);
  const nb = parseFloat(b);
  return Number.isFinite(na) && Number.isFinite(nb) ? na - nb : a.localeCompare(b, "ar");
};

export function applyListing<T extends ListingItem>(
  pool: T[],
  filters: Filters,
  { perPage = 24, maxFacets = 6, keepOrder = false }: { perPage?: number; maxFacets?: number; keepOrder?: boolean } = {},
) {
  const filtered = pool.filter((p) => matches(p, filters, null));
  const sorted = keepOrder && filters.sort === "featured" ? filtered : sortItems(filtered, filters.sort);
  const pages = Math.max(1, Math.ceil(sorted.length / perPage));
  const page = Math.min(filters.page, pages);
  const items = sorted.slice((page - 1) * perPage, page * perPage);

  // Brand facet (disjunctive: ignores the brand filter itself)
  const brandMap = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of pool) {
    if (!p.brand || !matches(p, filters, "brand")) continue;
    const e = brandMap.get(p.brand.slug) ?? { slug: p.brand.slug, name: p.brand.name_ar ?? p.brand.name, count: 0 };
    e.count++;
    brandMap.set(p.brand.slug, e);
  }
  // Keep selected brands visible even when the current filters zero them out
  for (const slug of filters.brands) {
    if (!brandMap.has(slug)) {
      const b = pool.find((p) => p.brand?.slug === slug)?.brand;
      if (b) brandMap.set(slug, { slug, name: b.name_ar ?? b.name, count: 0 });
    }
  }

  // Attribute facets: keys shared by enough products with a manageable number of values
  const keyStats = new Map<string, { label: string; values: Set<string>; n: number }>();
  for (const p of pool) {
    for (const a of p.attributes) {
      const e = keyStats.get(a.key) ?? { label: a.label, values: new Set<string>(), n: 0 };
      e.values.add(a.value);
      e.n++;
      keyStats.set(a.key, e);
    }
  }
  const facetKeys = [...keyStats.entries()]
    .filter(([key, e]) => e.n >= Math.min(3, Math.max(2, pool.length * 0.3)) && e.values.size >= 2 && e.values.size <= 14 && key !== "model")
    .sort((a, b) => b[1].n - a[1].n || a[1].values.size - b[1].values.size)
    .slice(0, maxFacets)
    .map(([key]) => key);
  for (const key of Object.keys(filters.attrs)) if (!facetKeys.includes(key) && keyStats.has(key)) facetKeys.push(key);

  const attributes = facetKeys.map((key) => {
    const counts = new Map<string, number>();
    for (const v of keyStats.get(key)!.values) counts.set(v, 0);
    for (const p of pool) {
      if (!matches(p, filters, `attr:${key}`)) continue;
      const a = p.attributes.find((x) => x.key === key);
      if (a) counts.set(a.value, (counts.get(a.value) ?? 0) + 1);
    }
    return {
      key,
      label: keyStats.get(key)!.label,
      values: [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => NUMERIC_FIRST(a.value, b.value)),
    };
  });

  const prices = pool.map((p) => p.price);
  const facets: Facets = {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ar")),
    price: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
    attributes,
    inStockCount: pool.filter((p) => (p.inventory?.quantity ?? 0) > 0).length,
    onSaleCount: pool.filter((p) => discountPercent(p.price, p.compare_at_price) > 0).length,
  };

  return { items, total: filtered.length, page, pages, facets };
}

export function hasActiveFilters(f: Filters) {
  return Boolean(f.brands.length || f.min || f.max || f.inStock || f.onSale || Object.values(f.attrs).some((v) => v.length));
}
