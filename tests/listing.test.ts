import { describe, expect, it } from "vitest";
import { applyListing, hasActiveFilters, parseFilters, type ListingItem } from "@/lib/listing";

const item = (id: string, over: Partial<ListingItem> = {}): ListingItem => ({
  id,
  price: 1000,
  compare_at_price: null,
  is_featured: false,
  is_best_seller: false,
  is_new: false,
  created_at: "2026-01-01T00:00:00Z",
  sort_order: 0,
  brand: { slug: "lg", name: "LG", name_ar: "إل جي" },
  inventory: { quantity: 5 },
  attributes: [],
  ...over,
});

const samsung = { slug: "samsung", name: "Samsung", name_ar: "سامسونج" };
const cap = (value: string) => [{ key: "capacity", label: "السعة", value, numeric_value: parseFloat(value) }];

const pool: ListingItem[] = [
  item("a", { price: 9000, compare_at_price: 10000, attributes: cap("16 قدم") }),
  item("b", { price: 15000, brand: samsung, attributes: cap("18 قدم"), is_best_seller: true }),
  item("c", { price: 22000, brand: samsung, inventory: { quantity: 0 }, attributes: cap("18 قدم") }),
  item("d", { price: 12000, compare_at_price: 15000, attributes: cap("14 قدم"), is_featured: true }),
];

describe("parseFilters", () => {
  it("reads brands, price range, toggles, attribute facets, sort and page", () => {
    const f = parseFilters({ brand: "lg, samsung", min: "1000", max: "20000", stock: "1", sale: "1", f_capacity: "16 قدم|18 قدم", sort: "price-asc", page: "2" });
    expect(f).toEqual({ brands: ["lg", "samsung"], min: 1000, max: 20000, inStock: true, onSale: true, attrs: { capacity: ["16 قدم", "18 قدم"] }, sort: "price-asc", page: 2 });
  });

  it("falls back to safe defaults for junk input", () => {
    const f = parseFilters({ min: "-5", max: "abc", sort: "drop table", page: "0" });
    expect(f.min).toBeNull();
    expect(f.max).toBeNull();
    expect(f.sort).toBe("featured");
    expect(f.page).toBe(1);
    expect(hasActiveFilters(f)).toBe(false);
  });
});

describe("applyListing", () => {
  it("filters by brand and keeps the brand facet disjunctive", () => {
    const r = applyListing(pool, parseFilters({ brand: "samsung" }));
    expect(r.items.map((p) => p.id).sort()).toEqual(["b", "c"]);
    const counts = Object.fromEntries(r.facets.brands.map((b) => [b.slug, b.count]));
    expect(counts).toEqual({ lg: 2, samsung: 2 });
  });

  it("combines price range, stock and sale filters", () => {
    expect(applyListing(pool, parseFilters({ min: "10000", max: "20000" })).items.map((p) => p.id).sort()).toEqual(["b", "d"]);
    expect(applyListing(pool, parseFilters({ stock: "1" })).total).toBe(3);
    expect(applyListing(pool, parseFilters({ sale: "1" })).items.map((p) => p.id).sort()).toEqual(["a", "d"]);
  });

  it("filters by attribute values and counts facet values", () => {
    const r = applyListing(pool, parseFilters({ f_capacity: "18 قدم" }));
    expect(r.total).toBe(2);
    const facet = r.facets.attributes.find((a) => a.key === "capacity");
    expect(facet?.values).toEqual([
      { value: "14 قدم", count: 1 },
      { value: "16 قدم", count: 1 },
      { value: "18 قدم", count: 2 },
    ]);
  });

  it("sorts by price and puts out-of-stock items last by default", () => {
    expect(applyListing(pool, parseFilters({ sort: "price-asc" })).items.map((p) => p.id)).toEqual(["a", "d", "b", "c"]);
    expect(applyListing(pool, parseFilters({ sort: "price-desc" })).items.map((p) => p.id)).toEqual(["c", "b", "d", "a"]);
    expect(applyListing(pool, parseFilters({})).items.at(-1)?.id).toBe("c");
    expect(applyListing(pool, parseFilters({ sort: "discount" })).items[0].id).toBe("d");
  });

  it("paginates and clamps the page number", () => {
    const r = applyListing(pool, parseFilters({ page: "9" }), { perPage: 3 });
    expect(r.pages).toBe(2);
    expect(r.page).toBe(2);
    expect(r.items).toHaveLength(1);
  });

  it("reports price bounds and stock/sale counts for the whole pool", () => {
    const { facets } = applyListing(pool, parseFilters({}));
    expect(facets.price).toEqual({ min: 9000, max: 22000 });
    expect(facets.inStockCount).toBe(3);
    expect(facets.onSaleCount).toBe(2);
  });
});
