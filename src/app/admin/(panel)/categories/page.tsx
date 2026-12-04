import type { Metadata } from "next";
import { CategoryManager, type AdminCategory } from "@/components/admin/category-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";

export const metadata: Metadata = { title: "الأقسام" };
export const dynamic = "force-dynamic";

export default async function AdminCategories() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("categories").select("id, parent_id, slug, name_ar, name_en, description, image_url, icon, sort_order, is_visible, is_featured, products(count)").order("sort_order");
  const categories: AdminCategory[] = (data ?? []).map(({ products, ...c }) => ({ ...c, product_count: (products as unknown as { count: number }[])[0]?.count ?? 0 }));
  return (
    <div>
      <PageHeader title="الأقسام" description="قسمين مستوى: قسم رئيسي وتحته أقسام فرعية. الأقسام المخفية لا تظهر في القائمة ولا في المتجر." />
      <CategoryManager categories={categories} />
    </div>
  );
}
