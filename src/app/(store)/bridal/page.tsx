import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { CircleCheck, Gem } from "lucide-react";
import { BridalCard } from "@/components/home/blocks";
import { Breadcrumbs } from "@/components/ui/section";
import { getBridalPackages } from "@/lib/data/catalog";

export const revalidate = 300;
export const metadata: Metadata = pageMeta({ ownImage: true,
  title: "جهاز العروسة — باقات جاهزة قابلة للتعديل",
  description: "جهّزي بيتك من مكان واحد: باقات جهاز العروسة من عاشور بأجهزة كهربائية وأدوات منزلية من ماركات موثوقة، وتقدري تعدّلي الباقة على ميزانيتك.",
  path: "/bridal",
});

const STEPS = [
  ["اختاري الباقة", "ابدئي بالباقة الأقرب لاحتياجك وميزانيتك."],
  ["عدّلي على ذوقك", "شيلي الأجهزة الاختيارية أو ضيفي غيرها من المتجر."],
  ["أكدي الطلب", "فريق عاشور يتواصل معاكي لتأكيد الأسعار ومواعيد التوصيل والتركيب."],
];

export default async function BridalPage() {
  const packages = await getBridalPackages();
  return (
    <div className="pb-6">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "جهاز العروسة" }]} />
      </div>
      <section className="bg-gradient-to-b from-gold-100 to-canvas">
        <div className="container-page grid items-center gap-6 py-8 md:grid-cols-[1.2fr_1fr] md:py-12">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-sm font-semibold text-gold-800">
              <Gem className="size-4" aria-hidden />
              جهاز العروسة من عاشور
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-ink-900 sm:text-[44px]">بيتك الجديد كامل من مكان واحد</h1>
            <p className="mt-3 max-w-xl text-lg leading-8 text-ink-600">
              باقات جاهزة بتجمع الأجهزة الكبيرة والصغيرة والأدوات المنزلية، وتقدري تعدّلي فيها براحتك. ومعاكي فريق عاشور بخبرة أكتر من 50 سنة في تجهيز البيوت.
            </p>
          </div>
          <ol className="grid gap-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-3 rounded-card bg-white/80 p-4 ring-1 ring-gold-300/60">
                <span className="num grid size-9 shrink-0 place-items-center rounded-full bg-ink-900 font-bold text-gold-300">{i + 1}</span>
                <div>
                  <p className="font-bold text-ink-900">{t}</p>
                  <p className="text-sm text-ink-600">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="container-page mt-8">
        <h2 className="mb-4 text-xl font-bold sm:text-2xl">اختاري باقتك</h2>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <li key={p.id}>
              <BridalCard pkg={p} featured={p.tier === "complete"} />
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-card bg-surface p-6 ring-1 ring-ink-200/60">
          <h2 className="text-lg font-bold">عايزة باقة مخصوص؟</h2>
          <ul className="mt-3 grid gap-2 text-[15px] text-ink-700 sm:grid-cols-2">
            {["ابدئي بأي باقة وشيلي اللي مش محتاجاه", "ضيفي أي منتج من المتجر للسلة", "اكتبي ملاحظاتك في صفحة إتمام الطلب", "فريقنا يراجع معاكي الطلب قبل التأكيد"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CircleCheck className="size-[18px] text-success-600" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <Link href="/category/large-appliances" className="mt-4 inline-block text-sm font-semibold text-gold-700 hover:underline">
            تصفحي الأجهزة الكبيرة ←
          </Link>
        </div>
      </div>
    </div>
  );
}
