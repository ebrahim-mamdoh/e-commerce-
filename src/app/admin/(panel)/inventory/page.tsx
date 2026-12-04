import type { Metadata } from "next";
import Link from "next/link";
import { StockEditor } from "@/components/admin/stock-editor";
import { Badge, PageHeader, Panel, Table, inputCls, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "المخزون" };
export const dynamic = "force-dynamic";

export default async function AdminInventory({ searchParams }: PageProps<"/admin/inventory">) {
  const sp = await searchParams;
  const low = sp.low === "1";
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 40).toLowerCase();
  const { supabase } = await requireStaff();
  const { data } = await supabase
    .from("products")
    .select("id, name_ar, sku, model, status, inventory(quantity, low_stock_threshold, updated_at)")
    .neq("status", "archived")
    .order("name_ar")
    .limit(1000);
  const rows = (data ?? [])
    .map((p) => {
      const inv = (Array.isArray(p.inventory) ? p.inventory[0] : p.inventory) as { quantity: number; low_stock_threshold: number } | null;
      return { ...p, quantity: inv?.quantity ?? 0, threshold: inv?.low_stock_threshold ?? 3 };
    })
    .filter((r) => (!low || r.quantity <= r.threshold) && (!q || `${r.name_ar} ${r.sku} ${r.model ?? ""}`.toLowerCase().includes(q)))
    .sort((a, b) => a.quantity - a.threshold - (b.quantity - b.threshold));
  const lowCount = (data ?? []).filter((p) => {
    const inv = (Array.isArray(p.inventory) ? p.inventory[0] : p.inventory) as { quantity: number; low_stock_threshold: number } | null;
    return (inv?.quantity ?? 0) <= (inv?.low_stock_threshold ?? 3);
  }).length;

  return (
    <div>
      <PageHeader title="المخزون" description="الكميات تنقص تلقائيًا مع كل طلب. عدّل الكمية واضغط ✓ للحفظ." />
      <div className="mb-4 flex gap-1.5">
        <Link href="/admin/inventory" className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium ring-1", !low ? "bg-ink-900 text-white ring-ink-900" : "bg-white ring-ink-200")}>كل المنتجات</Link>
        <Link href="/admin/inventory?low=1" className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium ring-1", low ? "bg-ink-900 text-white ring-ink-900" : "bg-white ring-ink-200")}>
          مخزون منخفض <span className="num">({lowCount})</span>
        </Link>
      </div>
      <Panel bodyClassName="p-0">
        <form className="flex gap-2 border-b border-ink-100 p-4" role="search">
          {low && <input type="hidden" name="low" value="1" />}
          <input name="q" defaultValue={q} placeholder="بحث بالاسم أو SKU" className={cn(inputCls, "sm:w-72")} />
          <button type="submit" className="h-10 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white">بحث</button>
        </form>
        <Table>
          <thead>
            <tr>
              <th className={th}>المنتج</th>
              <th className={th}>الحالة</th>
              <th className={`${th} text-end`}>الكمية · حد التنبيه</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={td}>
                  <Link href={`/admin/products/${r.id}`} className="line-clamp-1 font-semibold hover:text-gold-700">{r.name_ar}</Link>
                  <p className="num text-xs text-ink-400">{r.sku}</p>
                </td>
                <td className={td}>
                  {r.quantity === 0 ? <Badge tone="danger">نفد</Badge> : r.quantity <= r.threshold ? <Badge tone="warning">منخفض</Badge> : <Badge tone="success">متوفر</Badge>}
                  {r.status === "draft" && <Badge className="ms-1">مسودة</Badge>}
                </td>
                <td className={td}>
                  <StockEditor key={`${r.quantity}-${r.threshold}`} productId={r.id} quantity={r.quantity} threshold={r.threshold} />
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={3} className="p-10 text-center text-ink-500">لا توجد منتجات.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Panel>
    </div>
  );
}
