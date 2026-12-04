"use server";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/data/catalog";
import { fail, requireStaff, type ActionResult } from "@/lib/admin";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
const CLOSED: OrderStatus[] = ["cancelled", "returned"];

export async function changeOrderStatus(orderId: string, status: OrderStatus, note: string, restock: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    if (!STATUSES.includes(status)) return { ok: false, message: "حالة غير صالحة" };
    const { data: order, error: readErr } = await supabase.from("orders").select("status").eq("id", orderId).single();
    if (readErr || !order) return fail(readErr, "الطلب غير موجود");
    if (order.status === status && !note.trim()) return { ok: false, message: "الطلب بالفعل في الحالة دي — اكتب ملاحظة لو عايز تسجلها" };

    const { error } = await supabase.rpc("update_order_status", { p_order_id: orderId, p_status: status, p_note: note.slice(0, 500) });
    if (error) return fail(error, "تعذر تحديث الحالة");

    let restocked = 0;
    if (restock && CLOSED.includes(status) && !CLOSED.includes(order.status as OrderStatus)) {
      const { data: items } = await supabase.from("order_items").select("product_id, quantity").eq("order_id", orderId);
      for (const it of items ?? []) {
        if (!it.product_id) continue;
        const { data: inv } = await supabase.from("inventory").select("quantity").eq("product_id", it.product_id).maybeSingle();
        if (!inv) continue;
        const { error: invErr } = await supabase.from("inventory").update({ quantity: inv.quantity + it.quantity, updated_at: new Date().toISOString() }).eq("product_id", it.product_id);
        if (!invErr) restocked += it.quantity;
      }
      revalidateTag(CATALOG_TAG, "max");
    }
    return { ok: true, message: restocked ? `تم تحديث الحالة وإرجاع ${restocked} قطعة للمخزون` : "تم تحديث حالة الطلب" };
  } catch (e) {
    return fail(e);
  }
}

export async function saveOrderNotes(orderId: string, adminNotes: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("orders").update({ admin_notes: adminNotes.trim().slice(0, 2000) || null }).eq("id", orderId);
    if (error) return fail(error);
    return { ok: true, message: "تم حفظ الملاحظات" };
  } catch (e) {
    return fail(e);
  }
}

export async function setPaymentStatus(orderId: string, status: PaymentStatus): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    if (!["unpaid", "paid", "refunded"].includes(status)) return { ok: false, message: "حالة دفع غير صالحة" };
    const { error } = await supabase.from("orders").update({ payment_status: status }).eq("id", orderId);
    if (error) return fail(error);
    return { ok: true, message: "تم تحديث حالة الدفع" };
  } catch (e) {
    return fail(e);
  }
}
