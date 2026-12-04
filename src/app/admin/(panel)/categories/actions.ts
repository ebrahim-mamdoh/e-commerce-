"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const schema = z.object({
  name_ar: z.string().trim().min(2, "اسم القسم قصير").max(80),
  name_en: z.string().trim().max(80).optional().default(""),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات"),
  parent_id: z.string().uuid().nullable(),
  description: z.string().trim().max(500).optional().default(""),
  image_url: z.string().trim().max(600).nullable(),
  icon: z.string().trim().max(40).optional().default(""),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_visible: z.boolean(),
  is_featured: z.boolean(),
});
export type CategoryInput = z.input<typeof schema>;

export async function saveCategory(input: CategoryInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    if (id && p.data.parent_id === id) return { ok: false, message: "القسم لا يمكن أن يكون تابعًا لنفسه" };
    if (p.data.parent_id) {
      const { data: parent } = await supabase.from("categories").select("parent_id").eq("id", p.data.parent_id).single();
      if (parent?.parent_id) return { ok: false, message: "مسموح بمستويين فقط: قسم رئيسي ← قسم فرعي" };
    }
    const row = { ...p.data, name_en: p.data.name_en || null, description: p.data.description || null, icon: p.data.icon || null, image_url: p.data.image_url || null };
    const { error } = id ? await supabase.from("categories").update(row).eq("id", id) : await supabase.from("categories").insert(row);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ القسم" : "تم إضافة القسم" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return fail(error, "تعذر الحذف");
    refreshStorefront();
    return { ok: true, message: "تم حذف القسم" };
  } catch (e) {
    return fail(e);
  }
}
