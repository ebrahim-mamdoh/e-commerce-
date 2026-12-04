import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/auth-forms";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect(target);
  return (
    <div className="container-page flex justify-center py-10">
      <div className="w-full max-w-md rounded-card bg-surface p-6 ring-1 ring-ink-200/60 sm:p-8">
        <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
        <p className="mb-6 mt-1 text-sm text-ink-500">ادخل لحسابك عشان تتابع طلباتك وعناوينك.</p>
        <LoginForm next={target} />
      </div>
    </div>
  );
}
