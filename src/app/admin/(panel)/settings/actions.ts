"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireAdmin, type ActionResult } from "@/lib/admin";

const url = z.string().trim().max(300).refine((v) => v === "" || /^https:\/\//.test(v), "الروابط لازم تبدأ بـ https://");
const opt = (n: number) => z.string().trim().max(n).optional().default("");
const optMoney = z.union([z.literal(""), z.null(), z.coerce.number().min(0).max(1_000_000)]).transform((v) => (v === "" || v == null ? null : v));

const schema = z.object({
  store_name: z.string().trim().min(2).max(60),
  legal_name: opt(120),
  tagline: opt(120),
  email: z.string().trim().max(120).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "بريد إلكتروني غير صحيح"),
  phone: opt(30),
  whatsapp: z.string().trim().max(20).refine((v) => v === "" || /^\+?\d{8,15}$/.test(v), "رقم واتساب بالصيغة الدولية بدون مسافات، مثال: 2010xxxxxxxx"),
  address: opt(300),
  map_url: url,
  working_hours: opt(160),
  social: z.object({ facebook: url, instagram: url, tiktok: url, youtube: url }),
  default_shipping_fee: z.coerce.number().min(0).max(100000),
  free_shipping_threshold: optMoney,
  delivery_note: opt(400),
  announcement: opt(200),
  footer_about: opt(600),
  payment_methods: z.object({ cod: z.boolean(), card_on_delivery: z.boolean() }),
  demo_mode: z.boolean(),
});
export type SettingsInput = z.input<typeof schema>;

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const d = p.data;
    if (!d.payment_methods.cod && !d.payment_methods.card_on_delivery) return { ok: false, message: "لازم تفعّل طريقة دفع واحدة على الأقل" };
    const nul = (s: string) => s || null;
    const social = Object.fromEntries(Object.entries(d.social).filter(([, v]) => v));
    const { error } = await supabase
      .from("store_settings")
      .update({
        store_name: d.store_name,
        legal_name: nul(d.legal_name),
        tagline: nul(d.tagline),
        email: nul(d.email),
        phone: nul(d.phone),
        whatsapp: nul(d.whatsapp),
        address: nul(d.address),
        map_url: nul(d.map_url),
        working_hours: nul(d.working_hours),
        social,
        default_shipping_fee: d.default_shipping_fee,
        free_shipping_threshold: d.free_shipping_threshold,
        delivery_note: nul(d.delivery_note),
        announcement: nul(d.announcement),
        footer_about: nul(d.footer_about),
        // Online methods stay off until a real payment provider is integrated and tested.
        payment_methods: { ...d.payment_methods, online_card: false, instapay: false },
        demo_mode: d.demo_mode,
      })
      .eq("id", 1);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حفظ الإعدادات" };
  } catch (e) {
    return fail(e);
  }
}
