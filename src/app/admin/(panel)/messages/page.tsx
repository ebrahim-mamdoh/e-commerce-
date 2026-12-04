import type { Metadata } from "next";
import { MessageActions, SubscriberDelete } from "@/components/admin/message-actions";
import { Badge, PageHeader, Panel } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "الرسائل والمشتركين" };
export const dynamic = "force-dynamic";

export default async function AdminMessages() {
  const { supabase } = await requireStaff();
  const [{ data: messages }, { data: subs, count }] = await Promise.all([
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("newsletter_subscribers").select("id, email, source, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(200),
  ]);
  const unread = (messages ?? []).filter((m) => !m.is_read).length;
  return (
    <div>
      <PageHeader title="الرسائل والمشتركين" description="رسائل نموذج «تواصل معنا» والمشتركين في النشرة البريدية." />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title={`رسائل التواصل${unread ? ` — ${unread} جديدة` : ""}`} bodyClassName="p-0">
          <ul className="divide-y divide-ink-100">
            {(messages ?? []).map((m) => {
              const digits = String(m.phone ?? "").replace(/\D/g, "");
              return (
                <li key={m.id} className={cn("p-4", !m.is_read && "bg-gold-50/60")}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {m.name} {!m.is_read && <Badge tone="gold" className="ms-1">جديدة</Badge>}
                      </p>
                      <p className="text-xs text-ink-500">
                        {m.phone && <a href={`tel:${digits}`} dir="ltr" className="num hover:text-gold-700">{m.phone}</a>}
                        {m.email && <span dir="ltr"> · {m.email}</span>} · {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <MessageActions id={m.id} isRead={m.is_read} />
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line text-ink-700">{m.message}</p>
                </li>
              );
            })}
            {!messages?.length && <li className="p-10 text-center text-sm text-ink-500">لا توجد رسائل.</li>}
          </ul>
        </Panel>
        <Panel title={`مشتركين النشرة (${count ?? 0})`} bodyClassName="p-0">
          <ul className="max-h-[70dvh] divide-y divide-ink-100 overflow-y-auto">
            {(subs ?? []).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm">
                <div className="min-w-0">
                  <p dir="ltr" className="truncate text-start">{s.email}</p>
                  <p className="text-xs text-ink-400">{formatDateTime(s.created_at)}</p>
                </div>
                <SubscriberDelete id={s.id} />
              </li>
            ))}
            {!subs?.length && <li className="p-8 text-center text-sm text-ink-500">لا يوجد مشتركين بعد.</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
