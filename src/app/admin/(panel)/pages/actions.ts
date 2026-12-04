"use server";
import { z } from "zod";
import { fail, refreshStorefront, requireStaff, type ActionResult } from "@/lib/admin";

const schema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "الرابط: حروف إنجليزية صغيرة وأرقام وشرطات"),
  title: z.string().trim().min(2, "العنوان مطلوب").max(120),
  body: z.string().max(30000),
  is_published: z.boolean(),
});
export type PageInput = z.input<typeof schema>;

export async function savePage(input: PageInput, originalSlug?: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, message: p.error.issues[0].message };
    const { error } = originalSlug ? await supabase.from("content_pages").update(p.data).eq("slug", originalSlug) : await supabase.from("content_pages").insert(p.data);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حفظ الصفحة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePage(slug: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireStaff();
    const { error } = await supabase.from("content_pages").delete().eq("slug", slug);
    if (error) return fail(error);
    refreshStorefront();
    return { ok: true, message: "تم حذف الصفحة" };
  } catch (e) {
    return fail(e);
  }
}
