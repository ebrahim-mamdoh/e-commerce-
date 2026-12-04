"use server";
import { fail, requireStaff, type ActionResult } from "@/lib/admin";

export async function saveCustomerNotes(id: string, notes: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("customers").update({ notes: notes.trim().slice(0, 2000) || null }).eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: "تم حفظ الملاحظات" };
  } catch (e) {
    return fail(e);
  }
}
