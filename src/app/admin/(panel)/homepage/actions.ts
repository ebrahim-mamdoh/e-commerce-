"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const iso = z.string().datetime({ offset: true }).nullable();
const href = z.string().trim().max(300).refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://"), "الرابط لازم يبدأ بـ / أو https://");

const bannerSchema = z.object({
  placement: z.enum(["hero", "promo", "strip"]),
  eyebrow: z.string().trim().max(60).optional().default(""),
  title: z.string().trim().min(2, "العنوان مطلوب").max(120),
  subtitle: z.string().trim().max(240).optional().default(""),
  cta_label: z.string().trim().max(40).optional().default(""),
  cta_href: href,
  image_url: z.string().trim().max(600).nullable(),
  theme: z.enum(["red", "gold", "dark", "navy", "light"]),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_active: z.boolean(),
  starts_at: iso,
  ends_at: iso,
});
export type BannerInput = z.input<typeof bannerSchema>;

export async function saveBanner(input: BannerInput, id?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = bannerSchema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const d = p.data;
    if (d.starts_at && d.ends_at && d.ends_at <= d.starts_at) return { ok: false, message: "تاريخ النهاية لازم يكون بعد البداية" };
    const row = { ...d, eyebrow: d.eyebrow || null, subtitle: d.subtitle || null, cta_label: d.cta_label || null, cta_href: d.cta_href || null, image_url: d.image_url || null };
    const { error } = id ? await supabase.from("banners").update(row).eq("id", id) : await supabase.from("banners").insert(row);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: id ? "تم حفظ البانر" : "تم إضافة البانر" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف البانر" };
  } catch (e) {
    return fail(e);
  }
}

const sectionSchema = z.object({
  title: z.string().trim().min(2, "العنوان مطلوب").max(120),
  subtitle: z.string().trim().max(240).optional().default(""),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_visible: z.boolean(),
  config: z.record(z.string(), z.unknown()),
});
export type SectionInput = z.input<typeof sectionSchema>;

export async function saveSection(input: SectionInput, id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = sectionSchema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    if (JSON.stringify(p.data.config).length > 20000) return { ok: false, message: "الإعدادات كبيرة جدًا" };
    const { error } = await supabase.from("homepage_sections").update({ ...p.data, subtitle: p.data.subtitle || null }).eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حفظ القسم" };
  } catch (e) {
    return fail(e);
  }
}

export async function createRailSection(title: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const t = title.trim();
    if (t.length < 2) return { ok: false, message: "اكتب عنوان القسم" };
    const { data: last } = await supabase.from("homepage_sections").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("homepage_sections").insert({
      key: `rail-${Date.now().toString(36)}`,
      title: t,
      section_type: "product_rail",
      config: { source: "featured", limit: 12 },
      sort_order: (last?.sort_order ?? 0) + 10,
      is_visible: false,
    });
    if (error) return fail(error);
    return { ok: true, message: "تم إنشاء القسم (مخفي) — عدّل إعداداته ثم أظهره" };
  } catch (e) {
    return fail(e);
  }
}

export async function moveSection(id: string, direction: -1 | 1): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { data } = await supabase.from("homepage_sections").select("id, sort_order").order("sort_order");
    const list = data ?? [];
    const i = list.findIndex((s) => s.id === id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= list.length) return { ok: true, message: "لا تغيير" };
    [list[i], list[j]] = [list[j], list[i]];
    for (const [idx, s] of list.entries()) {
      const want = (idx + 1) * 10;
      if (s.sort_order !== want) {
        const { error } = await supabase.from("homepage_sections").update({ sort_order: want }).eq("id", s.id);
        if (error) return fail(error);
      }
    }
    refreshStorefront();
    return { ok: true, message: "تم تغيير الترتيب" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteSection(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("homepage_sections").delete().eq("id", id);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف القسم" };
  } catch (e) {
    return fail(e);
  }
}
