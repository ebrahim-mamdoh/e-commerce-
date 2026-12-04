"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/supabase/env";
import { phoneSchema } from "@/lib/validation";

export type AuthState = { status: "idle" | "error" | "ok"; message?: string; email?: string };

/** Only allow same-site relative redirects (prevents open redirects). */
function safeNext(raw: FormDataEntryValue | null, fallback: string) {
  const v = typeof raw === "string" ? raw : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

const loginSchema = z.object({
  email: z.email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور قصيرة"),
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message, email };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const msg = /confirm/i.test(error.message)
      ? "لازم تأكد بريدك الإلكتروني الأول — راجع رسالة التأكيد في بريدك"
      : "البريد الإلكتروني أو كلمة المرور غير صحيحة";
    return { status: "error", message: msg, email };
  }
  redirect(safeNext(formData.get("next"), "/account"));
}

const registerSchema = z
  .object({
    full_name: z.string().trim().min(3, "اكتب اسمك بالكامل").max(80),
    phone: phoneSchema,
    email: z.email("البريد الإلكتروني غير صحيح"),
    password: z.string().min(8, "كلمة المرور لازم تكون 8 حروف على الأقل").max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "كلمتا المرور غير متطابقتين", path: ["confirm"] });

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const parsed = registerSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
    email,
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message, email };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name, phone: parsed.data.phone },
      emailRedirectTo: `${SITE_URL}/login`,
    },
  });
  if (error) {
    const msg = /already|registered|exists/i.test(error.message)
      ? "البريد ده مسجل قبل كده — سجّل دخول"
      : /rate|limit/i.test(error.message)
        ? "محاولات كتير في وقت قصير، حاول بعد شوية"
        : "تعذر إنشاء الحساب الآن، حاول تاني";
    return { status: "error", message: msg, email };
  }
  if (data.session) redirect(safeNext(formData.get("next"), "/account"));
  return { status: "ok", message: "تم إنشاء الحساب! راجع بريدك الإلكتروني لتأكيد الحساب ثم سجّل دخول.", email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
