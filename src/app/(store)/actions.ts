"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type NewsletterState = { status: "idle" | "ok" | "error"; message?: string };

export async function subscribeNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const parsed = z.email().max(200).safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { status: "error", message: "من فضلك اكتب بريد إلكتروني صحيح" };
  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data, source: "homepage" });
  if (error && error.code !== "23505") return { status: "error", message: "حصلت مشكلة، حاول تاني بعد شوية" };
  return { status: "ok", message: "تم الاشتراك بنجاح — شكرًا لك!" };
}
