import type { Metadata } from "next";
import { PromotionManager, type AdminPromotion } from "@/components/admin/promotion-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { getPickerProducts } from "../picker-data";

export const metadata: Metadata = { title: "العروض" };
export const dynamic = "force-dynamic";

export default async function AdminPromotions() {
  const { supabase } = await requireStaff();
  const [{ data }, products] = await Promise.all([
    supabase.from("promotions").select("id, slug, title, subtitle, description, badge, image_url, theme, starts_at, ends_at, is_active, is_demo, sort_order, items:promotion_products(product_id)").order("sort_order"),
    getPickerProducts(supabase),
  ]);
  const promotions: AdminPromotion[] = (data ?? []).map(({ items, ...p }) => ({ ...p, product_ids: (items as { product_id: string }[]).map((i) => i.product_id) }));
  return (
    <div>
      <PageHeader title="العروض والحملات" description="كل عرض له صفحة خاصة في /offers وبيظهر في صفحة العروض طول ما هو مفعّل وداخل مدته. لا تعلن عن خصم غير مؤكد." />
      <PromotionManager promotions={promotions} products={products} />
    </div>
  );
}
