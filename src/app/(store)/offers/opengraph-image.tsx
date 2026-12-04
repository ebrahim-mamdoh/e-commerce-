import { getProductPool } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";
import { discountPercent } from "@/lib/utils";

export const alt = "عروض وخصومات عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const onSale = (await getProductPool())
    .filter((p) => discountPercent(p.price, p.compare_at_price) > 0)
    .sort((a, b) => discountPercent(b.price, b.compare_at_price) - discountPercent(a.price, a.compare_at_price));
  return renderOg({
    eyebrow: "عروض عاشور",
    title: "خصومات على الأجهزة",
    chips: [`${onSale.length} منتج عليه خصم`, "عروض المهرجان"],
    images: await Promise.all(onSale.slice(0, 4).map((p) => ogImage(primaryImage(p)))),
  });
}
