"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const schema = z.object({
  name: z.string().trim().min(3, "اسم الباقة قصير").max(100),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات"),
  tier: z.enum(["essential", "kitchen", "large", "complete", "premium", "custom"]),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(3000).optional().default(""),
  highlights: z.array(z.string().trim().min(1).max(120)).max(10),
  image_url: z.string().trim().max(600).nullable(),
  package_price: z.union([z.literal(""), z.null(), z.coerce.number().min(0)]).transform((v) => (v === "" || v == null ? null : v)),
  is_published: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
  items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.coerce.number().int().min(1).max(10), is_optional: z.boolean() })).max(40),
});
export type BridalInput = z.input<typeof schema>;

export async function saveBridalPackage(input: BridalInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const { items, ...d } = p.data;
    const row = { ...d, tagline: d.tagline || null, description: d.description || null, image_url: d.image_url || null };
    let pid = id;
    if (id) {
      const { error } = await supabase.from("bridal_packages").update(row).eq("id", id);
      if (error) return fail(error);
    } else {
      const { data, error } = await supabase.from("bridal_packages").insert(row).select("id").single();
      if (error) return fail(error);
      pid = data.id;
    }
    const del = await supabase.from("bridal_package_items").delete().eq("package_id", pid!);
    if (del.error) return fail(del.error);
    const seen = new Set<string>();
    const rows = items.filter((i) => !seen.has(i.product_id) && seen.add(i.product_id)).map((i, idx) => ({ package_id: pid!, ...i, sort_order: idx }));
    if (rows.length) {
      const ins = await supabase.from("bridal_package_items").insert(rows);
      if (ins.error) return fail(ins.error);
    }
    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ الباقة" : "تم إنشاء الباقة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteBridalPackage(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("bridal_packages").delete().eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف الباقة" };
  } catch (e) {
    return fail(e);
  }
}
