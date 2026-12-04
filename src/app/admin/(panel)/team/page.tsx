import type { Metadata } from "next";
import { AdminOnly } from "@/components/admin/admin-only";
import { TeamManager } from "@/components/admin/team-manager";
import { PageHeader } from "@/components/admin/ui";
import { getStaffContext } from "@/lib/admin";

export const metadata: Metadata = { title: "الفريق والصلاحيات" };
export const dynamic = "force-dynamic";

export default async function AdminTeam() {
  const ctx = await getStaffContext();
  if (ctx?.role !== "admin") return <AdminOnly />;
  const { data } = await ctx.supabase.from("profiles").select("id, full_name, email, role, created_at").in("role", ["staff", "admin"]).order("created_at");
  return (
    <div>
      <PageHeader title="الفريق والصلاحيات" description="الصلاحيات تتحقق في قاعدة البيانات نفسها (RLS) — مش مجرد إخفاء روابط." />
      <TeamManager members={(data ?? []) as never} me={ctx.userId} />
    </div>
  );
}
