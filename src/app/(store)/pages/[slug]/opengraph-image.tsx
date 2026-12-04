import { getContentPage } from "@/lib/data/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og/render";

export const alt = "عاشور — اسمنا ضمان";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getContentPage((await params).slug);
  return renderOg({ eyebrow: "عاشور", title: page?.title ?? "اسمنا ضمان", chips: ["أكتر من 50 سنة"] });
}
