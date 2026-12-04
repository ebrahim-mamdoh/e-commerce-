import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og/render";

export const alt = "عاشور — اسمنا ضمان | أجهزة كهربائية وأدوات منزلية";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOg({
    eyebrow: "أكتر من 50 سنة في مصر",
    title: "أجهزة كهربائية وأدوات منزلية",
    chips: ["جهاز العروسة", "الدفع عند الاستلام", "عروض المهرجان"],
  });
}
