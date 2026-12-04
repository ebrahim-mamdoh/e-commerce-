"use client";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { deleteCoupon, saveCoupon, toggleCoupon, type CouponInput } from "@/app/admin/(panel)/coupons/actions";
import { buttonClass } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/utils";
import { ConfirmButton, Modal, useAction } from "./client-ui";
import { fromLocalInput, toLocalInput } from "./pickers";
import { promoState } from "./promotion-manager";
import { Badge, Field, Table, inputCls, td, th } from "./ui";

export type AdminCoupon = {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_total: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  is_demo: boolean;
};

export function CouponManager({ coupons }: { coupons: AdminCoupon[] }) {
  const [editing, setEditing] = useState<{ id?: string; values: CouponInput } | null>(null);
  const { run, pending } = useAction();
  const open = (c?: AdminCoupon) =>
    setEditing(
      c
        ? { id: c.id, values: { code: c.code, description: c.description ?? "", discount_type: c.discount_type, discount_value: c.discount_value, min_order_total: c.min_order_total, max_discount: c.max_discount, usage_limit: c.usage_limit, starts_at: c.starts_at, ends_at: c.ends_at, is_active: c.is_active } }
        : { values: { code: "", description: "", discount_type: "percent", discount_value: 5, min_order_total: 0, max_discount: null, usage_limit: null, starts_at: null, ends_at: null, is_active: true } },
    );
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => open()} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> كوبون جديد
        </button>
      </div>
      <div className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
        <Table>
          <thead>
            <tr>
              <th className={th}>الكود</th>
              <th className={th}>الخصم</th>
              <th className={th}>الشروط</th>
              <th className={th}>الاستخدام</th>
              <th className={th}>المدة</th>
              <th className={th}>الحالة</th>
              <th className={th}><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => {
              const st = promoState(c);
              const exhausted = c.usage_limit != null && c.used_count >= c.usage_limit;
              return (
                <tr key={c.id}>
                  <td className={td}>
                    <span dir="ltr" className="num rounded bg-ink-100 px-2 py-1 font-mono text-sm font-bold">{c.code}</span>
                    {c.is_demo && <Badge tone="warning" className="ms-2">تجريبي</Badge>}
                    {c.description && <p className="mt-1 text-xs text-ink-500">{c.description}</p>}
                  </td>
                  <td className={`${td} num font-semibold`}>{c.discount_type === "percent" ? `${c.discount_value}%` : formatPrice(c.discount_value)}</td>
                  <td className={`${td} text-xs text-ink-600`}>
                    {Number(c.min_order_total) > 0 ? <>حد أدنى <span className="num">{formatPrice(c.min_order_total)}</span></> : "بدون حد أدنى"}
                    {c.max_discount != null && <><br />أقصى خصم <span className="num">{formatPrice(c.max_discount)}</span></>}
                  </td>
                  <td className={`${td} num`}>
                    {c.used_count}
                    {c.usage_limit != null && ` / ${c.usage_limit}`}
                  </td>
                  <td className={`${td} text-xs text-ink-500`}>
                    {c.starts_at ? formatDate(c.starts_at) : "—"} ← {c.ends_at ? formatDate(c.ends_at) : "مفتوح"}
                  </td>
                  <td className={td}>
                    <button type="button" disabled={pending} onClick={() => run(() => toggleCoupon(c.id, !c.is_active))} title={c.is_active ? "إيقاف" : "تفعيل"}>
                      <Badge tone={exhausted ? "warning" : st.tone}>{exhausted ? "مستنفد" : st.label}</Badge>
                    </button>
                  </td>
                  <td className={td}>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => open(c)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900" aria-label={`تعديل ${c.code}`}>
                        <Pencil className="size-4" />
                      </button>
                      <ConfirmButton onConfirm={() => deleteCoupon(c.id)} label="" className="px-2" confirmText={`حذف الكوبون ${c.code}؟`} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {!coupons.length && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-ink-500">لا توجد كوبونات.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
      {editing && <CouponDialog key={editing.id ?? "new"} id={editing.id} initial={editing.values} onClose={() => setEditing(null)} />}
    </>
  );
}

function CouponDialog({ id, initial, onClose }: { id?: string; initial: CouponInput; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof CouponInput>(k: K, val: CouponInput[K]) => setV((s) => ({ ...s, [k]: val }));
  const str = (x: unknown) => (x == null ? "" : String(x));
  return (
    <Modal open onClose={onClose} title={id ? "تعديل الكوبون" : "كوبون جديد"}>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCoupon(v, id), { onSuccess: onClose });
        }}
      >
        <Field label="الكود *" hint="حروف إنجليزية وأرقام">
          <input required dir="ltr" value={v.code} onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} maxLength={20} className={`${inputCls} font-mono`} />
        </Field>
        <Field label="نوع الخصم">
          <select value={v.discount_type} onChange={(e) => set("discount_type", e.target.value as "percent" | "fixed")} className={inputCls}>
            <option value="percent">نسبة مئوية %</option>
            <option value="fixed">مبلغ ثابت (ج.م)</option>
          </select>
        </Field>
        <Field label={v.discount_type === "percent" ? "النسبة % *" : "المبلغ *"}>
          <input required type="number" min={1} max={v.discount_type === "percent" ? 90 : undefined} value={str(v.discount_value)} onChange={(e) => set("discount_value", e.target.value)} className={inputCls} />
        </Field>
        <Field label="حد أدنى للطلب (ج.م)">
          <input type="number" min={0} value={str(v.min_order_total)} onChange={(e) => set("min_order_total", e.target.value)} className={inputCls} />
        </Field>
        <Field label="أقصى خصم (ج.م)" hint="اختياري — للنسبة المئوية">
          <input type="number" min={0} value={str(v.max_discount)} onChange={(e) => set("max_discount", e.target.value)} className={inputCls} />
        </Field>
        <Field label="عدد مرات الاستخدام" hint="فارغ = بدون حد">
          <input type="number" min={1} value={str(v.usage_limit)} onChange={(e) => set("usage_limit", e.target.value)} className={inputCls} />
        </Field>
        <Field label="يبدأ في">
          <input type="datetime-local" value={toLocalInput(v.starts_at)} onChange={(e) => set("starts_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <Field label="ينتهي في">
          <input type="datetime-local" value={toLocalInput(v.ends_at)} onChange={(e) => set("ends_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <Field label="وصف داخلي" className="sm:col-span-2">
          <input value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-4 accent-gold-600" /> مفعّل
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
