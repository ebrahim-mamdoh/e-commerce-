import type { Metadata } from "next";
import { SITE_URL } from "@/lib/supabase/env";
import type { StoreSettings } from "@/lib/types";

export const SITE_NAME = "عاشور — اسمنا ضمان";
export const ORG_NAME = "مؤسسة عاشور";
export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/**
 * Page metadata with a complete Open Graph / Twitter block. A child segment's
 * `openGraph` replaces the parent's object, so every page sets all fields here.
 * Pages without their own card get the root card. Routes that ship an
 * `opengraph-image` file pass `ownImage` — explicit `images` would win over it.
 */
export const HOME_TITLE = "عاشور — اسمنا ضمان | أجهزة كهربائية وأدوات منزلية";
/** Share text for the home page (WhatsApp / Facebook / X): who we are, what we sell, why buy here. */
export const HOME_DESCRIPTION =
  "أكتر من 50 سنة بنجهّز بيوت مصر بالأجهزة الكهربائية والأدوات المنزلية من أكبر الماركات: ثلاجات، غسالات، تكييفات، شاشات وباقات جهاز العروسة — والدفع عند الاستلام.";

export const DEFAULT_OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, type: "image/jpeg", alt: "فريق مؤسسة عاشور أمام المعرض — أكتر من 50 سنة بنجهّز بيوت مصر" };

export function pageMeta({
  title,
  description,
  path,
  type = "website",
  noindex = false,
  ownImage = false,
}: {
  title: string;
  description?: string | null;
  path: string;
  type?: "website" | "article";
  noindex?: boolean;
  ownImage?: boolean;
}): Metadata {
  const desc = description ?? undefined;
  const images = ownImage ? {} : { images: [DEFAULT_OG_IMAGE] };
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: { title, description: desc, url: path, siteName: SITE_NAME, locale: "ar_EG", type, ...images },
    twitter: { card: "summary_large_image", title, description: desc, ...images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// ---------------------------------------------------------------------------
// JSON-LD (schema.org)
// ---------------------------------------------------------------------------
type Ld = Record<string, unknown>;

export function organizationLd(settings: StoreSettings): Ld {
  const sameAs = Object.values(settings.social ?? {}).filter((v): v is string => typeof v === "string" && v.startsWith("http"));
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "Store"],
    "@id": `${SITE_URL}/#organization`,
    name: settings.legal_name ?? ORG_NAME,
    alternateName: ["عاشور", "Ashour", "Ashour Establishment"],
    slogan: settings.tagline ?? "اسمنا ضمان",
    description: "متجر مصري متخصص في الأجهزة الكهربائية والأدوات المنزلية وتجهيز بيوت العرايس، بخبرة أكثر من 50 سنة.",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
    image: `${SITE_URL}/opengraph-image`,
    areaServed: { "@type": "Country", name: "Egypt", identifier: "EG" },
    currenciesAccepted: "EGP",
    paymentAccepted: "Cash, Card on delivery",
    knowsAbout: ["أجهزة كهربائية", "أدوات منزلية", "جهاز العروسة", "ثلاجات", "غسالات", "بوتاجازات", "تكييفات", "شاشات"],
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.address ? { address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "EG" } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteLd(): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: ["عاشور", "Ashour"],
    url: SITE_URL,
    inLanguage: "ar-EG",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; path?: string }[]): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "الرئيسية", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.path ? { item: abs(it.path) } : {}),
    })),
  };
}

export function itemListLd(name: string, path: string, products: { slug: string; name_ar: string }[]): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: abs(path),
    inLanguage: "ar-EG",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 30).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/product/${p.slug}`), name: p.name_ar })),
    },
  };
}

export type Faq = { q: string; a: string };

export function faqLd(faqs: Faq[]): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Serialise JSON-LD safely for a <script> tag. */
export const ldJson = (data: Ld | Ld[]) => JSON.stringify(data).replace(/</g, "\\u003c");
