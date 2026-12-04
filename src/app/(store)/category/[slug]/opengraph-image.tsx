import { getCategories, getProductPool } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";

export const alt = "قسم من أقسام عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, pool] = await Promise.all([getCategories(), getProductPool()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return renderOg({ title: "أقسام عاشور" });
  const ids = new Set([category.id, ...categories.filter((c) => c.parent_id === category.id).map((c) => c.id)]);
  const products = pool.filter((p) => ids.has(p.category_id));
  const parent = category.parent_id ? categories.find((c) => c.id === category.parent_id) : null;
  const picks = [...products.filter((p) => p.is_featured || p.is_best_seller), ...products].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4);
  return renderOg({
    eyebrow: parent?.name_ar ?? "تسوّق حسب القسم",
    title: category.name_ar,
    chips: [`${products.length} منتج`, "أسعار واضحة"],
    images: await Promise.all(picks.map((p) => ogImage(primaryImage(p)))),
  });
}
