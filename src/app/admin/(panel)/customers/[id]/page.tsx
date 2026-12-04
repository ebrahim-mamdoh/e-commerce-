import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerNotes } from "@/components/admin/customer-notes";
import { Badge, PageHeader, Panel, Table, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { ORDER_STATUS } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "بيانات العميل" };
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminCustomer({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase } = await requireStaff();
  const { data: c } = await supabase.from("customers").select("*, orders(id, order_number, status, total, created_at, is_demo)").eq("id", id).maybeSingle();
  if (!c) notFound();
  const orders = [...(c.orders as { id: string; order_number: string; status: OrderStatus; total: number; created_at: string; is_demo: boolean }[])].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const spent = orders.filter((o) => o.status !== "cancelled" && o.status !== "returned").reduce((s, o) => s + Number(o.total), 0);
  return (
    <div>
      <PageHeader title={c.full_name} back={{ href: "/admin/customers", label: "العملاء" }} actions={c.is_demo ? <Badge tone="warning">بيانات تجريبية</Badge> : undefined} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title={`الطلبات (${orders.length})`} bodyClassName="p-0">
          <Table>
            <thead>
              <tr>
                <th className={th}>رقم الطلب</th>
                <th className={th}>الحالة</th>
                <th className={th}>الإجمالي</th>
                <th className={th}>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className={td}><Link href={`/admin/orders/${o.id}`} dir="ltr" className="num font-semibold hover:text-gold-700">{o.order_number}</Link></td>
                  <td className={td}><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS[o.status].className}`}>{ORDER_STATUS[o.status].label}</span></td>
                  <td className={`${td} num`}>{formatPrice(o.total)}</td>
                  <td className={`${td} text-ink-500`}>{formatDateTime(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <div className="space-y-5">
          <Panel title="البيانات">
            <dl className="space-y-2 text-sm">
              <div><dt className="text-xs text-ink-400">الموبايل</dt><dd dir="ltr" className="num text-start font-semibold">{c.phone}</dd></div>
              {c.email && <div><dt className="text-xs text-ink-400">البريد</dt><dd dir="ltr" className="text-start">{c.email}</dd></div>}
              <div><dt className="text-xs text-ink-400">المنطقة</dt><dd>{[c.city, c.governorate].filter(Boolean).join("، ") || "—"}</dd></div>
              <div><dt className="text-xs text-ink-400">إجمالي المشتريات</dt><dd className="num font-bold">{formatPrice(spent)}</dd></div>
              <div><dt className="text-xs text-ink-400">نوع الحساب</dt><dd>{c.user_id ? "حساب مسجل على الموقع" : "طلب بدون تسجيل"}</dd></div>
            </dl>
          </Panel>
          <Panel title="ملاحظات">
            <CustomerNotes id={c.id} initial={c.notes ?? ""} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
