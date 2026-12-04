import { getBridalPackages } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";

export const alt = "باقات جهاز العروسة من عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const packages = await getBridalPackages();
  const items = packages.flatMap((p) => p.items.slice(0, 1));
  return renderOg({
    eyebrow: "جهاز العروسة",
    title: "باقات جاهزة لبيتك الجديد",
    chips: [`${packages.length} باقات`, "قابلة للتعديل"],
    images: await Promise.all(items.slice(0, 4).map((i) => ogImage(primaryImage(i.product)))),
  });
}
