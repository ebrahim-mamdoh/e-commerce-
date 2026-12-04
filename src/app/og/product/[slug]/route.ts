import { productOg } from "@/lib/og/cards";

export const revalidate = 3600;

/** Stable PNG URL for a product card image (used by the sitemap and Product JSON-LD). */
export async function GET(_req: Request, { params }: RouteContext<"/og/product/[slug]">) {
  return productOg((await params).slug);
}
