"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط لازم يكون حروف إنجليزية صغيرة وأرقام وشرطات فقط");
const money = z.coerce.number().min(0, "السعر لا يمكن أن يكون سالبًا").max(10_000_000);

const productSchema = z
  .object({
    name_ar: z.string().trim().min(3, "اسم المنتج قصير").max(200),
    name_en: z.string().trim().max(200).optional().default(""),
    slug,
    sku: z.string().trim().min(2, "SKU مطلوب").max(40),
    model: z.string().trim().max(80).optional().default(""),
    brand_id: z.string().uuid().nullable(),
    category_id: z.string().uuid("اختار القسم"),
    price: money,
    compare_at_price: z.coerce.number().min(0).nullable(),
    short_description: z.string().trim().max(400).optional().default(""),
    description: z.string().trim().max(6000).optional().default(""),
    key_features: z.array(z.string().trim().min(1).max(200)).max(12),
    warranty_months: z.coerce.number().int().min(0).max(120).nullable(),
    warranty_text: z.string().trim().max(300).optional().default(""),
    color: z.string().trim().max(60).optional().default(""),
    tags: z.array(z.string().trim().min(1).max(40)).max(20),
    status: z.enum(["draft", "published", "archived"]),
    is_featured: z.boolean(),
    is_best_seller: z.boolean(),
    is_new: z.boolean(),
    sort_order: z.coerce.number().int().min(0).max(100000),
    stock: z.coerce.number().int().min(0, "المخزون لا يمكن أن يكون سالبًا").max(100000),
    low_stock_threshold: z.coerce.number().int().min(0).max(1000),
    images: z.array(z.object({ url: z.string().trim().min(1).max(600), alt: z.string().trim().max(200).optional().default("") })).max(12),
    specs: z.array(z.object({ group_name: z.string().trim().min(1).max(60), label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(300), is_key: z.boolean() })).max(80),
    attributes: z.array(z.object({ key: z.string().trim().regex(/^[a-z0-9_]+$/, "مفتاح الخاصية: حروف إنجليزية وأرقام و _").max(40), label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(80) })).max(30),
  })
  .refine((v) => v.compare_at_price == null || v.compare_at_price === 0 || v.compare_at_price > v.price, {
    message: "السعر قبل الخصم لازم يكون أكبر من السعر الحالي",
    path: ["compare_at_price"],
  });

export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(input: ProductInput, id?: string): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await requireStaff();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    const d = parsed.data;
    const attrKeys = new Set<string>();
    for (const a of d.attributes) {
      if (attrKeys.has(a.key)) return { ok: false, message: `مفتاح الخاصية "${a.key}" مكرر` };
      attrKeys.add(a.key);
    }

    const row = {
      name_ar: d.name_ar,
      name_en: d.name_en || null,
      slug: d.slug,
      sku: d.sku,
      model: d.model || null,
      brand_id: d.brand_id,
      category_id: d.category_id,
      price: d.price,
      compare_at_price: d.compare_at_price && d.compare_at_price > 0 ? d.compare_at_price : null,
      short_description: d.short_description || null,
      description: d.description || null,
      key_features: d.key_features,
      warranty_months: d.warranty_months,
      warranty_text: d.warranty_text || null,
      color: d.color || null,
      tags: d.tags,
      status: d.status,
      is_featured: d.is_featured,
      is_best_seller: d.is_best_seller,
      is_new: d.is_new,
      sort_order: d.sort_order,
    };

    let productId = id;
    if (id) {
      const { error } = await supabase.from("products").update(row).eq("id", id);
      if (error) return fail(error, "تعذر حفظ المنتج");
    } else {
      const { data, error } = await supabase.from("products").insert(row).select("id").single();
      if (error) return fail(error, "تعذر إنشاء المنتج");
      productId = data.id;
    }
    const pid = productId!;

    const { error: invErr } = await supabase.from("inventory").upsert({ product_id: pid, quantity: d.stock, low_stock_threshold: d.low_stock_threshold, updated_at: new Date().toISOString() });
    if (invErr) return fail(invErr, "تم حفظ المنتج لكن تعذر تحديث المخزون");

    // Child collections are replaced as a whole (small lists, simple & consistent)
    const replace = async (table: string, rows: Record<string, unknown>[]) => {
      const del = await supabase.from(table).delete().eq("product_id", pid);
      if (del.error) throw del.error;
      if (rows.length) {
        const ins = await supabase.from(table).insert(rows);
        if (ins.error) throw ins.error;
      }
    };
    await replace("product_images", d.images.map((img, i) => ({ product_id: pid, url: img.url, alt: img.alt || d.name_ar, sort_order: i })));
    await replace("product_specifications", d.specs.map((s, i) => ({ product_id: pid, ...s, sort_order: i })));
    await replace(
      "product_attributes",
      d.attributes.map((a) => ({ product_id: pid, ...a, numeric_value: Number.isFinite(Number(a.value)) ? Number(a.value) : null })),
    );

    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ التعديلات" : "تم إنشاء المنتج", data: { id: pid } };
  } catch (e) {
    return fail(e, "تعذر حفظ المنتج");
  }
}

export async function setProductStatus(id: string, status: "draft" | "published" | "archived"): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("products").update({ status }).eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: status === "published" ? "تم نشر المنتج" : status === "archived" ? "تمت أرشفة المنتج" : "تم تحويل المنتج لمسودة" };
  } catch (e) {
    return fail(e);
  }
}

export async function updatePrice(id: string, price: number, compareAt: number | null): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    if (!(price >= 0)) return { ok: false, message: "سعر غير صالح" };
    if (compareAt != null && compareAt > 0 && compareAt <= price) return { ok: false, message: "السعر قبل الخصم لازم يكون أكبر من السعر" };
    const { error } = await supabase.from("products").update({ price, compare_at_price: compareAt && compareAt > 0 ? compareAt : null }).eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم تحديث السعر" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return fail(error, "تعذر حذف المنتج — جرّب أرشفته بدلًا من الحذف");
    refreshStorefront();
    return { ok: true, message: "تم حذف المنتج" };
  } catch (e) {
    return fail(e);
  }
}
