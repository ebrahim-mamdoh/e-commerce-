"use server";
import { z } from "zod";
import { fail, requireStaff, type ActionResult } from "@/lib/admin";

const dt = z.string().trim().max(40).nullable().transform((v) => (v ? new Date(v).toISOString() : null));
const optNum = z.union([z.literal(""), z.null(), z.coerce.number().min(0)]).transform((v) => (v === "" || v == null ? null : v));

const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,20}$/, "الكود: 3–20 حرف إنجليزي أو رقم"),
    description: z.string().trim().max(200).optional().default(""),
    discount_type: z.enum(["percent", "fixed"]),
    discount_value: z.coerce.number().positive("قيمة الخصم لازم تكون أكبر من صفر"),
    min_order_total: z.coerce.number().min(0),
    max_discount: optNum,
    usage_limit: optNum,
    starts_at: dt,
    ends_at: dt,
    is_active: z.boolean(),
  })
  .refine((v) => v.discount_type !== "percent" || v.discount_value <= 90, { message: "نسبة الخصم بحد أقصى 90%", path: ["discount_value"] });
export type CouponInput = z.input<typeof couponSchema>;

export async function saveCoupon(input: CouponInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = couponSchema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const d = p.data;
    if (d.starts_at && d.ends_at && d.ends_at <= d.starts_at) return { ok: false, message: "تاريخ النهاية لازم يكون بعد البداية" };
    const row = { ...d, description: d.description || null, usage_limit: d.usage_limit == null ? null : Math.round(d.usage_limit) };
    const { error } = id ? await supabase.from("coupons").update(row).eq("id", id) : await supabase.from("coupons").insert(row);
    if (error) return fail(error);
    return { ok: true, message: id ? "تم حفظ الكوبون" : "تم إنشاء الكوبون" };
  } catch (e) {
    return fail(e);
  }
}

export async function toggleCoupon(id: string, active: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("coupons").update({ is_active: active }).eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: active ? "تم تفعيل الكوبون" : "تم إيقاف الكوبون" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) return fail(error);
    return { ok: true, message: "تم حذف الكوبون" };
  } catch (e) {
    return fail(e);
  }
}
