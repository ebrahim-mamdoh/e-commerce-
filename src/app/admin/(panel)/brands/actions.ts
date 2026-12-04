"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const schema = z.object({
  name: z.string().trim().min(1, "اسم الماركة مطلوب").max(60),
  name_ar: z.string().trim().max(60).optional().default(""),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات"),
  logo_url: z.string().trim().max(600).nullable(),
  description: z.string().trim().max(500).optional().default(""),
  country: z.string().trim().max(60).optional().default(""),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_featured: z.boolean(),
});
export type BrandInput = z.input<typeof schema>;

export async function saveBrand(input: BrandInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const row = { ...p.data, name_ar: p.data.name_ar || null, description: p.data.description || null, country: p.data.country || null, logo_url: p.data.logo_url || null };
    const { error } = id ? await supabase.from("brands").update(row).eq("id", id) : await supabase.from("brands").insert(row);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ الماركة" : "تم إضافة الماركة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteBrand(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("brands").delete().eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف الماركة — منتجاتها أصبحت بدون ماركة" };
  } catch (e) {
    return fail(e);
  }
}
