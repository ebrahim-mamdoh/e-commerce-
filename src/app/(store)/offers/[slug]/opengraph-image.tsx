import { getProductsByIds, getPromotion } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";

export const alt = "عرض من عروض عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const promo = await getPromotion((await params).slug);
  if (!promo) return renderOg({ eyebrow: "عروض عاشور", title: "خصومات على الأجهزة" });
  const products = await getProductsByIds(promo.productIds.slice(0, 8));
  return renderOg({
    eyebrow: promo.badge ?? "عروض عاشور",
    title: promo.title,
    chips: [`${promo.productIds.length} منتج في العرض`],
    images: await Promise.all(products.slice(0, 4).map((p) => ogImage(primaryImage(p)))),
  });
}
