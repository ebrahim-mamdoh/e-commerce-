"use client";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { setUserRole } from "@/app/admin/(panel)/team/actions";
import { buttonClass } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useAction } from "./client-ui";
import { Badge, Field, Panel, Table, inputCls, td, th } from "./ui";

type Member = { id: string; full_name: string | null; email: string | null; role: "staff" | "admin"; created_at: string };

export function TeamManager({ members, me }: { members: Member[]; me: string }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"staff" | "admin">("staff");
  const { run, pending } = useAction();
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
        <Table>
          <thead>
            <tr>
              <th className={th}>الاسم</th>
              <th className={th}>البريد</th>
              <th className={th}>الصلاحية</th>
              <th className={th}>منذ</th>
              <th className={th}><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td className={td}>
                  {m.full_name || "—"} {m.id === me && <Badge tone="info" className="ms-1">أنت</Badge>}
                </td>
                <td className={td} dir="ltr">{m.email}</td>
                <td className={td}><Badge tone={m.role === "admin" ? "gold" : "neutral"}>{m.role === "admin" ? "مدير" : "موظف"}</Badge></td>
                <td className={`${td} text-ink-500`}>{formatDate(m.created_at)}</td>
                <td className={td}>
                  <div className="flex justify-end gap-1">
                    {m.email && (
                      <>
                        <button type="button" disabled={pending} onClick={() => run(() => setUserRole(m.email!, m.role === "admin" ? "staff" : "admin"))} className="rounded-lg px-2 py-1 text-xs font-semibold text-ink-600 hover:bg-ink-100">
                          {m.role === "admin" ? "تحويل لموظف" : "ترقية لمدير"}
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => window.confirm(`سحب صلاحية لوحة التحكم من ${m.email}؟`) && run(() => setUserRole(m.email!, "customer"))}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-festival-600 hover:bg-festival-100"
                        >
                          سحب الصلاحية
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      <Panel title="إضافة عضو للفريق">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => setUserRole(email, role), { onSuccess: () => setEmail("") });
          }}
        >
          <Field label="البريد الإلكتروني" hint="لازم يكون عامل حساب على الموقع الأول">
            <input required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </Field>
          <Field label="الصلاحية">
            <select value={role} onChange={(e) => setRole(e.target.value as "staff" | "admin")} className={inputCls}>
              <option value="staff">موظف — المنتجات والطلبات والمحتوى</option>
              <option value="admin">مدير — كل الصلاحيات + الإعدادات والفريق</option>
            </select>
          </Field>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm", className: "w-full" })}>
            <UserPlus className="size-4" /> منح الصلاحية
          </button>
        </form>
      </Panel>
    </div>
  );
}
