import type { Metadata } from "next";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ORDER_FLOW, ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, addressLine } from "@/lib/orders";
import type { Order, OrderItem, OrderStatus } from "@/lib/types";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "تفاصيل الطلب", robots: { index: false } };

export default async function OrderDetailPage({ params }: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, items:order_items(*), history:order_status_history(status, note, created_at)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const order = data as Order & { items: OrderItem[]; history: { status: OrderStatus; note: string | null; created_at: string }[] };
  const history = [...order.history].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const stepIndex = ORDER_FLOW.indexOf(order.status);
  const st = ORDER_STATUS[order.status];

  return (
    <div className="space-y-5">
      <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">
              طلب <span dir="ltr" className="num">{order.order_number}</span>
            </h1>
            <p className="text-sm text-ink-500">{formatDateTime(order.created_at)}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${st.className}`}>{st.label}</span>
        </div>
        {order.is_demo && <p className="mt-3 rounded-lg bg-warning-100 p-2.5 text-sm text-warning-600">طلب تجريبي — لن يتم تنفيذه.</p>}
        {stepIndex >= 0 && (
          <ol className="mt-6 grid grid-cols-5 gap-1 text-center text-[11px] sm:text-xs">
            {ORDER_FLOW.map((s, i) => (
              <li key={s} className="flex flex-col items-center gap-1.5">
                <span className={cn("grid size-8 place-items-center rounded-full", i <= stepIndex ? "bg-success-600 text-white" : "bg-ink-100 text-ink-400")}>
                  {i <= stepIndex ? <Check className="size-4" /> : <span className="num">{i + 1}</span>}
                </span>
                <span className={i <= stepIndex ? "font-semibold text-ink-900" : "text-ink-400"}>{ORDER_STATUS[s].label}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
        <h2 className="mb-3 font-bold">المنتجات</h2>
        <ul className="divide-y divide-ink-100">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                <Image src={mediaUrl(i.image_url) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="56px" className="object-contain p-1" />
              </span>
              <span className="flex-1 text-sm">
                {i.product_name}
                <span className="num block text-xs text-ink-400">
                  {formatPrice(i.unit_price)} × {i.quantity}
                </span>
              </span>
              <span className="num font-semibold">{formatPrice(i.line_total)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-ink-100 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-ink-500">المجموع</dt><dd className="num">{formatPrice(order.subtotal)}</dd></div>
          {Number(order.discount_total) > 0 && <div className="flex justify-between text-success-600"><dt>الخصم {order.coupon_code && `(${order.coupon_code})`}</dt><dd className="num">- {formatPrice(order.discount_total)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-500">التوصيل</dt><dd className="num">{Number(order.shipping_fee) ? formatPrice(order.shipping_fee) : "يتحدد عند التأكيد"}</dd></div>
          <div className="flex justify-between text-base font-bold"><dt>الإجمالي</dt><dd className="num">{formatPrice(order.total)}</dd></div>
        </dl>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
          <h2 className="mb-2 font-bold">التوصيل والدفع</h2>
          <p className="text-sm text-ink-700">{order.customer_name} — <span dir="ltr">{order.customer_phone}</span></p>
          <p className="mt-1 text-sm text-ink-700">{addressLine(order.shipping_address)}</p>
          <p className="mt-3 text-sm text-ink-500">
            {PAYMENT_METHOD[order.payment_method]} — {PAYMENT_STATUS[order.payment_status]}
          </p>
        </section>
        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
          <h2 className="mb-2 font-bold">سجل الطلب</h2>
          <ol className="space-y-2 text-sm">
            {history.map((h, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span>
                  {ORDER_STATUS[h.status].label}
                  {h.note && <span className="block text-xs text-ink-500">{h.note}</span>}
                </span>
                <span className="shrink-0 text-xs text-ink-400">{formatDateTime(h.created_at)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <Link href="/account/orders" className="inline-block text-sm font-semibold text-gold-700 hover:underline">
        → رجوع لكل الطلبات
      </Link>
    </div>
  );
}
