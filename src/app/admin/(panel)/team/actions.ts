"use server";
import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin";

const roleSchema = z.enum(["customer", "staff", "admin"]);

export async function setUserRole(email: string, role: "customer" | "staff" | "admin"): Promise<ActionResult> {
  try {
    const { supabase, userId } = await requireAdmin();
    const r = roleSchema.safeParse(role);
    const e = z.string().trim().toLowerCase().email().safeParse(email);
    if (!r.success || !e.success) return { ok: false, message: "بريد إلكتروني أو صلاحية غير صحيحة" };
    const { data: profile } = await supabase.from("profiles").select("id, role").ilike("email", e.data).maybeSingle();
    if (!profile) return { ok: false, message: "مفيش حساب بالبريد ده — لازم الشخص يعمل حساب على الموقع الأول من صفحة «إنشاء حساب»" };
    if (profile.id === userId && role !== "admin") {
      const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
      if ((count ?? 0) <= 1) return { ok: false, message: "إنت المدير الوحيد — عيّن مدير تاني قبل ما تغيّر صلاحيتك" };
    }
    if (profile.role === role) return { ok: false, message: "الحساب بالفعل على نفس الصلاحية" };
    const { error } = await supabase.from("profiles").update({ role: r.data }).eq("id", profile.id);
    if (error) return fail(error, "تعذر تغيير الصلاحية");
    return { ok: true, message: role === "customer" ? "تم سحب صلاحية لوحة التحكم" : "تم تحديث الصلاحية" };
  } catch (err) {
    return fail(err);
  }
}
