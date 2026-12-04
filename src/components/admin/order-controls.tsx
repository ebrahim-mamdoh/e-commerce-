"use client";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { changeOrderStatus, saveOrderNotes, setPaymentStatus } from "@/app/admin/(panel)/orders/actions";
import { buttonClass } from "@/components/ui/button";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/orders";
import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { useAction } from "./client-ui";
import { Field, inputCls } from "./ui";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { pending: "confirmed", confirmed: "processing", processing: "shipped", shipped: "delivered" };

export function OrderStatusControl({ orderId, current }: { orderId: string; current: OrderStatus }) {
  const [status, setStatus] = useState<OrderStatus>(NEXT[current] ?? current);
  const [note, setNote] = useState("");
  const [restock, setRestock] = useState(true);
  const { run, pending } = useAction();
  const closing = (status === "cancelled" || status === "returned") && current !== "cancelled" && current !== "returned";
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => changeOrderStatus(orderId, status, note, closing && restock), { onSuccess: () => setNote("") });
      }}
    >
      <Field label="الحالة الجديدة">
        <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className={inputCls}>
          {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS[s].label}
              {s === current ? " (الحالية)" : ""}
            </option>
          ))}
        </select>
      </Field>
      <Field label="ملاحظة (تظهر في سجل الطلب وللعميل في حسابه)">
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="مثال: تم التواصل مع العميل وتأكيد العنوان" className={`${inputCls} h-auto py-2`} />
      </Field>
      {closing && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="size-4 accent-gold-600" />
          إرجاع الكميات للمخزون
        </label>
      )}
      <button type="submit" disabled={pending} className={buttonClass({ size: "sm", className: "w-full" })}>
        {pending && <LoaderCircle className="size-4 animate-spin" />} تحديث الحالة
      </button>
    </form>
  );
}

export function OrderNotes({ orderId, initial }: { orderId: string; initial: string }) {
  const [notes, setNotes] = useState(initial);
  const { run, pending } = useAction();
  return (
    <div className="space-y-2">
      <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} placeholder="ملاحظات داخلية للفريق — لا تظهر للعميل" className={`${inputCls} h-auto py-2`} aria-label="ملاحظات داخلية" />
      <button type="button" disabled={pending || notes === initial} onClick={() => run(() => saveOrderNotes(orderId, notes))} className={buttonClass({ variant: "outline", size: "sm" })}>
        حفظ الملاحظات
      </button>
    </div>
  );
}

export function PaymentStatusSelect({ orderId, current }: { orderId: string; current: PaymentStatus }) {
  const { run, pending } = useAction();
  return (
    <select
      aria-label="حالة الدفع"
      disabled={pending}
      defaultValue={current}
      onChange={(e) => run(() => setPaymentStatus(orderId, e.target.value as PaymentStatus))}
      className={`${inputCls} h-9 w-36`}
    >
      {(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((s) => <option key={s} value={s}>{PAYMENT_STATUS[s]}</option>)}
    </select>
  );
}
