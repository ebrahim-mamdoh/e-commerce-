"use client";
import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Info, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { useCart } from "@/lib/store";
import { toLine, type CartPayload } from "@/lib/product";
import { cn, formatPrice } from "@/lib/utils";

type Item = { optional: boolean; quantity: number; payload: CartPayload; category: string };

export function BridalBuilder({ pkg, items }: { pkg: { slug: string; name: string; packagePrice: number | null }; items: Item[] }) {
  const router = useRouter();
  const addBundle = useCart((s) => s.addBundle);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(items.filter((i) => i.payload.maxQuantity > 0).map((i) => i.payload.productId)));

  const { total, full, chosen, complete } = useMemo(() => {
    const chosenItems = items.filter((i) => selected.has(i.payload.productId));
    const sum = chosenItems.reduce((s, i) => s + i.payload.price * i.quantity, 0);
    const fullSum = items.reduce((s, i) => s + i.payload.price * i.quantity, 0);
    return { total: sum, full: fullSum, chosen: chosenItems, complete: chosenItems.length === items.length };
  }, [items, selected]);

  const toggle = (id: string, optional: boolean) => {
    if (!optional) return;
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const addToCart = (go: boolean) => {
    const available = chosen.filter((i) => i.payload.maxQuantity > 0);
    if (!available.length) return;
    addBundle({ slug: pkg.slug, name: pkg.name }, available.map((i) => toLine(i.payload)));
    toast.success(`تمت إضافة ${available.length} منتج من ${pkg.name} للسلة`);
    if (go) router.push("/cart");
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-label="منتجات الباقة">
        <p className="mb-3 text-sm text-ink-500">المنتجات الأساسية ثابتة في الباقة، وتقدري تشيلي أو ترجعي أي منتج اختياري.</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((i) => {
            const on = selected.has(i.payload.productId);
            const out = i.payload.maxQuantity <= 0;
            return (
              <li key={i.payload.productId}>
                <div className={cn("flex h-full gap-3 rounded-card bg-surface p-3 ring-1 transition-colors", on ? "ring-gold-500" : "ring-ink-200/60 opacity-70")}>
                  <Link href={`/product/${i.payload.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#f3f1ec]">
                    <Image src={mediaUrl(i.payload.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="96px" className="object-contain p-1.5" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-xs text-ink-500">{i.category}</p>
                    <Link href={`/product/${i.payload.slug}`} className="line-clamp-2 text-sm font-semibold text-ink-900 hover:underline">
                      {i.payload.name}
                    </Link>
                    <p className="num mt-1 font-bold">{formatPrice(i.payload.price)}</p>
                    <div className="mt-auto pt-2">
                      {out ? (
                        <span className="text-xs text-ink-400">غير متوفر حاليًا</span>
                      ) : i.optional ? (
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                          <input type="checkbox" checked={on} onChange={() => toggle(i.payload.productId, true)} className="size-[18px] accent-ink-900" />
                          {on ? "ضمن الباقة" : "مستبعد"} <span className="text-xs text-ink-400">(اختياري)</span>
                        </label>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700">
                          <Check className="size-3.5" aria-hidden /> أساسي في الباقة
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 lg:sticky lg:top-[140px]" aria-label="إجمالي الباقة">
        <h2 className="text-lg font-bold">إجمالي باقتك</h2>
        <dl className="mt-3 space-y-2 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-ink-500">عدد المنتجات</dt>
            <dd className="num font-semibold">
              {chosen.length} / {items.length}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">إجمالي أسعار المنتجات</dt>
            <dd className="num font-semibold">{formatPrice(total)}</dd>
          </div>
          {pkg.packagePrice != null && (
            <div className="flex justify-between">
              <dt className="text-ink-500">سعر الباقة كاملة (استرشادي)</dt>
              <dd className="num font-semibold text-gold-700">{formatPrice(pkg.packagePrice)}</dd>
            </div>
          )}
        </dl>
        {pkg.packagePrice != null && complete && full > pkg.packagePrice && (
          <p className="mt-3 rounded-lg bg-success-100 p-2.5 text-sm text-success-600">
            الباقة كاملة بتوفر حوالي <span className="num font-bold">{formatPrice(full - pkg.packagePrice)}</span> عن شراء المنتجات منفصلة.
          </p>
        )}
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-ink-500">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          السلة بتحسب أسعار المنتجات منفصلة؛ سعر الباقة وأي خصم إضافي بيتأكد مع فريق المبيعات عند تأكيد الطلب.
        </p>
        <button type="button" onClick={() => addToCart(true)} disabled={!chosen.length} className={buttonClass({ size: "lg", className: "mt-4 w-full" })}>
          <ShoppingCart className="size-5" aria-hidden />
          أضيفي الباقة للسلة
        </button>
        <button type="button" onClick={() => addToCart(false)} disabled={!chosen.length} className={buttonClass({ variant: "outline", className: "mt-2 w-full" })}>
          أضيفي وكمّلي التسوق
        </button>
      </aside>
    </div>
  );
}
