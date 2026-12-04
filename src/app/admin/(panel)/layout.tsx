import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldX } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { getStaffContext } from "@/lib/admin";
import { getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة تحكم عاشور" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const ctx = await getStaffContext();
  if (!ctx) redirect("/admin/login");
  if (ctx.role !== "staff" && ctx.role !== "admin") {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <ShieldX className="mx-auto size-14 text-festival-600" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold">غير مصرح لك بدخول لوحة التحكم</h1>
          <p className="mt-2 text-ink-500">الحساب {ctx.email} ليس له صلاحيات إدارية.</p>
          <Link href="/" className="mt-6 inline-block rounded-xl bg-ink-900 px-5 py-3 font-semibold text-white">
            الرجوع للمتجر
          </Link>
        </div>
      </main>
    );
  }
  const settings = await getSettings();
  return (
    <AdminShell user={{ name: ctx.name, email: ctx.email, role: ctx.role }} demoMode={settings.demo_mode}>
      {children}
    </AdminShell>
  );
}
