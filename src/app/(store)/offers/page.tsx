import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ListingView } from "@/components/listing/listing-view";
import { Breadcrumbs } from "@/components/ui/section";
import { themeClasses } from "@/components/home/theme";
import { getProductPool, getPromotions } from "@/lib/data/catalog";
import { cn, discountPercent, formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMeta({ ownImage: true,
  title: "العروض والخصومات",
  description: "أحدث عروض عاشور على الأجهزة الكهربائية والأدوات المنزلية — خصومات لفترة محدودة والدفع عند الاستلام.",
  path: "/offers",
});

export default async function OffersPage({ searchParams }: PageProps<"/offers">) {
  const sp = await searchParams;
  const [pool, promotions] = await Promise.all([getProductPool(), getPromotions()]);
  const onSale = pool.filter((p) => discountPercent(p.price, p.compare_at_price) > 0);

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "العروض" }]} />
      <h1 className="text-2xl font-bold sm:text-[32px]">العروض والخصومات</h1>
      <p className="mt-1 text-ink-500">الأسعار والخصومات لفترة محدودة وحسب التوفر.</p>

      {promotions.length > 0 && (
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {promotions.map((p) => {
            const t = themeClasses(p.theme);
            return (
              <li key={p.id}>
                <Link href={`/offers/${p.slug}`} className={cn("relative flex h-full flex-col overflow-hidden rounded-card p-5", t.bg)}>
                  <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
                  {p.badge && <span className={cn("relative mb-2 self-start rounded-full px-2.5 py-0.5 text-xs font-semibold", t.chip)}>{p.badge}</span>}
                  <h2 className={cn("relative text-xl font-bold", t.title)}>{p.title}</h2>
                  {p.subtitle && <p className={cn("relative mt-1 text-sm", t.text)}>{p.subtitle}</p>}
                  <p className={cn("relative mt-4 flex items-center justify-between text-xs", t.text)}>
                    {p.ends_at ? <span>حتى {formatDate(p.ends_at)}</span> : <span />}
                    <span className={cn("inline-flex items-center gap-1 font-bold", t.title)}>
                      تسوق العرض <ChevronLeft className="size-4" aria-hidden />
                    </span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mb-4 mt-8 text-xl font-bold">كل المنتجات المخفضة</h2>
      <ListingView pool={onSale} searchParams={sp} basePath="/offers" />
    </div>
  );
}
