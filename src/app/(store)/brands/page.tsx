import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/section";
import { getBrands, getProductPool } from "@/lib/data/catalog";

export const revalidate = 300;
export const metadata: Metadata = pageMeta({ ownImage: true,
  title: "الماركات",
  description: "تسوق حسب الماركة — أشهر ماركات الأجهزة الكهربائية والأدوات المنزلية في عاشور.",
  path: "/brands",
});

export default async function BrandsPage() {
  const [brands, pool] = await Promise.all([getBrands(), getProductPool()]);
  const count = (id: string) => pool.filter((p) => p.brand_id === id).length;
  const list = brands.map((b) => ({ ...b, n: count(b.id) })).filter((b) => b.n > 0);
  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "الماركات" }]} />
      <h1 className="text-2xl font-bold sm:text-[32px]">الماركات</h1>
      <p className="mt-1 text-ink-500">ماركات عالمية ومصرية متاحة في عاشور. أسماء وعلامات الماركات ملك لأصحابها.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((b) => (
          <li key={b.id}>
            <Link href={`/brand/${b.slug}`} className="flex h-full flex-col items-center justify-center rounded-card bg-surface px-3 py-6 text-center ring-1 ring-ink-200/60 transition-shadow hover:shadow-lift">
              <span dir="ltr" className="text-xl font-bold tracking-wide text-ink-900">{b.name}</span>
              {b.name_ar && <span className="mt-1 text-sm text-ink-500">{b.name_ar}</span>}
              <span className="num mt-3 rounded-full bg-ink-100 px-2.5 py-0.5 text-xs text-ink-600">{b.n} منتج</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
