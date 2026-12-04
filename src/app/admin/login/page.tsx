import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand/logo";
import { LoginForm } from "@/components/account/auth-forms";
import { getStaffContext } from "@/lib/admin";

export const metadata: Metadata = { title: "دخول لوحة التحكم", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/admin") ? next : "/admin";
  const ctx = await getStaffContext();
  if (ctx && (ctx.role === "staff" || ctx.role === "admin")) redirect(target);

  return (
    <main className="grid min-h-dvh place-items-center bg-ink-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Wordmark className="text-5xl" />
          <p className="mt-2 text-sm text-gold-300">لوحة تحكم عاشور</p>
        </div>
        <div className="rounded-card bg-white p-6 sm:p-8">
          <h1 className="text-xl font-bold">تسجيل دخول الإدارة</h1>
          <p className="mb-5 mt-1 text-sm text-ink-500">للموظفين والمديرين فقط.</p>
          {ctx && <p className="mb-4 rounded-xl bg-festival-100 p-3 text-sm text-festival-700">الحساب الحالي ({ctx.email}) ليس له صلاحية دخول لوحة التحكم.</p>}
          <LoginForm next={target} admin />
        </div>
      </div>
    </main>
  );
}
