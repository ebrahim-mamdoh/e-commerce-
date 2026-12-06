"use client";
import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { QuantityStepper } from "@/components/product/buy-box";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/section";
import { cartTotals, useCart, useHydrated } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export function shippingFor(subtotalAfterDiscount: number, fee: number, freeThreshold: number | null) {
  return freeThreshold != null && subtotalAfterDiscount >= freeThreshold ? 0 : fee;
}

/** Label for the delivery line: "free" only when a real free-delivery threshold was reached. */
export function shippingLabel(shipping: number, fee: number, freeThreshold: number | null) {
  if (shipping > 0) return formatPrice(shipping);
  return fee > 0 && freeThreshold != null ? "مجاني" : "يتحدد عند تأكيد الطلب";
}

export function CartView({ shippingFee, freeThreshold }: { shippingFee: number; freeThreshold: number | null }) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  if (!hydrated) return <div className="h-64 animate-pulse rounded-card bg-surface" />;

  if (!lines.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-7" />}
        title="سلتك فاضية"
        description="ابدأ التسوق واكتشف أحدث الأجهزة والعروض."
        action={
          <Link href="/" className={buttonClass()}>
            تسوق الآن
          </Link>
        }
      />
    );
  }

  const { subtotal, savings, count } = cartTotals(lines);
  const shipping = shippingFor(subtotal, shippingFee, freeThreshold);
  const remaining = freeThreshold != null && shippingFee > 0 ? Math.max(0, freeThreshold - subtotal) : 0;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section aria-label="المنتجات في السلة" className="rounded-card bg-surface ring-1 ring-ink-200/60">
        <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 sm:px-5">
          <p className="text-sm text-ink-500">
            <span className="num font-bold text-ink-900">{count}</span> قطعة
          </p>
          <button type="button" onClick={clear} className="text-sm text-ink-500 hover:text-festival-600">
            إفراغ السلة
          </button>
        </div>
        <ul className="divide-y divide-ink-100">
          {lines.map((l) => (
            <li key={l.productId} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
              <Link href={`/product/${l.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#f3f1ec] sm:size-24">
                <Image src={mediaUrl(l.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="96px" className="object-contain p-1.5" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {l.brand && <p className="text-xs text-gold-700">{l.brand}</p>}
                <Link href={`/product/${l.slug}`} className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink-900 hover:underline">
                  {l.name}
                </Link>
                {l.model && (
                  <p dir="ltr" className="text-end text-xs text-ink-400 sm:text-start">
                    {l.model}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                  <QuantityStepper value={l.quantity} onChange={(n) => setQuantity(l.productId, n)} max={l.maxQuantity} size="sm" />
                  <div className="text-end">
                    <p className="num font-bold text-ink-900">{formatPrice(l.price * l.quantity)}</p>
                    {l.quantity > 1 && <p className="num text-xs text-ink-400">{formatPrice(l.price)} للقطعة</p>}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(l.productId)}
                aria-label={`إزالة ${l.name}`}
                className="grid size-9 shrink-0 place-items-center self-start rounded-full text-ink-400 hover:bg-festival-100 hover:text-festival-600"
              >
                <Trash2 className="size-[18px]" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <aside className="space-y-3 lg:sticky lg:top-[140px]" aria-label="ملخص الطلب">
        <div className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
          <h2 className="mb-4 text-lg font-bold">ملخص الطلب</h2>
          <dl className="space-y-2.5 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-ink-500">المجموع</dt>
              <dd className="num font-semibold">{formatPrice(subtotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-festival-600">
                <dt>توفير الخصومات</dt>
                <dd className="num font-semibold">- {formatPrice(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">التوصيل (تقديري)</dt>
              <dd className="num font-semibold">{shippingLabel(shipping, shippingFee, freeThreshold)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-3 text-lg">
              <dt className="font-bold">الإجمالي</dt>
              <dd className="num font-bold">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-ink-400">أكواد الخصم بتتطبق في صفحة إتمام الطلب.</p>
          <Link href="/checkout" className={buttonClass({ size: "lg", className: "mt-4 w-full" })}>
            إتمام الطلب
          </Link>
          <Link href="/" className="mt-2 block text-center text-sm font-semibold text-gold-700 hover:underline">
            مواصلة التسوق
          </Link>
        </div>
        {remaining > 0 && (
          <p className="flex items-center gap-2 rounded-card bg-gold-50 p-3.5 text-sm text-gold-800 ring-1 ring-gold-300/60">
            <Truck className="size-5 shrink-0" aria-hidden />
            <span>
              أضف بـ <span className="num font-bold">{formatPrice(remaining)}</span> كمان واحصل على توصيل مجاني.
            </span>
          </p>
        )}
      </aside>
    </div>
  );
}
