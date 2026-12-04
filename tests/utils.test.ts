import { describe, expect, it } from "vitest";
import { cartTotals } from "@/lib/store";
import { discountPercent, formatPrice, slugify } from "@/lib/utils";

describe("price helpers", () => {
  it("computes rounded discount percentages and ignores invalid compare prices", () => {
    expect(discountPercent(9000, 10000)).toBe(10);
    expect(discountPercent(1199, 1350)).toBe(11);
    expect(discountPercent(1000, 900)).toBe(0);
    expect(discountPercent(1000, null)).toBe(0);
  });

  it("formats EGP with Western digits", () => {
    expect(formatPrice(12999)).toBe("12,999 ج.م");
    expect(formatPrice("1500.4")).toBe("1,500 ج.م");
  });

  it("builds URL-safe slugs", () => {
    expect(slugify("Demo Steel Kettle 1.7L")).toBe("demo-steel-kettle-17l");
    expect(slugify("  Samsung  QLED_55 ")).toBe("samsung-qled-55");
  });
});

describe("cartTotals", () => {
  it("sums subtotal, savings and item count", () => {
    const base = { productId: "x", slug: "x", name: "x", image: null, brand: null, model: null, maxQty: 5 };
    const totals = cartTotals([
      { ...base, productId: "a", price: 1000, compareAt: 1200, quantity: 2 },
      { ...base, productId: "b", price: 500, compareAt: null, quantity: 1 },
    ] as never);
    expect(totals).toEqual({ subtotal: 2500, savings: 400, count: 3 });
  });
});
