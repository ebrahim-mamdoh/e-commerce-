"use server";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/data/catalog";
import { fail, requireStaff, type ActionResult } from "@/lib/admin";

export async function updateStock(productId: string, quantity: number, threshold: number): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 100000) return { ok: false, message: "كمية غير صالحة" };
    if (!Number.isInteger(threshold) || threshold < 0 || threshold > 1000) return { ok: false, message: "حد تنبيه غير صالح" };
    const { error } = await supabase.from("inventory").upsert({ product_id: productId, quantity, low_stock_threshold: threshold, updated_at: new Date().toISOString() });
    if (error) return fail(error);
    revalidateTag(CATALOG_TAG, "max");
    return { ok: true, message: "تم تحديث المخزون" };
  } catch (e) {
    return fail(e);
  }
}
