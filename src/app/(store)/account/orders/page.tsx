import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/section";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "طلباتي", robots: { index: false } };

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, status, total, created_at, is_demo, items:order_items(quantity)")
    .eq("user_id", auth.user!.id)
    .order("created_at", { ascending: false });

  if (!orders?.length)
    return (
      <EmptyState
        icon={<Package className="size-7" />}
        title="مفيش طلبات لسه"
        description="الطلبات اللي بتعملها وانت مسجل دخول هتظهر هنا."
        action={<Link href="/" className={buttonClass()}>ابدأ التسوق</Link>}
      />
    );

  return (
    <section className="rounded-card bg-surface ring-1 ring-ink-200/60">
      <h1 className="border-b border-ink-100 p-5 text-xl font-bold">طلباتي</h1>
      <ul className="divide-y divide-ink-100">
        {orders.map((o) => {
          const st = ORDER_STATUS[o.status as OrderStatus];
          const count = (o.items as { quantity: number }[]).reduce((s, i) => s + i.quantity, 0);
          return (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="grid grid-cols-2 items-center gap-2 p-4 hover:bg-canvas sm:grid-cols-5 sm:p-5">
                <span dir="ltr" className="num text-end font-semibold sm:text-start">{o.order_number}</span>
                <span className="text-sm text-ink-500">{formatDate(o.created_at)}</span>
                <span className="text-sm text-ink-500">{count} قطعة</span>
                <span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.className}`}>{st.label}</span>
                  {o.is_demo && <span className="ms-1.5 rounded-full border border-warning-600/40 px-2 py-0.5 text-[11px] text-warning-600">تجريبي</span>}
                </span>
                <span className="num font-bold sm:text-end">{formatPrice(o.total)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
