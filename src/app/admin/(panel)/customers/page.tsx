import type { Metadata } from "next";
import Link from "next/link";
import { Badge, PageHeader, Pager, Panel, Table, inputCls, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { cn, formatDate, formatNumber, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "العملاء" };
export const dynamic = "force-dynamic";
const PER_PAGE = 25;

export default async function AdminCustomers({ searchParams }: PageProps<"/admin/customers">) {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const q = one("q").trim().slice(0, 40);
  const page = Math.max(1, Number(one("page")) || 1);
  const { supabase } = await requireStaff();
  let query = supabase
    .from("customers")
    .select("id, user_id, full_name, phone, email, governorate, city, is_demo, created_at, orders(total, status, created_at)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`full_name.ilike.%${safe}%,phone.ilike.%${safe}%,email.ilike.%${safe}%`);
  }
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));

  return (
    <div>
      <PageHeader title="العملاء" description={`${formatNumber(count ?? 0)} عميل — يتم إنشاء العميل تلقائيًا مع أول طلب (برقم الموبايل).`} />
      <Panel bodyClassName="p-0">
        <form className="flex gap-2 border-b border-ink-100 p-4" role="search">
          <input name="q" defaultValue={q} placeholder="الاسم أو الموبايل أو البريد" className={cn(inputCls, "sm:w-72")} />
          <button type="submit" className="h-10 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white">بحث</button>
        </form>
        <Table>
          <thead>
            <tr>
              <th className={th}>العميل</th>
              <th className={th}>المنطقة</th>
              <th className={th}>الطلبات</th>
              <th className={th}>إجمالي المشتريات</th>
              <th className={th}>آخر طلب</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((c) => {
              const orders = (c.orders as { total: number; status: string; created_at: string }[]) ?? [];
              const valid = orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
              const last = orders.map((o) => o.created_at).sort().at(-1);
              return (
                <tr key={c.id} className="hover:bg-ink-100/40">
                  <td className={td}>
                    <Link href={`/admin/customers/${c.id}`} className="font-semibold hover:text-gold-700">{c.full_name}</Link>
                    <span className="ms-2 inline-flex gap-1">
                      {c.user_id && <Badge tone="info">حساب مسجل</Badge>}
                      {c.is_demo && <Badge tone="warning">تجريبي</Badge>}
                    </span>
                    <p className="num text-xs text-ink-400" dir="ltr">{c.phone}</p>
                  </td>
                  <td className={`${td} text-ink-600`}>{[c.city, c.governorate].filter(Boolean).join("، ") || "—"}</td>
                  <td className={`${td} num`}>{orders.length}</td>
                  <td className={`${td} num font-semibold`}>{formatPrice(valid.reduce((s, o) => s + Number(o.total), 0))}</td>
                  <td className={`${td} text-ink-500`}>{last ? formatDate(last) : "—"}</td>
                </tr>
              );
            })}
            {!data?.length && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-ink-500">لا يوجد عملاء.</td>
              </tr>
            )}
          </tbody>
        </Table>
        <Pager page={page} pages={pages} href={(p) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`} />
      </Panel>
    </div>
  );
}
