"use server";
import { fail, requireStaff, type ActionResult } from "@/lib/admin";

export async function markMessage(id: string, isRead: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: isRead ? "تم التعليم كمقروءة" : "تم التعليم كغير مقروءة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: "تم حذف الرسالة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteSubscriber(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: "تم حذف المشترك" };
  } catch (e) {
    return fail(e);
  }
}
