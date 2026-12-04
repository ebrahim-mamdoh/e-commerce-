import type { Metadata } from "next";
import { itemListLd, ldJson, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing/listing-view";
import { Breadcrumbs } from "@/components/ui/section";
import { themeClasses } from "@/components/home/theme";
import { getProductsByIds, getPromotion } from "@/lib/data/catalog";
import { cn, formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/offers/[slug]">): Promise<Metadata> {
  const promo = await getPromotion((await params).slug);
  if (!promo) return { title: "العرض غير متاح" };
  return pageMeta({ ownImage: true, title: promo.title, description: promo.subtitle ?? promo.description, path: `/offers/${promo.slug}` });
}

export default async function PromotionPage({ params, searchParams }: PageProps<"/offers/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const promo = await getPromotion(slug);
  if (!promo) notFound();
  const products = await getProductsByIds(promo.productIds);
  const t = themeClasses(promo.theme);

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "العروض", href: "/offers" }, { label: promo.title }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(itemListLd(promo.title, `/offers/${promo.slug}`, products)) }} />
      <header className={cn("relative mb-6 overflow-hidden rounded-[22px] p-6 sm:p-10", t.bg)}>
        <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
        <div className="relative max-w-2xl">
          {promo.badge && <span className={cn("mb-3 inline-block rounded-full px-3 py-1 text-sm font-semibold", t.chip)}>{promo.badge}</span>}
          <h1 className={cn("text-3xl font-bold sm:text-[40px]", t.title)}>{promo.title}</h1>
          {promo.subtitle && <p className={cn("mt-2 text-lg", t.text)}>{promo.subtitle}</p>}
          {promo.description && <p className={cn("mt-3 leading-7", t.text)}>{promo.description}</p>}
          {(promo.starts_at || promo.ends_at) && (
            <p className={cn("mt-4 text-sm", t.text)}>
              {promo.starts_at && <>من {formatDate(promo.starts_at)} </>}
              {promo.ends_at && <>حتى {formatDate(promo.ends_at)}</>}
            </p>
          )}
        </div>
      </header>
      <ListingView pool={products} searchParams={sp} basePath={`/offers/${slug}`} emptyTitle="منتجات العرض هتنزل قريب" />
    </div>
  );
}
