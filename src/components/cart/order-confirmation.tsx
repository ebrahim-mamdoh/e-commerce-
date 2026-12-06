"use client";
import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { CircleCheck, Info } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

type Stored = {
  order_number: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  is_demo: boolean;
  payment_method: string;
  lines: { name: string; quantity: number; price: number; image: string | null }[];
};

const PAY: Record<string, string> = { cod: "الدفع كاش عند الاستلام", card_on_delivery: "الدفع بالكارت عند الاستلام" };

const noopSubscribe = () => () => {};
const readLastOrder = () => sessionStorage.getItem("ashour-last-order");

export function OrderConfirmation({ orderNumber }: { orderNumber: string }) {
  const raw = useSyncExternalStore(noopSubscribe, readLastOrder, () => null);
  const order = useMemo(() => {
    try {
      const parsed = raw ? (JSON.parse(raw) as Stored) : null;
      return parsed?.order_number === orderNumber ? parsed : null;
    } catch {
      return null;
    }
  }, [raw, orderNumber]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-card bg-surface p-6 text-center ring-1 ring-ink-200/60 sm:p-10">
        <CircleCheck className="mx-auto size-16 text-success-600" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">شكرًا! تم استلام طلبك</h1>
        {orderNumber && (
          <p className="mt-2 text-ink-500">
            رقم الطلب: <span dir="ltr" className="num font-bold text-ink-900">{orderNumber}</span>
          </p>
        )}
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-7 text-ink-600">
          فريق عاشور هيتواصل معاك على رقم الموبايل لتأكيد الطلب والسعر النهائي وتحديد موعد التوصيل المناسب.
        </p>
        {order?.is_demo && (
          <p className="mx-auto mt-4 flex max-w-md items-start gap-2 rounded-xl bg-warning-100 p-3 text-start text-sm text-warning-600">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            ده طلب تجريبي (الموقع في وضع العرض) ولن يتم تنفيذه أو تحصيل أي مبلغ.
          </p>
        )}
      </div>

      {order && (
        <div className="mt-4 rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
          <h2 className="mb-3 font-bold">ملخص الطلب</h2>
          <ul className="space-y-3">
            {order.lines.map((l) => (
              <li key={l.name} className="flex items-center gap-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                  <Image src={mediaUrl(l.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="48px" className="object-contain p-1" />
                </span>
                <span className="flex-1 text-sm">
                  {l.name} <span className="num text-ink-400">× {l.quantity}</span>
                </span>
                <span className="num text-sm font-semibold">{formatPrice(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-ink-100 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">المجموع</dt><dd className="num">{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-success-600"><dt>الخصم</dt><dd className="num">- {formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ink-500">التوصيل</dt><dd className="num">{order.shipping ? formatPrice(order.shipping) : "يتحدد عند التأكيد"}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>الإجمالي</dt><dd className="num">{formatPrice(order.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">طريقة الدفع</dt><dd>{PAY[order.payment_method] ?? order.payment_method}</dd></div>
          </dl>
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass()}>
          مواصلة التسوق
        </Link>
        <Link href="/account/orders" className={buttonClass({ variant: "outline" })}>
          طلباتي
        </Link>
      </div>
    </div>
  );
}
