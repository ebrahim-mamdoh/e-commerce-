import "server-only";
import { getProductBySlug } from "@/lib/data/catalog";
import { primaryImage } from "@/lib/product";
import { ogImage, renderOg } from "./render";

export async function productOgAlt(slug: string) {
  const data = await getProductBySlug(slug);
  return data ? `${data.product.name_ar}${data.product.model ? ` — ${data.product.model}` : ""} | عاشور` : "منتج من عاشور";
}

export async function productOg(slug: string) {
  const data = await getProductBySlug(slug);
  if (!data) return renderOg({ title: "أجهزة كهربائية وأدوات منزلية" });
  const p = data.product;
  return renderOg({
    eyebrow: p.category?.name_ar ?? null,
    title: p.brand?.name ?? "مختارات عاشور",
    latinTitle: Boolean(p.brand),
    subtitle: p.model,
    price: p.price,
    compareAt: p.compare_at_price,
    chips: ["الدفع عند الاستلام", "ضمان الشركة المصنّعة"],
    images: [await ogImage(primaryImage(p))],
  });
}
