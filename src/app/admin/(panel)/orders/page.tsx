import type { Metadata } from "next";
import Link from "next/link";
import { Badge, PageHeader, Pager, Panel, Table, inputCls, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/orders";
import type { OrderStatus, PaymentMethod } from "@/lib/types";
import { cn, formatDateTime, formatNumber, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "الطلبات" };
export const dynamic = "force-dynamic";
const PER_PAGE = 25;

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const q = one("q").trim().slice(0, 40);
  const status = one("status") as OrderStatus | "";
  const demo = one("demo");
  const page = Math.max(1, Number(one("page")) || 1);
  const { supabase } = await requireStaff();

  let query = supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_phone, status, payment_method, total, created_at, is_demo, shipping_address, order_items(count)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (status && status in ORDER_STATUS) query = query.eq("status", status);
  if (demo === "0") query = query.eq("is_demo", false);
  if (demo === "1") query = query.eq("is_demo", true);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`order_number.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_phone.ilike.%${safe}%`);
  }
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const href = (p: number, over: Record<string, string> = {}) => {
    const u = new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(demo && { demo }), ...(p > 1 && { page: String(p) }), ...over });
    for (const [k, v] of [...u]) if (!v) u.delete(k);
    return `/admin/orders${u.size ? `?${u}` : ""}`;
  };

  return (
    <div>
      <PageHeader title="الطلبات" description={`${formatNumber(count ?? 0)} طلب`} />
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {([["", "الكل"], ...Object.entries(ORDER_STATUS).map(([k, v]) => [k, v.label])] as [string, string][]).map(([k, label]) => (
          <Link key={k || "all"} href={href(1, { status: k })} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1", status === k ? "bg-ink-900 text-white ring-ink-900" : "bg-white text-ink-700 ring-ink-200 hover:ring-ink-900")}>
            {label}
          </Link>
        ))}
      </div>
      <Panel bodyClassName="p-0">
        <form className="flex flex-wrap gap-2 border-b border-ink-100 p-4" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="رقم الطلب أو اسم العميل أو الموبايل" className={cn(inputCls, "sm:w-72")} />
          <select name="demo" defaultValue={demo} className={cn(inputCls, "sm:w-44")} aria-label="نوع الطلب">
            <option value="">كل الطلبات</option>
            <option value="0">طلبات حقيقية فقط</option>
            <option value="1">طلبات تجريبية فقط</option>
          </select>
          <button type="submit" className="h-10 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white">بحث</button>
        </form>
        <Table>
          <thead>
            <tr>
              <th className={th}>رقم الطلب</th>
              <th className={th}>العميل</th>
              <th className={th}>المحافظة</th>
              <th className={th}>الدفع</th>
              <th className={th}>الحالة</th>
              <th className={th}>الإجمالي</th>
              <th className={th}>التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((o) => (
              <tr key={o.id} className="hover:bg-ink-100/40">
                <td className={td}>
                  <Link href={`/admin/orders/${o.id}`} dir="ltr" className="num font-semibold text-ink-900 hover:text-gold-700">{o.order_number}</Link>
                  {o.is_demo && <Badge tone="warning" className="ms-2">تجريبي</Badge>}
                </td>
                <td className={td}>
                  <p>{o.customer_name}</p>
                  <p className="num text-xs text-ink-400" dir="ltr">{o.customer_phone}</p>
                </td>
                <td className={`${td} text-ink-600`}>{(o.shipping_address as { governorate?: string })?.governorate ?? "—"}</td>
                <td className={`${td} text-ink-600`}>{PAYMENT_METHOD[o.payment_method as PaymentMethod]}</td>
                <td className={td}><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS[o.status as OrderStatus].className}`}>{ORDER_STATUS[o.status as OrderStatus].label}</span></td>
                <td className={`${td} num font-semibold`}>
                  {formatPrice(o.total)}
                  <span className="block text-xs font-normal text-ink-400">{(o.order_items as unknown as { count: number }[])[0]?.count ?? 0} صنف</span>
                </td>
                <td className={`${td} text-ink-500`}>{formatDateTime(o.created_at)}</td>
              </tr>
            ))}
            {!data?.length && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-ink-500">لا توجد طلبات.</td>
              </tr>
            )}
          </tbody>
        </Table>
        <Pager page={page} pages={pages} href={(p) => href(p)} />
      </Panel>
    </div>
  );
}
