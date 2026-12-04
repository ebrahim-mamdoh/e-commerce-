"use server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { CATALOG_TAG } from "@/lib/data/catalog";
import { createClient } from "@/lib/supabase/server";
import { checkoutSchema, orderErrorMessage, type CheckoutInput } from "@/lib/validation";

export type CouponResult = { valid: boolean; discount?: number; message?: string; code?: string; description?: string };

export async function checkCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const c = code.trim().toUpperCase().slice(0, 30);
  if (!c) return { valid: false, message: "اكتب كود الخصم" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("validate_coupon", { p_code: c, p_subtotal: Math.max(0, subtotal) });
  if (error) return { valid: false, message: "تعذر التحقق من الكود الآن" };
  const r = data as CouponResult;
  return { ...r, discount: r.discount != null ? Number(r.discount) : undefined };
}

const itemsSchema = z
  .array(z.object({ product_id: z.uuid(), quantity: z.number().int().min(1).max(20) }))
  .min(1)
  .max(50);

export type PlaceOrderResult =
  | { ok: true; order: { order_id: string; order_number: string; subtotal: number; discount: number; shipping: number; total: number; items: number; is_demo: boolean } }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function placeOrder(input: CheckoutInput, items: { product_id: string; quantity: number }[], bundleNote?: string): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "راجع البيانات المطلوبة", fieldErrors };
  }
  const lines = itemsSchema.safeParse(items);
  if (!lines.success) return { ok: false, message: "السلة غير صالحة — حدّث الصفحة وحاول تاني" };

  const d = parsed.data;
  const supabase = await createClient();
  const notes = [d.notes, bundleNote].filter(Boolean).join("\n").slice(0, 600);
  const { data, error } = await supabase.rpc("place_order", {
    p_payload: {
      customer: { full_name: d.full_name, phone: d.phone, email: d.email || null },
      address: { governorate: d.governorate, city: d.city, street: d.street, building: d.building, floor: d.floor, notes: d.address_notes },
      payment_method: d.payment_method,
      coupon_code: d.coupon_code || null,
      notes,
      items: lines.data,
    },
  });
  if (error) return { ok: false, message: orderErrorMessage(error.message) };

  // Optionally remember the address for signed-in customers (RLS: own rows only)
  if (d.save_address) {
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", auth.user.id);
      await supabase.from("addresses").insert({
        user_id: auth.user.id,
        label: "المنزل",
        full_name: d.full_name,
        phone: d.phone,
        governorate: d.governorate,
        city: d.city,
        street: d.street,
        building: d.building || null,
        floor: d.floor || null,
        notes: d.address_notes || null,
        is_default: !count,
      });
    }
  }

  // Stock changed: refresh cached catalogue data in the background
  revalidateTag(CATALOG_TAG, "max");

  const o = data as Record<string, unknown>;
  return {
    ok: true,
    order: {
      order_id: String(o.order_id),
      order_number: String(o.order_number),
      subtotal: Number(o.subtotal),
      discount: Number(o.discount),
      shipping: Number(o.shipping),
      total: Number(o.total),
      items: Number(o.items),
      is_demo: Boolean(o.is_demo),
    },
  };
}
