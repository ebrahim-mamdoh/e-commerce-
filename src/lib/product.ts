import type { CartLine, ProductCard } from "@/lib/types";
import type { SavedProduct } from "@/lib/store";
import { PLACEHOLDER_IMAGE } from "@/lib/media";

export { PLACEHOLDER_IMAGE };

export function primaryImage(p: Pick<ProductCard, "images">) {
  return p.images[0]?.url ?? PLACEHOLDER_IMAGE;
}

export function brandLabel(p: Pick<ProductCard, "brand">) {
  return p.brand ? (p.brand.name_ar ?? p.brand.name) : "مختارات عاشور";
}

export function stockOf(p: Pick<ProductCard, "inventory">) {
  const qty = p.inventory?.quantity ?? 0;
  const threshold = p.inventory?.low_stock_threshold ?? 3;
  if (qty <= 0) return { state: "out" as const, qty, label: "غير متوفر حاليًا" };
  if (qty <= threshold) return { state: "low" as const, qty, label: `متبقي ${qty} فقط` };
  return { state: "in" as const, qty, label: "متوفر" };
}

/** Plain, serialisable payload handed to client islands (cart/wishlist buttons). */
export type CartPayload = Omit<CartLine, "quantity"> & { categorySlug: string | null };

export function toCartPayload(p: ProductCard): CartPayload {
  return {
    productId: p.id,
    slug: p.slug,
    name: p.name_ar,
    brand: p.brand ? (p.brand.name_ar ?? p.brand.name) : null,
    model: p.model,
    image: primaryImage(p),
    price: p.price,
    compareAt: p.compare_at_price,
    maxQuantity: Math.max(0, p.inventory?.quantity ?? 0),
    categorySlug: p.category?.slug ?? null,
  };
}

export function toSaved(p: CartPayload): SavedProduct {
  return {
    productId: p.productId,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    image: p.image,
    price: p.price,
    compareAt: p.compareAt,
    categorySlug: p.categorySlug,
  };
}

export function toLine(p: CartPayload): Omit<CartLine, "quantity"> {
  return {
    productId: p.productId,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    model: p.model,
    image: p.image,
    price: p.price,
    compareAt: p.compareAt,
    maxQuantity: p.maxQuantity,
  };
}
