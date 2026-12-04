import { getBrands, getProductPool } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";

export const alt = "ماركة متوفرة في عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [brands, pool] = await Promise.all([getBrands(), getProductPool()]);
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) return renderOg({ title: "الماركات" });
  const products = pool.filter((p) => p.brand_id === brand.id);
  return renderOg({
    eyebrow: "منتجات",
    title: brand.name,
    latinTitle: true,
    subtitle: null,
    chips: [`${products.length} منتج`, "متوفر في عاشور"],
    images: await Promise.all(products.slice(0, 4).map((p) => ogImage(primaryImage(p)))),
  });
}
