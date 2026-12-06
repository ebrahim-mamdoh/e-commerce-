import "server-only";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { visualWord } from "./arabic";

/**
 * Shared Open Graph renderer (1200×630 PNG) in the Ashour identity.
 *
 * Satori shapes Arabic letters correctly but lays words out left-to-right and
 * over-measures Arabic word widths, so Arabic strings here are short (a
 * department name, a badge) and rendered word-by-word in reverse order by
 * <Ar/>. Long titles (product names) are carried by og:title instead, which
 * WhatsApp / Facebook / X render natively.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const INK = "#16181D";
const GOLD = "#D8B878";
const GOLD_DEEP = "#C8A15A";
const CREAM = "#F3F1EC";

const fontDir = join(process.cwd(), "src/lib/og/fonts");
let fontsPromise: Promise<{ name: string; data: Buffer; weight: 600 | 700; style: "normal" }[]> | null = null;
function fonts() {
  fontsPromise ??= Promise.all([
    readFile(join(fontDir, "IBMPlexSansArabic-Bold.ttf")),
    readFile(join(fontDir, "IBMPlexSansArabic-SemiBold.ttf")),
  ]).then(([bold, semi]) => [
    { name: "Plex", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Plex", data: semi, weight: 600 as const, style: "normal" as const },
  ]);
  return fontsPromise;
}

const MIME: Record<string, string> = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif" };

/** Formats Satori can't draw; converted to PNG on the fly. */
const CONVERT = new Set(["image/webp", "image/avif"]);

/**
 * Load an image as a data URI Satori can draw (svg/png/jpeg/gif). Accepts a
 * path in public/ or a URL (Supabase storage). Returns null when unusable.
 */
export async function ogImage(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    let buf: Buffer;
    let type: string;
    if (url.startsWith("/")) {
      const ext = extname(url).toLowerCase();
      buf = await readFile(join(process.cwd(), "public", decodeURIComponent(url)));
      type = ext === ".webp" ? "image/webp" : ext === ".avif" ? "image/avif" : (MIME[ext] ?? "");
    } else {
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      buf = Buffer.from(await res.arrayBuffer());
      type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    }
    if (CONVERT.has(type)) return `data:image/png;base64,${(await sharp(buf).png().toBuffer()).toString("base64")}`;
    if (!Object.values(MIME).includes(type)) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Short Arabic text, laid out right-to-left word by word. */
function Ar({ text, size, color = "#fff", weight = 700, gap = 0.28 }: { text: string; size: number; color?: string; weight?: 600 | 700; gap?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "row-reverse", flexWrap: "wrap", columnGap: `${gap}em`, fontSize: size, color, fontWeight: weight, lineHeight: 1.25 }}>
      {text
        .split(/\s+/)
        .filter(Boolean)
        .map((w, i) => (
          <span key={i}>{visualWord(w)}</span>
        ))}
    </div>
  );
}

function Wordmark({ size = 54 }: { size?: number }) {
  const s = size * 0.78;
  return (
    <div style={{ display: "flex", alignItems: "center", fontSize: size, fontWeight: 700, color: GOLD, letterSpacing: -1 }}>
      <span>ash</span>
      <svg width={s} height={s} viewBox="0 0 24 24" style={{ margin: `0 ${size * 0.02}px` }}>
        <circle cx="12" cy="12" r="9.6" fill="none" stroke={GOLD_DEEP} strokeWidth="3.4" />
        <circle cx="8.9" cy="12" r="1.6" fill={GOLD_DEEP} />
        <circle cx="15.1" cy="12" r="1.6" fill={GOLD_DEEP} />
      </svg>
      <span>ur</span>
    </div>
  );
}

export type OgCard = {
  /** Small gold label above the title (Arabic, ≤ 4 words). */
  eyebrow?: string | null;
  /** Main title. Arabic titles should stay short (≤ 5 words). */
  title: string;
  /** Latin titles (brand / model) render as normal LTR text. */
  latinTitle?: boolean;
  /** Secondary line, e.g. model number (Latin) — optional. */
  subtitle?: string | null;
  /** Price in EGP (renders “1,999 جنيه”). */
  price?: number | null;
  compareAt?: number | null;
  /** Short Arabic chips shown at the bottom (≤ 3 words each). */
  chips?: string[];
  /** Up to 4 images (data URIs). The first is shown large. */
  images?: (string | null)[];
};

const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

export async function renderOg(card: OgCard) {
  const images = (card.images ?? []).filter((x): x is string => Boolean(x)).slice(0, 4);
  const off = card.price && card.compareAt && card.compareAt > card.price ? Math.round((1 - card.price / card.compareAt) * 100) : 0;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: `linear-gradient(135deg, ${INK} 0%, #22252D 60%, #2B2418 100%)`, fontFamily: "Plex", position: "relative" }}>
        {/* gold frame line */}
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, border: `1.5px solid rgba(216,184,120,0.35)`, borderRadius: 28, display: "flex" }} />

        {/* Visual panel (left) */}
        <div style={{ width: 470, display: "flex", alignItems: "center", justifyContent: "center", padding: "64px 0 64px 64px" }}>
          {images.length >= 2 ? (
            <div style={{ display: "flex", flexWrap: "wrap", width: 406, height: 406, gap: 14 }}>
              {images.slice(0, 4).map((src, i) => (
                <div key={i} style={{ width: 196, height: 196, background: CREAM, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                  <img src={src} width={168} height={168} style={{ objectFit: "contain" }} />
                </div>
              ))}
            </div>
          ) : images.length === 1 ? (
            <div style={{ width: 406, height: 406, background: CREAM, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={images[0]} width={360} height={360} style={{ objectFit: "contain" }} />
              {off > 0 && (
                <div style={{ position: "absolute", top: 18, left: 18, background: "#D3222D", color: "#fff", fontSize: 30, fontWeight: 700, borderRadius: 14, padding: "4px 16px", display: "flex" }}>
                  {`-${off}%`}
                </div>
              )}
            </div>
          ) : (
            <div style={{ width: 406, height: 406, borderRadius: 999, border: `2px solid rgba(216,184,120,0.45)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 150, fontWeight: 700, color: GOLD, lineHeight: 1 }}>50</div>
              <Ar text="سنة ثقة وضمان" size={40} color="#fff" />
            </div>
          )}
        </div>

        {/* Text column (right, RTL) */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between", padding: "64px 72px 60px 40px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <Wordmark />
            <div style={{ marginTop: 6, display: "flex" }}>
              <Ar text="عاشور — اسمنا ضمان" size={26} color="rgba(255,255,255,0.75)" weight={600} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", maxWidth: 600 }}>
            {card.eyebrow && (
              <div style={{ display: "flex", marginBottom: 10 }}>
                <Ar text={card.eyebrow} size={30} color={GOLD} weight={600} />
              </div>
            )}
            {card.latinTitle ? (
              <div style={{ fontSize: card.title.length > 18 ? 58 : 76, fontWeight: 700, color: "#fff", lineHeight: 1.05, textAlign: "right" }}>{card.title}</div>
            ) : (
              <Ar text={card.title} size={card.title.length > 22 ? 58 : 76} />
            )}
            {card.subtitle && <div style={{ marginTop: 10, fontSize: 32, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>{card.subtitle}</div>}
            {card.price != null && card.price > 0 && (
              <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "flex-end", marginTop: 18, marginBottom: 8 }}>
                <div style={{ fontSize: 64, fontWeight: 700, color: GOLD }}>{fmt(card.price)}</div>
                <div style={{ display: "flex", marginRight: 12, marginBottom: 12 }}>
                  <Ar text="جنيه" size={34} color={GOLD} />
                </div>
                {off > 0 && card.compareAt && (
                  <div style={{ fontSize: 34, color: "rgba(255,255,255,0.5)", textDecoration: "line-through", marginRight: 24, marginBottom: 12 }}>{fmt(card.compareAt)}</div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "row-reverse", gap: 12 }}>
            {(card.chips ?? []).slice(0, 3).map((c, i) => (
              <div key={i} style={{ display: "flex", border: `1.5px solid rgba(216,184,120,0.55)`, borderRadius: 999, padding: "6px 20px" }}>
                <Ar text={c} size={24} color="#fff" weight={600} />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
