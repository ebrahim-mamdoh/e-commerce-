import type { Metadata } from "next";
import Link from "next/link";
import { ProfileForms } from "@/components/account/profile-forms";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "حسابي", robots: { index: false } };

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user!.id;
  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, email").eq("id", userId).maybeSingle(),
    supabase.from("orders").select("id, order_number, status, total, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(3),
  ]);

  return (
    <div className="space-y-5">
      <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-xl font-bold">آخر طلباتي</h1>
          <Link href="/account/orders" className="text-sm font-semibold text-gold-700 hover:underline">
            كل الطلبات
          </Link>
        </div>
        {orders?.length ? (
          <ul className="divide-y divide-ink-100">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-canvas">
                  <span dir="ltr" className="num font-semibold">{o.order_number}</span>
                  <span className="text-sm text-ink-500">{formatDate(o.created_at)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS[o.status as OrderStatus].className}`}>{ORDER_STATUS[o.status as OrderStatus].label}</span>
                  <span className="num font-bold">{formatPrice(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-500">لسه معملتش طلبات من الحساب ده.</p>
        )}
      </section>
      <ProfileForms profile={{ full_name: profile?.full_name ?? "", phone: profile?.phone ?? "", email: profile?.email ?? auth.user!.email ?? "" }} />
    </div>
  );
}
