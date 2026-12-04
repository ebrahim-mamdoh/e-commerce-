import type { Metadata } from "next";
import { itemListLd, ldJson, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing/listing-view";
import { Breadcrumbs } from "@/components/ui/section";
import { getBrands, getProductPool } from "@/lib/data/catalog";

async function findBrand(slug: string) {
  return (await getBrands()).find((b) => b.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/brand/[slug]">): Promise<Metadata> {
  const brand = await findBrand((await params).slug);
  if (!brand) return { title: "الماركة غير موجودة" };
  return pageMeta({ ownImage: true,
    title: `منتجات ${brand.name_ar ?? brand.name} (${brand.name})`,
    description: `تسوق منتجات ${brand.name} في عاشور — أسعار واضحة، والدفع عند الاستلام. خدمة تعرفها من زمان.`,
    path: `/brand/${brand.slug}`,
  });
}

export default async function BrandPage({ params, searchParams }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const brand = await findBrand(slug);
  if (!brand) notFound();
  const pool = (await getProductPool()).filter((p) => p.brand_id === brand.id);

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "الماركات", href: "/brands" }, { label: brand.name }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(itemListLd(`منتجات ${brand.name}`, `/brand/${brand.slug}`, pool)) }} />
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 rounded-card bg-surface p-6 ring-1 ring-ink-200/60">
        <div>
          <h1 dir="ltr" className="text-end text-3xl font-bold tracking-wide text-ink-900">{brand.name}</h1>
          <p className="mt-1 text-ink-500">
            {brand.name_ar}
            {brand.country && <> — {brand.country}</>}
          </p>
        </div>
        {brand.description && <p className="max-w-xl text-sm text-ink-600">{brand.description}</p>}
      </header>
      <ListingView pool={pool} searchParams={sp} basePath={`/brand/${slug}`} />
    </div>
  );
}
