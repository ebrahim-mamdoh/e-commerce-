import type { Metadata } from "next";
import Link from "next/link";
import { HomepageManager, type AdminBanner, type AdminSection } from "@/components/admin/homepage-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";

export const metadata: Metadata = { title: "الصفحة الرئيسية" };
export const dynamic = "force-dynamic";

export default async function AdminHomepage() {
  const { supabase } = await requireStaff();
  const [{ data: banners }, { data: sections }, { data: cats }, { data: promos }] = await Promise.all([
    supabase.from("banners").select("*").order("placement").order("sort_order"),
    supabase.from("homepage_sections").select("*").order("sort_order"),
    supabase.from("categories").select("slug, name_ar, parent_id").order("sort_order"),
    supabase.from("promotions").select("slug, title").order("sort_order"),
  ]);
  const departments = (cats ?? []).filter((c) => !c.parent_id).map((c) => ({ value: c.slug, label: c.name_ar }));
  const categories = (cats ?? []).filter((c) => c.parent_id).map((c) => ({ value: c.slug, label: c.name_ar }));
  return (
    <div>
      <PageHeader
        title="الصفحة الرئيسية"
        description="البانرات وترتيب الأقسام. التغييرات تظهر في المتجر خلال ثوانٍ."
        actions={<Link href="/" target="_blank" className="inline-flex h-10 items-center rounded-lg border border-ink-200 bg-white px-4 text-sm font-semibold hover:border-ink-900">معاينة المتجر</Link>}
      />
      <HomepageManager
        banners={(banners ?? []) as AdminBanner[]}
        sections={(sections ?? []) as AdminSection[]}
        departments={departments}
        categories={categories}
        promotions={(promos ?? []).map((p) => ({ value: p.slug, label: p.title }))}
      />
    </div>
  );
}
