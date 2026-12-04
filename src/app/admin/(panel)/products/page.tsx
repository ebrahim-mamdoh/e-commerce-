import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { Badge, PageHeader, Pager, Panel, Table, inputCls, td, th } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin";
import { cn, formatNumber, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "المنتجات" };
export const dynamic = "force-dynamic";
const PER_PAGE = 25;

const STATUS = { published: { label: "منشور", tone: "success" }, draft: { label: "مسودة", tone: "neutral" }, archived: { label: "مؤرشف", tone: "warning" } } as const;

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const q = one("q").trim().slice(0, 60);
  const status = one("status");
  const category = one("category");
  const page = Math.max(1, Number(one("page")) || 1);
  const { supabase } = await requireStaff();

  const { data: categories } = await supabase.from("categories").select("id, name_ar, parent_id").order("sort_order");
  let query = supabase
    .from("products")
    .select("id, slug, sku, name_ar, model, price, compare_at_price, status, is_featured, is_best_seller, is_new, is_demo, brand:brands(name), category:categories(name_ar), images:product_images(url, sort_order), inventory(quantity, low_stock_threshold)", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`name_ar.ilike.%${safe}%,name_en.ilike.%${safe}%,model.ilike.%${safe}%,sku.ilike.%${safe}%`);
  }
  if (status && status in STATUS) query = query.eq("status", status);
  if (category) {
    const ids = [category, ...(categories ?? []).filter((c) => c.parent_id === category).map((c) => c.id)];
    query = query.in("category_id", ids);
  }
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const href = (p: number) => {
    const u = new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(category && { category }), ...(p > 1 && { page: String(p) }) });
    return `/admin/products${u.size ? `?${u}` : ""}`;
  };
  const parents = (categories ?? []).filter((c) => !c.parent_id);

  return (
    <div>
      <PageHeader
        title="المنتجات"
        description={`${formatNumber(count ?? 0)} منتج`}
        actions={
          <Link href="/admin/products/new" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white hover:bg-ink-800">
            <Plus className="size-4" /> منتج جديد
          </Link>
        }
      />
      <Panel bodyClassName="p-0">
        <form className="flex flex-wrap gap-2 border-b border-ink-100 p-4" role="search">
          <input name="q" defaultValue={q} placeholder="بحث بالاسم أو الموديل أو SKU" className={cn(inputCls, "sm:w-72")} />
          <select name="status" defaultValue={status} className={cn(inputCls, "sm:w-40")} aria-label="الحالة">
            <option value="">كل الحالات</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select name="category" defaultValue={category} className={cn(inputCls, "sm:w-52")} aria-label="القسم">
            <option value="">كل الأقسام</option>
            {parents.map((p) => (
              <optgroup key={p.id} label={p.name_ar}>
                <option value={p.id}>كل {p.name_ar}</option>
                {(categories ?? []).filter((c) => c.parent_id === p.id).map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
              </optgroup>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white">تصفية</button>
          {(q || status || category) && <Link href="/admin/products" className="inline-flex h-10 items-center px-2 text-sm text-ink-500 hover:text-ink-900">مسح</Link>}
        </form>
        <Table>
          <thead>
            <tr>
              <th className={th}>المنتج</th>
              <th className={th}>القسم</th>
              <th className={th}>السعر</th>
              <th className={th}>المخزون</th>
              <th className={th}>الحالة</th>
              <th className={th}><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p) => {
              const images = (p.images as { url: string; sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);
              const inv = (Array.isArray(p.inventory) ? p.inventory[0] : p.inventory) as { quantity: number; low_stock_threshold: number } | null;
              const st = STATUS[p.status as keyof typeof STATUS];
              const brand = p.brand as unknown as { name: string } | null;
              const cat = p.category as unknown as { name_ar: string } | null;
              return (
                <tr key={p.id} className="hover:bg-ink-100/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                        {images[0] && <Image src={images[0].url} alt="" fill sizes="48px" className="object-contain p-1" />}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold text-ink-900 hover:text-gold-700">{p.name_ar}</Link>
                        <p className="text-xs text-ink-400">
                          {brand?.name ?? "مختارات عاشور"} · <span dir="ltr">{p.model}</span> · <span className="num">{p.sku}</span>
                        </p>
                        <div className="mt-1 flex gap-1">
                          {p.is_featured && <Badge tone="gold">مميز</Badge>}
                          {p.is_best_seller && <Badge tone="info">الأكثر مبيعًا</Badge>}
                          {p.is_new && <Badge tone="info">جديد</Badge>}
                          {p.is_demo && <Badge>بيانات تجريبية</Badge>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} text-ink-600`}>{cat?.name_ar}</td>
                  <td className={td}>
                    <p className="num font-semibold">{formatPrice(p.price)}</p>
                    {p.compare_at_price && <p className="num text-xs text-ink-400 line-through">{formatPrice(p.compare_at_price)}</p>}
                  </td>
                  <td className={td}>
                    {inv && inv.quantity <= 0 ? <Badge tone="danger">نفد</Badge> : inv && inv.quantity <= inv.low_stock_threshold ? <Badge tone="warning">{inv.quantity}</Badge> : <span className="num">{inv?.quantity ?? 0}</span>}
                  </td>
                  <td className={td}><Badge tone={st.tone}>{st.label}</Badge></td>
                  <td className={td}>
                    <ProductRowActions id={p.id} slug={p.slug} status={p.status as "draft" | "published" | "archived"} />
                  </td>
                </tr>
              );
            })}
            {!data?.length && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-ink-500">لا توجد منتجات مطابقة.</td>
              </tr>
            )}
          </tbody>
        </Table>
        <Pager page={page} pages={pages} href={href} />
      </Panel>
    </div>
  );
}
