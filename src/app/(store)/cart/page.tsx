import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/section";
import { CartView } from "@/components/cart/cart-view";
import { getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "سلة التسوق", robots: { index: false } };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "سلة التسوق" }]} />
      <h1 className="mb-5 text-2xl font-bold sm:text-[28px]">سلة التسوق</h1>
      <CartView shippingFee={settings.default_shipping_fee} freeThreshold={settings.free_shipping_threshold} />
    </div>
  );
}
