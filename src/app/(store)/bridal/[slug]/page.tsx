import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { BadgeCheck, Gem } from "lucide-react";
import { BridalBuilder } from "@/components/cart/bridal-builder";
import { Breadcrumbs } from "@/components/ui/section";
import { getBridalPackages } from "@/lib/data/catalog";
import { toCartPayload } from "@/lib/product";

export const revalidate = 300;

async function find(slug: string) {
  return (await getBridalPackages()).find((p) => p.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/bridal/[slug]">): Promise<Metadata> {
  const pkg = await find((await params).slug);
  if (!pkg) return { title: "الباقة غير متاحة" };
  return pageMeta({ ownImage: true, title: `${pkg.name} — جهاز العروسة`, description: pkg.description ?? pkg.tagline, path: `/bridal/${pkg.slug}` });
}

export default async function BridalPackagePage({ params }: PageProps<"/bridal/[slug]">) {
  const pkg = await find((await params).slug);
  if (!pkg) notFound();

  return (
    <div className="container-page pb-28 lg:pb-6">
      <Breadcrumbs items={[{ label: "جهاز العروسة", href: "/bridal" }, { label: pkg.name }]} />
      <header className="mb-6 rounded-[22px] bg-gradient-to-bl from-gold-100 to-gold-50 p-6 ring-1 ring-gold-300/60 sm:p-8">
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-800">
          <Gem className="size-4" aria-hidden />
          باقة {pkg.items.length} منتج
        </p>
        <h1 className="mt-2 text-3xl font-bold text-ink-900 sm:text-4xl">{pkg.name}</h1>
        {pkg.tagline && <p className="mt-1 text-lg text-ink-600">{pkg.tagline}</p>}
        {pkg.description && <p className="mt-3 max-w-3xl leading-8 text-ink-700">{pkg.description}</p>}
        {pkg.highlights.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {pkg.highlights.map((h) => (
              <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm text-ink-800 ring-1 ring-gold-300/60">
                <BadgeCheck className="size-4 text-gold-600" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
        )}
      </header>
      <BridalBuilder
        pkg={{ slug: pkg.slug, name: pkg.name, packagePrice: pkg.package_price }}
        items={pkg.items.map((i) => ({ optional: i.is_optional, quantity: i.quantity, payload: toCartPayload(i.product), category: i.product.category?.name_ar ?? "" }))}
      />
    </div>
  );
}
