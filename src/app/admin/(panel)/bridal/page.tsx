import type { Metadata } from "next";
import { BridalManager, type AdminBridal } from "@/components/admin/bridal-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { getPickerProducts } from "../picker-data";

export const metadata: Metadata = { title: "جهاز العروسة" };
export const dynamic = "force-dynamic";

export default async function AdminBridal() {
  const { supabase } = await requireStaff();
  const [{ data }, products, { data: priceRows }] = await Promise.all([
    supabase.from("bridal_packages").select("*, items:bridal_package_items(product_id, quantity, is_optional, sort_order)").order("sort_order"),
    getPickerProducts(supabase),
    supabase.from("products").select("id, price").neq("status", "archived").limit(1000),
  ]);
  const packages: AdminBridal[] = (data ?? []).map((p) => ({
    ...p,
    package_price: p.package_price == null ? null : Number(p.package_price),
    items: [...(p.items as { product_id: string; quantity: number; is_optional: boolean; sort_order: number }[])].sort((a, b) => a.sort_order - b.sort_order).map(({ product_id, quantity, is_optional }) => ({ product_id, quantity, is_optional })),
  }));
  const prices = Object.fromEntries((priceRows ?? []).map((r) => [r.id, Number(r.price)]));
  return (
    <div>
      <PageHeader title="باقات جهاز العروسة" description="كل باقة مجموعة منتجات. العميل يقدر يشيل المنتجات «الاختيارية» قبل الإضافة للسلة. السعر النهائي يتأكد مع فريق المبيعات." />
      <BridalManager packages={packages} products={products} prices={prices} />
    </div>
  );
}
