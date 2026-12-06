"use client";
import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingCart, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/section";
import { Price } from "@/components/product/price";
import { useCompare, useHydrated, useWishlist } from "@/lib/store";

export function WishlistView() {
  const hydrated = useHydrated();
  const items = useWishlist((s) => s.items);
  const remove = useWishlist((s) => s.remove);
  if (!hydrated) return <div className="h-64 animate-pulse rounded-card bg-surface" />;
  if (!items.length)
    return (
      <EmptyState
        icon={<Heart className="size-7" />}
        title="قائمة المفضلة فاضية"
        description="اضغط على القلب في أي منتج عشان تحفظه هنا وترجعله بعدين."
        action={<Link href="/" className={buttonClass()}>تصفح المنتجات</Link>}
      />
    );
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((i) => (
        <li key={i.productId} className="relative flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-ink-200/60">
          <button type="button" onClick={() => remove(i.productId)} aria-label={`إزالة ${i.name}`} className="absolute end-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-white text-ink-500 shadow-sm hover:text-festival-600">
            <X className="size-4" />
          </button>
          <Link href={`/product/${i.slug}`} className="relative aspect-square bg-[#f3f1ec]">
            <Image src={mediaUrl(i.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="(min-width: 1024px) 18vw, 45vw" className="object-contain p-3" />
          </Link>
          <div className="flex flex-1 flex-col gap-1 p-3">
            {i.brand && <p className="text-xs text-gold-700">{i.brand}</p>}
            <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-semibold hover:underline">
              {i.name}
            </Link>
            <Price price={i.price} compareAt={i.compareAt} size="sm" className="mt-auto pt-1" />
            <Link href={`/product/${i.slug}`} className={buttonClass({ size: "sm", className: "mt-2 w-full" })}>
              <ShoppingCart className="size-4" aria-hidden />
              عرض المنتج
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

type CompareRow = { productId: string; specs: Record<string, string> };

export function CompareView({ specs, labels }: { specs: CompareRow[]; labels: string[] }) {
  const hydrated = useHydrated();
  const items = useCompare((s) => s.items);
  const remove = useCompare((s) => s.remove);
  const clear = useCompare((s) => s.clear);
  if (!hydrated) return <div className="h-64 animate-pulse rounded-card bg-surface" />;
  if (!items.length)
    return (
      <EmptyState
        icon={<GitCompareArrows className="size-7" />}
        title="مفيش منتجات للمقارنة"
        description="أضف لحد 4 منتجات من نفس النوع للمقارنة بين المواصفات والأسعار."
        action={<Link href="/" className={buttonClass()}>تصفح المنتجات</Link>}
      />
    );
  const byId = new Map(specs.map((s) => [s.productId, s.specs]));
  const missing = items.some((i) => !byId.has(i.productId));
  const rows = labels.filter((label) => items.some((i) => byId.get(i.productId)?.[label]));
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => {
            clear();
            toast("تم مسح المقارنة");
          }}
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-festival-600"
        >
          <Trash2 className="size-4" aria-hidden />
          مسح الكل
        </button>
      </div>
      {missing && <p className="mb-3 text-sm text-ink-500">جارٍ تحميل المواصفات... حدّث الصفحة لو المواصفات ما ظهرتش.</p>}
      <div className="overflow-x-auto rounded-card bg-surface ring-1 ring-ink-200/60">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className="w-40 p-3 text-start align-bottom text-ink-500">المنتج</th>
              {items.map((i) => (
                <th key={i.productId} scope="col" className="p-3 align-top">
                  <div className="relative flex flex-col items-center gap-2 text-center">
                    <button type="button" onClick={() => remove(i.productId)} aria-label={`إزالة ${i.name}`} className="absolute -end-1 -top-1 grid size-7 place-items-center rounded-full bg-ink-100 text-ink-500 hover:text-festival-600">
                      <X className="size-3.5" />
                    </button>
                    <Link href={`/product/${i.slug}`} className="relative size-28 overflow-hidden rounded-xl bg-[#f3f1ec]">
                      <Image src={mediaUrl(i.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="112px" className="object-contain p-2" />
                    </Link>
                    <Link href={`/product/${i.slug}`} className="line-clamp-2 font-semibold text-ink-900 hover:underline">
                      {i.name}
                    </Link>
                    <Price price={i.price} compareAt={i.compareAt} size="sm" className="justify-center" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((label) => {
              const values = items.map((i) => byId.get(i.productId)?.[label] ?? "—");
              const differs = new Set(values).size > 1;
              return (
                <tr key={label} className="border-t border-ink-100">
                  <th scope="row" className="p-3 text-start font-medium text-ink-500">{label}</th>
                  {values.map((v, idx) => (
                    <td key={idx} className={`p-3 text-center ${differs ? "font-semibold text-ink-900" : "text-ink-700"}`}>{v}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
