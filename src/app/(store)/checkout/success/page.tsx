import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/cart/order-confirmation";

export const metadata: Metadata = { title: "تم استلام طلبك", robots: { index: false } };

export default async function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const { order } = await searchParams;
  return (
    <div className="container-page py-8">
      <OrderConfirmation orderNumber={(Array.isArray(order) ? order[0] : order) ?? ""} />
    </div>
  );
}
