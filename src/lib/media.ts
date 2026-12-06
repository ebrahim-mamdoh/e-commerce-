import { SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Every catalogue image is served from the Supabase `media` bucket. The images that
 * used to ship in public/ (catalog/, products/, hero/) live there under static/.
 */
export const storageImage = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/media/static${path}`;

/** Shown when a product has no image. */
export const PLACEHOLDER_IMAGE = storageImage("/catalog/placeholder.svg");

const LEGACY_PATH = /^\/(catalog|products|hero)\/[\w./-]+$/;

/**
 * Resolve an image reference to a URL. Old order-item snapshots, and carts or
 * wishlists saved in a browser before the move, still hold public/ paths
 * ("/products/x.webp"); those map to the same file in the bucket.
 */
export function mediaUrl(src: string | null | undefined): string | null {
  if (!src) return null;
  return LEGACY_PATH.test(src) ? storageImage(src) : src;
}
