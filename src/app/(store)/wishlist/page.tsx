import type { Metadata } from "next";
import { WishlistView } from "@/components/cart/saved-lists";
import { Breadcrumbs } from "@/components/ui/section";

export const metadata: Metadata = { title: "المفضلة", robots: { index: false } };

export default function WishlistPage() {
  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "المفضلة" }]} />
      <h1 className="mb-5 text-2xl font-bold sm:text-[28px]">المفضلة</h1>
      <WishlistView />
    </div>
  );
}
