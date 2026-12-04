import { productOg, productOgAlt } from "@/lib/og/cards";
import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/render";

export const revalidate = 3600;

export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  return [{ id: "card", alt: await productOgAlt(slug), size: OG_SIZE, contentType: OG_CONTENT_TYPE }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return productOg((await params).slug);
}
