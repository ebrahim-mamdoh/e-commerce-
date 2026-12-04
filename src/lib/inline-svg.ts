import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";

/**
 * Inline one of our own catalogue illustrations (`/catalog/*.svg`) so it
 * paints with the HTML instead of waiting for a separate image request.
 * Used for the first hero slide only — it is the above-the-fold visual.
 *
 * Only files that ship in `public/catalog` are inlined (trusted, ours).
 * Anything else (e.g. an uploaded banner) returns null and the caller falls
 * back to <Image>. Element ids are prefixed so they can't clash with other
 * inline SVG on the page.
 */
export const inlineCatalogSvg = cache(async (url: string | null | undefined, prefix: string): Promise<string | null> => {
  if (!url || !/^\/catalog\/[\w-]+\.svg$/.test(url)) return null;
  try {
    const raw = await readFile(join(process.cwd(), "public", url), "utf8");
    return raw
      .replace(/<svg\b([^>]*)>/, (_, attrs: string) => {
        const kept = attrs.replace(/\s(width|height|role)="[^"]*"/g, "");
        return `<svg${kept} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">`;
      })
      .replace(/\bid="([^"]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
      .replace(/href="#([^"]+)"/g, `href="#${prefix}-$1"`);
  } catch {
    return null;
  }
});
