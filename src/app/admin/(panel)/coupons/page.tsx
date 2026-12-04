import type { Metadata } from "next";
import { CouponManager, type AdminCoupon } from "@/components/admin/coupon-manager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";

export const metadata: Metadata = { title: "الكوبونات" };
export const dynamic = "force-dynamic";

export default async function AdminCoupons() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
  const coupons = (data ?? []).map((c) => ({ ...c, discount_value: Number(c.discount_value), min_order_total: Number(c.min_order_total), max_discount: c.max_discount == null ? null : Number(c.max_discount) })) as AdminCoupon[];
  return (
    <div>
      <PageHeader title="كوبونات الخصم" description="العميل يكتب الكود في صفحة إتمام الطلب. اضغط على حالة الكوبون لتفعيله أو إيقافه." />
      <CouponManager coupons={coupons} />
    </div>
  );
}
