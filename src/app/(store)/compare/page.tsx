import type { Metadata } from "next";
import { CompareView } from "@/components/cart/saved-lists";
import { Breadcrumbs } from "@/components/ui/section";
import { getProductPool } from "@/lib/data/catalog";
import { brandLabel, stockOf } from "@/lib/product";

export const metadata: Metadata = { title: "مقارنة المنتجات", robots: { index: false } };
export const revalidate = 300;

/**
 * Specs for every product are small (a handful of attributes), so the page
 * ships a compact spec map for the whole catalogue and the client picks the
 * products saved in localStorage.
 */
export default async function ComparePage() {
  const pool = await getProductPool();
  const labelOrder = new Map<string, number>();
  const specs = pool.map((p) => {
    const map: Record<string, string> = {
      الماركة: brandLabel(p),
      الموديل: p.model ?? "—",
      القسم: p.category?.name_ar ?? "—",
      التوفر: stockOf(p).label,
    };
    for (const a of p.attributes) {
      map[a.label] = a.value;
      if (!labelOrder.has(a.label)) labelOrder.set(a.label, labelOrder.size);
    }
    return { productId: p.id, specs: map };
  });
  const labels = ["الماركة", "الموديل", "القسم", "التوفر", ...[...labelOrder.keys()]];

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "مقارنة المنتجات" }]} />
      <h1 className="mb-5 text-2xl font-bold sm:text-[28px]">مقارنة المنتجات</h1>
      <CompareView specs={specs} labels={labels} />
    </div>
  );
}
