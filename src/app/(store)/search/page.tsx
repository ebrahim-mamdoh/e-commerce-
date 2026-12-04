import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ListingView } from "@/components/listing/listing-view";
import { Breadcrumbs, EmptyState } from "@/components/ui/section";
import { getProductsByIds, searchProductIds } from "@/lib/data/catalog";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const { q } = await searchParams;
  const term = (Array.isArray(q) ? q[0] : q)?.trim();
  return { title: term ? `نتائج البحث عن "${term}"` : "البحث", robots: { index: false, follow: true } };
}

const SUGGESTIONS = ["ثلاجة", "غسالة", "تكييف", "شاشة", "بوتاجاز", "قلاية هوائية", "سامسونج", "توشيبا"];

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const ids = q.length >= 2 ? await searchProductIds(q, 120) : [];
  const products = await getProductsByIds(ids);

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "البحث" }]} />
      <h1 className="mb-5 text-2xl font-bold sm:text-[28px]">{q ? <>نتائج البحث عن &quot;{q}&quot;</> : "ابحث في عاشور"}</h1>
      {products.length ? (
        <ListingView pool={products} searchParams={sp} basePath="/search" keepOrder emptyTitle="مفيش نتائج بالفلاتر دي" />
      ) : (
        <EmptyState
          icon={<Search className="size-7" />}
          title={q ? "مفيش نتائج مطابقة" : "اكتب اسم المنتج أو الماركة أو الموديل"}
          description="جرّب كلمة أبسط أو تصفح الأقسام. ممكن كمان تبحث بالإنجليزي أو برقم الموديل."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="rounded-full bg-ink-100 px-3.5 py-1.5 text-sm hover:bg-gold-100">
                  {s}
                </Link>
              ))}
            </div>
          }
        />
      )}
    </div>
  );
}
