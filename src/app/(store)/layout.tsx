import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CompareBar } from "@/components/product/product-actions";
import { getCategoryTree, getSettings } from "@/lib/data/catalog";
import { ldJson, organizationLd, websiteLd } from "@/lib/seo";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [tree, settings] = await Promise.all([getCategoryTree(), getSettings()]);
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([organizationLd(settings), websiteLd()]) }} />
    </>
  );
}
