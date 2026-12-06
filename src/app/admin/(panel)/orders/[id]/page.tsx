import type { Metadata } from "next";
import { mediaUrl } from "@/lib/media";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderNotes, OrderStatusControl, PaymentStatusSelect } from "@/components/admin/order-controls";
import { Badge, PageHeader, Panel } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { ORDER_FLOW, ORDER_STATUS, PAYMENT_METHOD, addressLine } from "@/lib/orders";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/lib/types";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "تفاصيل الطلب" };
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Addr = { governorate?: string; city?: string; street?: string; building?: string; floor?: string; notes?: string };

export default async function AdminOrder({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase } = await requireStaff();
  const { data: o } = await supabase
    .from("orders")
    .select("*, items:order_items(id, product_id, product_name, product_model, image_url, unit_price, quantity, line_total), history:order_status_history(id, status, note, created_at)")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();

  const status = o.status as OrderStatus;
  const addr = o.shipping_address as Addr;
  const history = [...(o.history as { id: string; status: OrderStatus; note: string | null; created_at: string }[])].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const items = o.items as { id: string; product_id: string | null; product_name: string; product_model: string | null; image_url: string | null; unit_price: number; quantity: number; line_total: number }[];
  const stepIndex = ORDER_FLOW.indexOf(status);
  const phoneDigits = String(o.customer_phone).replace(/\D/g, "");

  return (
    <div>
      <PageHeader
        title={`طلب ${o.order_number}`}
        back={{ href: "/admin/orders", label: "الطلبات" }}
        description={formatDateTime(o.created_at)}
        actions={
          <>
            {o.is_demo && <Badge tone="warning">طلب تجريبي — ليس بيعًا حقيقيًا</Badge>}
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${ORDER_STATUS[status].className}`}>{ORDER_STATUS[status].label}</span>
          </>
        }
      />

      {stepIndex >= 0 && (
        <ol className="mb-5 grid grid-cols-5 gap-1 rounded-xl bg-white p-3 text-center text-xs shadow-card ring-1 ring-ink-200/70">
          {ORDER_FLOW.map((s, i) => (
            <li key={s} className={cn("rounded-lg py-2 font-semibold", i <= stepIndex ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-400")}>{ORDER_STATUS[s].label}</li>
          ))}
        </ol>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Panel title={`المنتجات (${items.length})`} bodyClassName="p-0">
            <ul className="divide-y divide-ink-100">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                    {it.image_url && <Image src={mediaUrl(it.image_url)!} alt="" fill sizes="56px" className="object-contain p-1" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    {it.product_id ? (
                      <Link href={`/admin/products/${it.product_id}`} className="line-clamp-2 font-semibold hover:text-gold-700">{it.product_name}</Link>
                    ) : (
                      <p className="line-clamp-2 font-semibold">{it.product_name}</p>
                    )}
                    <p className="text-xs text-ink-400">
                      {it.product_model && <span dir="ltr">{it.product_model} · </span>}
                      <span className="num">{formatPrice(it.unit_price)}</span> × <span className="num">{it.quantity}</span>
                    </p>
                  </div>
                  <p className="num shrink-0 font-semibold">{formatPrice(it.line_total)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-ink-100 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">المجموع الفرعي</dt><dd className="num">{formatPrice(o.subtotal)}</dd></div>
              {Number(o.discount_total) > 0 && (
                <div className="flex justify-between text-success-600"><dt>الخصم {o.coupon_code && <span dir="ltr">({o.coupon_code})</span>}</dt><dd className="num">- {formatPrice(o.discount_total)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-ink-500">الشحن</dt><dd className="num">{Number(o.shipping_fee) ? formatPrice(o.shipping_fee) : "لم تُضف رسوم — تُحدد عند التأكيد"}</dd></div>
              <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold"><dt>الإجمالي</dt><dd className="num">{formatPrice(o.total)}</dd></div>
            </dl>
          </Panel>

          <Panel title="سجل الطلب">
            <ol className="relative space-y-4 border-s-2 border-ink-100 ps-5">
              {history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -start-[27px] top-1 size-3 rounded-full bg-gold-500 ring-4 ring-white" />
                  <p className="text-sm font-semibold">{ORDER_STATUS[h.status].label}</p>
                  {h.note && <p className="mt-0.5 text-sm text-ink-600">{h.note}</p>}
                  <p className="mt-0.5 text-xs text-ink-400">{formatDateTime(h.created_at)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="تحديث الحالة">
            <OrderStatusControl key={status} orderId={o.id} current={status} />
          </Panel>
          <Panel title="العميل">
            <dl className="space-y-2 text-sm">
              <div><dt className="text-xs text-ink-400">الاسم</dt><dd className="font-semibold">{o.customer_name}</dd></div>
              <div>
                <dt className="text-xs text-ink-400">الموبايل</dt>
                <dd className="flex flex-wrap items-center gap-3">
                  <a href={`tel:${phoneDigits}`} dir="ltr" className="num font-semibold hover:text-gold-700">{o.customer_phone}</a>
                  <a href={`https://wa.me/2${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-success-600 hover:underline">واتساب</a>
                </dd>
              </div>
              {o.customer_email && <div><dt className="text-xs text-ink-400">البريد</dt><dd dir="ltr" className="text-start">{o.customer_email}</dd></div>}
              <div><dt className="text-xs text-ink-400">العنوان</dt><dd>{addressLine(addr)}</dd></div>
              {addr?.notes && <div><dt className="text-xs text-ink-400">علامة مميزة</dt><dd>{addr.notes}</dd></div>}
              {o.customer_notes && (
                <div className="rounded-lg bg-gold-50 p-2.5"><dt className="text-xs text-gold-800">ملاحظات العميل</dt><dd className="whitespace-pre-line">{o.customer_notes}</dd></div>
              )}
            </dl>
          </Panel>
          <Panel title="الدفع">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span>{PAYMENT_METHOD[o.payment_method as PaymentMethod]}</span>
              <PaymentStatusSelect orderId={o.id} current={o.payment_status as PaymentStatus} />
            </div>
            <p className="mt-2 text-xs text-ink-400">الدفع عند الاستلام يتحول لـ «مدفوع» تلقائيًا عند تغيير الحالة لـ «تم التوصيل».</p>
          </Panel>
          <Panel title="ملاحظات داخلية">
            <OrderNotes orderId={o.id} initial={o.admin_notes ?? ""} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
