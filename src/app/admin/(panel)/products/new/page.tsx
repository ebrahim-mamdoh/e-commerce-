import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { EMPTY_PRODUCT, ProductForm } from "@/components/admin/product-form";
import { requireStaff } from "@/lib/admin";
import { getCatalogOptions } from "../options";

export const metadata: Metadata = { title: "منتج جديد" };

export default async function NewProduct() {
  const { supabase } = await requireStaff();
  const { categories, brands } = await getCatalogOptions(supabase);
  return (
    <div>
      <PageHeader title="منتج جديد" back={{ href: "/admin/products", label: "المنتجات" }} description="المنتج يتحفظ كمسودة لحد ما تغيّر حالته لـ «منشور»." />
      <ProductForm initial={EMPTY_PRODUCT} categories={categories} brands={brands} />
    </div>
  );
}
