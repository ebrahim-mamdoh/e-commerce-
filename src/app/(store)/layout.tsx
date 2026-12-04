import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CompareBar } from "@/components/product/product-actions";
import { getCategoryTree, getSettings } from "@/lib/data/catalog";
import { SITE_URL } from "@/lib/supabase/env";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [tree, settings] = await Promise.all([getCategoryTree(), getSettings()]);
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: settings.legal_name ?? "مؤسسة عاشور",
    alternateName: ["عاشور", "Ashour"],
    slogan: settings.tagline,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    sameAs: Object.values(settings.social ?? {}).filter(Boolean),
  };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        تخطي إلى المحتوى
      </a>
      <SiteHeader tree={tree} announcement={settings.announcement} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter tree={tree} settings={settings} />
      <CompareBar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
    </>
  );
}
