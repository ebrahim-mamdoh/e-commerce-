import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { requireStaff } from "@/lib/admin";
import { formatDateTime } from "@/lib/utils";
import { getCatalogOptions } from "../options";

export const metadata: Metadata = { title: "تعديل منتج" };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase } = await requireStaff();
  const [{ data: p }, options] = await Promise.all([
    supabase
      .from("products")
      .select("*, images:product_images(url, alt, sort_order), specs:product_specifications(group_name, label, value, is_key, sort_order), attributes:product_attributes(key, label, value), inventory(quantity, low_stock_threshold)")
      .eq("id", id)
      .maybeSingle(),
    getCatalogOptions(supabase),
  ]);
  if (!p) notFound();

  const bySort = <T extends { sort_order: number }>(a: T[]) => [...a].sort((x, y) => x.sort_order - y.sort_order);
  const inv = (Array.isArray(p.inventory) ? p.inventory[0] : p.inventory) as { quantity: number; low_stock_threshold: number } | null;
  const s = (x: unknown) => (x == null ? "" : String(x));
  const initial: ProductFormValues = {
    name_ar: p.name_ar,
    name_en: s(p.name_en),
    slug: p.slug,
    sku: p.sku,
    model: s(p.model),
    brand_id: s(p.brand_id),
    category_id: p.category_id,
    price: s(p.price),
    compare_at_price: s(p.compare_at_price),
    short_description: s(p.short_description),
    description: s(p.description),
    key_features: (p.key_features as string[]).join("\n"),
    warranty_months: s(p.warranty_months),
    warranty_text: s(p.warranty_text),
    color: s(p.color),
    tags: (p.tags as string[]).join("، "),
    status: p.status,
    is_featured: p.is_featured,
    is_best_seller: p.is_best_seller,
    is_new: p.is_new,
    sort_order: s(p.sort_order),
    stock: s(inv?.quantity ?? 0),
    low_stock_threshold: s(inv?.low_stock_threshold ?? 3),
    images: bySort(p.images as { url: string; alt: string | null; sort_order: number }[]).map((i) => ({ url: i.url, alt: s(i.alt) })),
    specs: bySort(p.specs as { group_name: string; label: string; value: string; is_key: boolean; sort_order: number }[]).map(({ group_name, label, value, is_key }) => ({ group_name, label, value, is_key })),
    attributes: (p.attributes as { key: string; label: string; value: string }[]).map(({ key, label, value }) => ({ key, label, value })),
  };

  return (
    <div>
      <PageHeader
        title={p.name_ar}
        back={{ href: "/admin/products", label: "المنتجات" }}
        description={`آخر تعديل: ${formatDateTime(p.updated_at)}`}
        actions={p.is_demo ? <Badge tone="warning">بيانات تجريبية — راجع السعر والمواصفات قبل الإطلاق</Badge> : undefined}
      />
      <ProductForm key={p.updated_at} id={p.id} initial={initial} categories={options.categories} brands={options.brands} />
    </div>
  );
}
