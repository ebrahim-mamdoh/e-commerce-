import Link from "next/link";
import { Banknote, Boxes, Package, ShoppingCart, TriangleAlert } from "lucide-react";
import { SalesChart } from "@/components/admin/sales-chart";
import { Badge, PageHeader, Panel, Stat, Table, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { getSettings } from "@/lib/data/catalog";
import { ORDER_STATUS } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Metrics = {
  revenue_total: number;
  revenue_30d: number;
  orders_total: number;
  orders_pending: number;
  products_total: number;
  products_published: number;
  customers_total: number;
  low_stock: number;
  demo_orders: number;
  sales_by_day: { day: string; total: number; orders: number }[];
  top_products: { name: string; qty: number; revenue: number }[];
  status_breakdown: Record<string, number>;
};

export default async function AdminDashboard() {
  const { supabase, name } = await requireStaff();
  const [{ data: m }, { data: recent }, { data: low }, settings] = await Promise.all([
    supabase.rpc("admin_dashboard_metrics"),
    supabase.from("orders").select("id, order_number, customer_name, status, total, created_at, is_demo").order("created_at", { ascending: false }).limit(8),
    supabase.from("inventory").select("quantity, low_stock_threshold, product:products(id, name_ar, sku)").order("quantity").limit(40),
    getSettings(),
  ]);
  const metrics = m as Metrics;
  const lowStock = (low ?? []).filter((r) => r.quantity <= r.low_stock_threshold).slice(0, 8) as unknown as { quantity: number; product: { id: string; name_ar: string; sku: string } }[];
  const demoShare = metrics.orders_total ? Math.round((metrics.demo_orders / metrics.orders_total) * 100) : 0;

  return (
    <div>
      <PageHeader title={`أهلًا ${name.split(" ")[0] ?? ""}`} description="ملخص أداء المتجر" actions={<Link href="/admin/products/new" className="inline-flex h-10 items-center rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white hover:bg-ink-800">+ منتج جديد</Link>} />

      {metrics.demo_orders > 0 && (
        <p className="mb-5 rounded-xl bg-warning-100 p-3.5 text-sm text-warning-600 ring-1 ring-warning-600/15">
          <strong>تنبيه:</strong> {demoShare}% من الطلبات ({formatNumber(metrics.demo_orders)} طلب) طلبات تجريبية لعرض النظام، والأرقام دي ليست مبيعات حقيقية.
          {settings.demo_mode ? " وضع العرض التجريبي ما زال مفعّلًا." : ""}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="المبيعات (آخر 30 يوم)" value={formatPrice(metrics.revenue_30d)} hint={`الإجمالي ${formatPrice(metrics.revenue_total)}`} icon={<Banknote className="size-5" />} />
        <Stat label="الطلبات" value={formatNumber(metrics.orders_total)} hint={`${formatNumber(metrics.orders_pending)} تحتاج متابعة`} icon={<ShoppingCart className="size-5" />} tone="gold" />
        <Stat label="المنتجات المنشورة" value={`${formatNumber(metrics.products_published)} / ${formatNumber(metrics.products_total)}`} icon={<Package className="size-5" />} tone="navy" />
        <Stat label="مخزون منخفض" value={formatNumber(metrics.low_stock)} hint={`${formatNumber(metrics.customers_total)} عميل مسجل`} icon={metrics.low_stock ? <TriangleAlert className="size-5" /> : <Boxes className="size-5" />} tone={metrics.low_stock ? "red" : "green"} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="المبيعات اليومية — آخر 30 يوم" actions={metrics.demo_orders > 0 ? <Badge tone="warning">تشمل بيانات تجريبية</Badge> : undefined}>
          <SalesChart data={metrics.sales_by_day.map((d) => ({ ...d, total: Number(d.total), orders: Number(d.orders) }))} />
        </Panel>
        <Panel title="حالات الطلبات">
          <ul className="space-y-2.5">
            {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => {
              const n = metrics.status_breakdown[s] ?? 0;
              const pct = metrics.orders_total ? (n / metrics.orders_total) * 100 : 0;
              return (
                <li key={s}>
                  <Link href={`/admin/orders?status=${s}`} className="block hover:opacity-80">
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{ORDER_STATUS[s].label}</span>
                      <span className="num font-semibold">{n}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="أحدث الطلبات" actions={<Link href="/admin/orders" className="text-sm font-semibold text-gold-700">كل الطلبات</Link>} bodyClassName="p-0">
          <Table>
            <thead>
              <tr>
                <th className={th}>رقم الطلب</th>
                <th className={th}>العميل</th>
                <th className={th}>الحالة</th>
                <th className={th}>الإجمالي</th>
                <th className={th}>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {(recent ?? []).map((o) => (
                <tr key={o.id} className="hover:bg-ink-100/40">
                  <td className={td}>
                    <Link href={`/admin/orders/${o.id}`} dir="ltr" className="num font-semibold text-ink-900 hover:text-gold-700">{o.order_number}</Link>
                    {o.is_demo && <Badge tone="warning" className="ms-2">تجريبي</Badge>}
                  </td>
                  <td className={td}>{o.customer_name}</td>
                  <td className={td}><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS[o.status as OrderStatus].className}`}>{ORDER_STATUS[o.status as OrderStatus].label}</span></td>
                  <td className={`${td} num font-semibold`}>{formatPrice(o.total)}</td>
                  <td className={`${td} text-ink-500`}>{formatDateTime(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <div className="space-y-5">
          <Panel title="الأكثر مبيعًا">
            {metrics.top_products.length ? (
              <ol className="space-y-2.5 text-sm">
                {metrics.top_products.map((p, i) => (
                  <li key={p.name} className="flex items-center gap-3">
                    <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-bold">{i + 1}</span>
                    <span className="line-clamp-1 flex-1">{p.name}</span>
                    <span className="num shrink-0 text-ink-500">{formatNumber(Number(p.qty))} قطعة</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-500">لا توجد مبيعات بعد.</p>
            )}
          </Panel>
          <Panel title="مخزون منخفض" actions={<Link href="/admin/inventory?low=1" className="text-sm font-semibold text-gold-700">المخزون</Link>}>
            {lowStock.length ? (
              <ul className="space-y-2 text-sm">
                {lowStock.map((r) => (
                  <li key={r.product.id} className="flex items-center justify-between gap-2">
                    <Link href={`/admin/products/${r.product.id}`} className="line-clamp-1 hover:text-gold-700">{r.product.name_ar}</Link>
                    <Badge tone={r.quantity === 0 ? "danger" : "warning"}>{r.quantity === 0 ? "نفد" : `${r.quantity} متبقي`}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-500">كل المنتجات مخزونها كويس.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
