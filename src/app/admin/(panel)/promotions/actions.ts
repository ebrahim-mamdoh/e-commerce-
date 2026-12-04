"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const dt = z.string().trim().max(40).nullable().transform((v) => (v ? new Date(v).toISOString() : null));

const promoSchema = z.object({
  title: z.string().trim().min(3, "العنوان قصير").max(120),
  subtitle: z.string().trim().max(200).optional().default(""),
  description: z.string().trim().max(2000).optional().default(""),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات"),
  badge: z.string().trim().max(30).optional().default(""),
  image_url: z.string().trim().max(600).nullable(),
  theme: z.enum(["red", "gold", "dark", "navy", "light"]),
  starts_at: dt,
  ends_at: dt,
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
  product_ids: z.array(z.string().uuid()).max(300),
});
export type PromotionInput = z.input<typeof promoSchema>;

export async function savePromotion(input: PromotionInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = promoSchema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const { product_ids, ...d } = p.data;
    if (d.starts_at && d.ends_at && d.ends_at <= d.starts_at) return { ok: false, message: "تاريخ النهاية لازم يكون بعد البداية" };
    const row = { ...d, subtitle: d.subtitle || null, description: d.description || null, badge: d.badge || null, image_url: d.image_url || null };
    let pid = id;
    if (id) {
      const { error } = await supabase.from("promotions").update(row).eq("id", id);
      if (error) return fail(error);
    } else {
      const { data, error } = await supabase.from("promotions").insert(row).select("id").single();
      if (error) return fail(error);
      pid = data.id;
    }
    const del = await supabase.from("promotion_products").delete().eq("promotion_id", pid!);
    if (del.error) return fail(del.error);
    if (product_ids.length) {
      const ins = await supabase.from("promotion_products").insert([...new Set(product_ids)].map((product_id) => ({ promotion_id: pid!, product_id })));
      if (ins.error) return fail(ins.error);
    }
    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ العرض" : "تم إنشاء العرض" };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePromotion(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("promotions").delete().eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف العرض" };
  } catch (e) {
    return fail(e);
  }
}
