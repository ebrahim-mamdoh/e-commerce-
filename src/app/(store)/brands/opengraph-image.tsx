import { getBrands } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og/render";

export const alt = "الماركات المتوفرة في عاشور";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const brands = await getBrands();
  return renderOg({ eyebrow: "تسوّق حسب", title: "الماركات", chips: [`${brands.length} ماركة`] });
}
