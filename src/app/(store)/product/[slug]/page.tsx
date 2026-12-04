import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CircleCheck, Info, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { BuyBox, StickyBuyBar } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { Price } from "@/components/product/price";
import { ProductRail } from "@/components/product/product-rail";
import { FaqSection } from "@/components/ui/faq";
import { Breadcrumbs } from "@/components/ui/section";
import { productFaqs } from "@/lib/faqs";
import { abs, ldJson } from "@/lib/seo";
import { getCategories, getProductBySlug, getSettings } from "@/lib/data/catalog";
import { brandLabel, stockOf, toCartPayload } from "@/lib/product";
import { SITE_URL } from "@/lib/supabase/env";
import { cn, discountPercent, formatPrice } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const data = await getProductBySlug((await params).slug);
  if (!data) return { title: "المنتج غير موجود" };
  const p = data.product;
  const title = `${p.name_ar}${p.model ? ` — ${p.model}` : ""}`;
  const lead = p.short_description ? `${p.short_description}. ` : "";
  return pageMeta({ ownImage: true,
    title,
    description: `${p.name_ar} من ${brandLabel(p)} بسعر ${formatPrice(p.price)} في عاشور. ${lead}الدفع عند الاستلام.`.slice(0, 300),
    path: `/product/${p.slug}`,
  });
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const [data, categories, settings] = await Promise.all([getProductBySlug(slug), getCategories(), getSettings()]);
  if (!data) notFound();
  const { product: p, related, boughtTogether, similar } = data;

  const category = categories.find((c) => c.id === p.category_id);
  const parent = category?.parent_id ? categories.find((c) => c.id === category.parent_id) : undefined;
  const stock = stockOf(p);
  const off = discountPercent(p.price, p.compare_at_price);
  const payload = toCartPayload(p);

  const groups = p.specs.reduce<Record<string, typeof p.specs>>((acc, s) => {
    (acc[s.group_name] ??= []).push(s);
    return acc;
  }, {});

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name_ar,
    sku: p.sku,
    mpn: p.model ?? undefined,
    "@id": `${SITE_URL}/product/${p.slug}#product`,
    url: `${SITE_URL}/product/${p.slug}`,
    image: [abs(`/og/product/${p.slug}`), ...p.images.map((i) => abs(i.url))],
    description: p.short_description ?? undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand.name, ...(p.brand.name_ar ? { alternateName: p.brand.name_ar } : {}) } : undefined,
    ...(p.color ? { color: p.color } : {}),
    ...(p.warranty_text ? { additionalProperty: [{ "@type": "PropertyValue", name: "الضمان", value: p.warranty_text }] } : {}),
    category: category?.name_ar,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${p.slug}`,
      priceCurrency: "EGP",
      price: p.price,
      availability: stock.state === "out" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      areaServed: "EG",
    },
    ...(p.rating_count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating_avg, reviewCount: p.rating_count } } : {}),
  };

  return (
    <div className="pb-24 lg:pb-6">
      <div className="container-page">
        <Breadcrumbs
          items={[
            ...(parent ? [{ label: parent.name_ar, href: `/category/${parent.slug}` }] : []),
            ...(category ? [{ label: category.name_ar, href: `/category/${category.slug}` }] : []),
            { label: p.name_ar },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
          <Gallery
            images={p.images}
            name={p.name_ar}
            badge={
              <>
                {off > 0 && <span className="num rounded-md bg-festival-600 px-2.5 py-1 text-sm font-bold text-white">خصم {off}%</span>}
                {p.is_new && <span className="rounded-md bg-navy-700 px-2.5 py-1 text-sm font-semibold text-white">جديد</span>}
              </>
            }
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {p.brand ? (
                <Link href={`/brand/${p.brand.slug}`} className="font-semibold text-gold-700 hover:underline">
                  {brandLabel(p)}
                </Link>
              ) : (
                <span className="font-semibold text-gold-700">{brandLabel(p)}</span>
              )}
              {p.is_best_seller && <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-800">الأكثر مبيعًا</span>}
            </div>
            <h1 className="mt-2 text-[22px] font-bold leading-snug text-ink-900 sm:text-[28px]">{p.name_ar}</h1>
            <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-500">
              {p.model && (
                <span>
                  الموديل: <span dir="ltr" className="font-medium text-ink-700">{p.model}</span>
                </span>
              )}
              <span>
                كود المنتج: <span className="num font-medium text-ink-700">{p.sku}</span>
              </span>
            </p>

            <div className="mt-5 rounded-card bg-surface p-4 ring-1 ring-ink-200/60 sm:p-5">
              <Price price={p.price} compareAt={p.compare_at_price} size="lg" showSaving />
              <p className="mt-1 text-xs text-ink-500">سعر استرشادي — يتم تأكيد السعر النهائي والتوفر عند تأكيد الطلب</p>
              <p
                className={cn(
                  "mt-3 flex items-center gap-1.5 text-sm font-semibold",
                  stock.state === "in" && "text-success-600",
                  stock.state === "low" && "text-warning-600",
                  stock.state === "out" && "text-ink-500",
                )}
              >
                <PackageCheck className="size-4" aria-hidden />
                {stock.label}
              </p>
              <div className="mt-4">
                <BuyBox payload={payload} />
              </div>
            </div>

            {p.key_features.length > 0 && (
              <section className="mt-5" aria-labelledby="features-title">
                <h2 id="features-title" className="mb-2 text-base font-bold">أهم المميزات</h2>
                <ul className="space-y-1.5 text-[15px] text-ink-700">
                  {p.key_features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CircleCheck className="mt-0.5 size-[18px] shrink-0 text-success-600" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              <li className="flex gap-3 rounded-xl bg-surface p-3.5 ring-1 ring-ink-200/60">
                <ShieldCheck className="size-6 shrink-0 text-gold-600" aria-hidden />
                <div className="text-sm">
                  <p className="font-semibold text-ink-900">
                    {p.warranty_months ? `ضمان ${p.warranty_months === 24 ? "سنتين" : p.warranty_months === 12 ? "سنة" : `${p.warranty_months} شهر`}` : "ضمان الاستبدال"}
                  </p>
                  <p className="text-ink-500">{p.warranty_text ?? "استبدال في حالة عيوب الصناعة وفق سياسة الاسترجاع"}</p>
                </div>
              </li>
              <li className="flex gap-3 rounded-xl bg-surface p-3.5 ring-1 ring-ink-200/60">
                <Truck className="size-6 shrink-0 text-gold-600" aria-hidden />
                <div className="text-sm">
                  <p className="font-semibold text-ink-900">التوصيل</p>
                  <p className="text-ink-500">{settings.delivery_note ?? "يتم تنسيق موعد التوصيل بعد تأكيد الطلب"}</p>
                </div>
              </li>
              <li className="flex gap-3 rounded-xl bg-surface p-3.5 ring-1 ring-ink-200/60 sm:col-span-2">
                <BadgeCheck className="size-6 shrink-0 text-gold-600" aria-hidden />
                <div className="text-sm">
                  <p className="font-semibold text-ink-900">الدفع عند الاستلام</p>
                  <p className="text-ink-500">
                    ادفع كاش أو بالكارت عند الاستلام.{" "}
                    <Link href="/pages/returns" className="text-gold-700 underline-offset-2 hover:underline">
                      سياسة الاستبدال والاسترجاع
                    </Link>
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6" aria-labelledby="desc-title">
            <h2 id="desc-title" className="mb-3 text-lg font-bold">وصف المنتج</h2>
            <div className="space-y-3 text-[15px] leading-8 text-ink-700">
              {(p.description ?? "").split(/\n{2,}/).map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-gold-50 p-3 text-[13px] text-gold-800">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              الصور توضيحية، والمواصفات قد تختلف حسب دفعة الإنتاج. تأكد من التفاصيل مع فريق عاشور قبل الشراء.
            </p>
          </section>

          <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6" aria-labelledby="specs-title">
            <h2 id="specs-title" className="mb-3 text-lg font-bold">المواصفات</h2>
            <div className="space-y-5">
              {Object.entries(groups).map(([group, rows]) => (
                <div key={group}>
                  <h3 className="mb-1.5 text-sm font-bold text-gold-700">{group}</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {rows.map((s) => (
                        <tr key={s.id} className="border-b border-ink-100 last:border-0">
                          <th scope="row" className="w-2/5 py-2.5 pe-3 text-start font-medium text-ink-500">
                            {s.label}
                          </th>
                          <td className="py-2.5 font-medium text-ink-900">{s.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="cv-auto mt-10 space-y-10">
        <FaqSection className="container-page" title="أسئلة عن المنتج" faqs={productFaqs(settings, p)} />
        <ProductRail title="بيتشتري معاه غالبًا" products={boughtTogether} />
        <ProductRail title="منتجات مشابهة" products={related} href={category ? `/category/${category.slug}` : undefined} />
        <ProductRail title={parent ? `المزيد من ${parent.name_ar}` : "قد يعجبك أيضًا"} products={similar} href={parent ? `/category/${parent.slug}` : undefined} />
      </div>

      <StickyBuyBar payload={payload} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
    </div>
  );
}
