"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { phoneSchema } from "@/lib/validation";

export type ContactState = {
  status: "idle" | "ok" | "error";
  message?: string;
  values?: { name?: string; phone?: string; email?: string; message?: string };
};

const schema = z.object({
  name: z.string().trim().min(3, "اكتب اسمك").max(80),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("البريد الإلكتروني غير صحيح")]),
  message: z.string().trim().min(10, "الرسالة قصيرة جدًا").max(1500),
});

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = schema.safeParse(values);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "راجع البيانات", values };
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    message: parsed.data.message,
  });
  if (error) return { status: "error", message: "تعذر إرسال الرسالة الآن، حاول بعد شوية", values };
  return { status: "ok" };
}
