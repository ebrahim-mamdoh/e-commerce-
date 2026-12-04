import type { Metadata } from "next";
import { BrandManager, type AdminBrand } from "@/components/admin/brand-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";

export const metadata: Metadata = { title: "الماركات" };
export const dynamic = "force-dynamic";

export default async function AdminBrands() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("brands").select("id, slug, name, name_ar, logo_url, description, country, sort_order, is_featured, products(count)").order("sort_order").order("name");
  const brands: AdminBrand[] = (data ?? []).map(({ products, ...b }) => ({ ...b, product_count: (products as unknown as { count: number }[])[0]?.count ?? 0 }));
  return (
    <div>
      <PageHeader title="الماركات" description="وجود الماركة هنا لا يعني وكالة رسمية — لا تكتب «موزع معتمد» إلا بعد التحقق." />
      <BrandManager brands={brands} />
    </div>
  );
}
