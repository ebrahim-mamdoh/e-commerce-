"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { addressSchema, phoneSchema, type AddressInput } from "@/lib/validation";

export type ActionResult = { ok: boolean; message: string };

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("UNAUTHENTICATED");
  return { supabase, user: data.user };
}

const profileSchema = z.object({ full_name: z.string().trim().min(3, "اكتب اسمك بالكامل").max(80), phone: z.union([z.literal(""), phoneSchema]) });

export async function updateProfile(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = profileSchema.safeParse({ full_name: formData.get("full_name"), phone: formData.get("phone") ?? "" });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("profiles").update({ full_name: parsed.data.full_name, phone: parsed.data.phone || null }).eq("id", user.id);
  if (error) return { ok: false, message: "تعذر حفظ البيانات" };
  revalidatePath("/account");
  return { ok: true, message: "تم حفظ بياناتك" };
}

export async function changePassword(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, message: "كلمة المرور لازم تكون 8 حروف على الأقل" };
  if (password !== String(formData.get("confirm") ?? "")) return { ok: false, message: "كلمتا المرور غير متطابقتين" };
  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: "تعذر تغيير كلمة المرور" };
  return { ok: true, message: "تم تغيير كلمة المرور" };
}

export async function saveAddress(input: AddressInput, id?: string): Promise<ActionResult> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { supabase, user } = await requireUser();
  const row = { ...parsed.data, building: parsed.data.building || null, floor: parsed.data.floor || null, notes: parsed.data.notes || null, is_default: Boolean(parsed.data.is_default), user_id: user.id };
  if (row.is_default) await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = id ? await supabase.from("addresses").update(row).eq("id", id).eq("user_id", user.id) : await supabase.from("addresses").insert(row);
  if (error) return { ok: false, message: "تعذر حفظ العنوان" };
  revalidatePath("/account/addresses");
  return { ok: true, message: "تم حفظ العنوان" };
}

export async function deleteAddress(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { ok: false, message: "تعذر حذف العنوان" };
  revalidatePath("/account/addresses");
  return { ok: true, message: "تم حذف العنوان" };
}
