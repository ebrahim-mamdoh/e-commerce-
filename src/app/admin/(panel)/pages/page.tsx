import type { Metadata } from "next";
import { PageManager, type AdminPage } from "@/components/admin/page-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";

export const metadata: Metadata = { title: "صفحات المحتوى" };
export const dynamic = "force-dynamic";

export default async function AdminPages() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("content_pages").select("slug, title, body, is_published, updated_at").order("title");
  return (
    <div>
      <PageHeader title="صفحات المحتوى" description="من نحن، سياسة الاستبدال، الشحن، الخصوصية، الأسئلة الشائعة..." />
      <PageManager pages={(data ?? []) as AdminPage[]} />
    </div>
  );
}
