import type { MetadataRoute } from "next";
import { getBrands, getBridalPackages, getCategories, getContentPages, getProductPool, getPromotions } from "@/lib/data/catalog";
import { SITE_URL } from "@/lib/supabase/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, brands, products, packages, promotions, pages] = await Promise.all([
    getCategories(),
    getBrands(),
    getProductPool(),
    getBridalPackages(),
    getPromotions(),
    getContentPages(),
  ]);
  const now = new Date();
  const u = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly", lastModified: Date = now) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  });
  return [
    u("/", 1, "daily"),
    u("/offers", 0.9, "daily"),
    u("/bridal", 0.9),
    u("/brands", 0.6),
    u("/contact", 0.4, "monthly"),
    ...categories.map((c) => u(`/category/${c.slug}`, c.parent_id ? 0.7 : 0.8)),
    ...brands.map((b) => u(`/brand/${b.slug}`, 0.5)),
    ...products.map((p) => ({ ...u(`/product/${p.slug}`, 0.7), images: [`${SITE_URL}/og/product/${p.slug}`] })),
    ...packages.map((p) => u(`/bridal/${p.slug}`, 0.7)),
    ...promotions.map((p) => u(`/offers/${p.slug}`, 0.7, "daily")),
    ...pages.map((p) => u(`/pages/${p.slug}`, 0.3, "monthly", new Date(p.updated_at))),
  ];
}
