import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { cache } from "react";
import { CATALOG_TAG } from "@/lib/data/catalog";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/types";

export type StaffContext = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  email: string;
  name: string;
  role: AppRole;
};

/** Resolves the signed-in user's role from the database (never from the client). */
export const getStaffContext = cache(async (): Promise<StaffContext | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select("role, full_name, email").eq("id", data.user.id).maybeSingle();
  const role = (profile?.role ?? "customer") as AppRole;
  return { supabase, userId: data.user.id, email: profile?.email ?? data.user.email ?? "", name: profile?.full_name || data.user.email || "", role };
});

export class ForbiddenError extends Error {
  constructor() {
    super("FORBIDDEN");
  }
}

/** Every admin server action starts with this. RLS still enforces the same rule in the database. */
export async function requireStaff() {
  const ctx = await getStaffContext();
  if (!ctx || (ctx.role !== "staff" && ctx.role !== "admin")) throw new ForbiddenError();
  return ctx;
}

export async function requireAdmin() {
  const ctx = await requireStaff();
  if (ctx.role !== "admin") throw new ForbiddenError();
  return ctx;
}

/** Make storefront pages reflect an admin change immediately. */
export function refreshStorefront() {
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

export type ActionResult<T = undefined> = { ok: true; message: string; data?: T } | { ok: false; message: string };

export function fail(error: unknown, fallback = "حصل خطأ، حاول تاني"): { ok: false; message: string } {
  if (error instanceof ForbiddenError) return { ok: false, message: "ليس لديك صلاحية لهذا الإجراء" };
  const e = error as { code?: string; message?: string } | null;
  if (e?.code === "23505") return { ok: false, message: "القيمة دي مستخدمة قبل كده (مثلًا الرابط أو الكود أو SKU)" };
  if (e?.code === "23503") return { ok: false, message: "لا يمكن الحذف لأن العنصر مرتبط ببيانات أخرى (منتجات أو أقسام فرعية) — انقلها أو أخفِ العنصر بدلًا من حذفه" };
  if (e?.code === "23514") return { ok: false, message: "قيمة غير صالحة — راجع البيانات (مثلًا السعر قبل الخصم لازم يكون أكبر من السعر)" };
  if (e?.code === "42501") return { ok: false, message: "ليس لديك صلاحية لهذا الإجراء" };
  return { ok: false, message: fallback };
}
