import { getBridalPackages } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage, renderOg } from "@/lib/og/render";
import { primaryImage } from "@/lib/product";

export const alt = "باقة جهاز العروسة من عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pkg = (await getBridalPackages()).find((p) => p.slug === slug);
  if (!pkg) return renderOg({ eyebrow: "جهاز العروسة", title: "باقات جاهزة لبيتك الجديد" });
  const required = pkg.items.filter((i) => !i.is_optional);
  const total = required.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return renderOg({
    eyebrow: pkg.name.includes("جهاز العروسة") ? "باقة جاهزة من عاشور" : "جهاز العروسة",
    title: pkg.name,
    price: pkg.package_price ?? total,
    chips: [`${pkg.items.length} قطعة`, "قابلة للتعديل"],
    images: await Promise.all(pkg.items.slice(0, 4).map((i) => ogImage(primaryImage(i.product)))),
  });
}
