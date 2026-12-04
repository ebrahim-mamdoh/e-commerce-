import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { ProductGrid } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/section";
import type { PoolProduct } from "@/lib/data/catalog";
import { applyListing, hasActiveFilters, parseFilters, type Filters, type SearchParamsRecord } from "@/lib/listing";
import { cn, formatNumber, formatPrice } from "@/lib/utils";
import { ActiveChips, FilterSidebar, MobileFilters, SortSelect } from "./filter-panel";

type SubLink = { slug: string; name: string; count: number; active?: boolean };

function buildChips(filters: Filters, brandNames: Map<string, string>, attrLabels: Map<string, string>) {
  const chips: { label: string; param: string; value?: string; sep?: string }[] = [];
  for (const b of filters.brands) chips.push({ label: brandNames.get(b) ?? b, param: "brand", value: b });
  if (filters.min) chips.push({ label: `من ${formatPrice(filters.min)}`, param: "min" });
  if (filters.max) chips.push({ label: `حتى ${formatPrice(filters.max)}`, param: "max" });
  if (filters.inStock) chips.push({ label: "المتوفر فقط", param: "stock" });
  if (filters.onSale) chips.push({ label: "عليه خصم", param: "sale" });
  for (const [k, values] of Object.entries(filters.attrs))
    for (const v of values) chips.push({ label: `${attrLabels.get(k) ?? k}: ${v}`, param: `f_${k}`, value: v, sep: "|" });
  return chips;
}

function pageHref(basePath: string, sp: SearchParamsRecord, page: number) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (k === "page" || v == null) continue;
    p.set(k, Array.isArray(v) ? v[0] : v);
  }
  if (page > 1) p.set("page", String(page));
  const qs = p.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function Pagination({ page, pages, basePath, sp }: { page: number; pages: number; basePath: string; sp: SearchParamsRecord }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="الصفحات" className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={pageHref(basePath, sp, page - 1)} aria-label="الصفحة السابقة" className="grid size-10 place-items-center rounded-xl bg-white ring-1 ring-ink-200 hover:ring-ink-900">
          <ChevronRight className="size-4" />
        </Link>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-ink-400">…</span>}
          <Link
            href={pageHref(basePath, sp, n)}
            aria-current={n === page ? "page" : undefined}
            className={cn("num grid size-10 place-items-center rounded-xl text-sm font-semibold ring-1", n === page ? "bg-ink-900 text-white ring-ink-900" : "bg-white ring-ink-200 hover:ring-ink-900")}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link href={pageHref(basePath, sp, page + 1)} aria-label="الصفحة التالية" className="grid size-10 place-items-center rounded-xl bg-white ring-1 ring-ink-200 hover:ring-ink-900">
          <ChevronLeft className="size-4" />
        </Link>
      )}
    </nav>
  );
}

export function ListingView({
  pool,
  searchParams,
  basePath,
  subcategories,
  keepOrder = false,
  emptyTitle = "مفيش منتجات مطابقة",
}: {
  pool: PoolProduct[];
  searchParams: SearchParamsRecord;
  basePath: string;
  subcategories?: SubLink[];
  keepOrder?: boolean;
  emptyTitle?: string;
}) {
  const filters = parseFilters(searchParams);
  const { items, total, page, pages, facets } = applyListing(pool, filters, { keepOrder });
  const brandNames = new Map(facets.brands.map((b) => [b.slug, b.name]));
  const attrLabels = new Map(facets.attributes.map((a) => [a.key, a.label]));
  const chips = buildChips(filters, brandNames, attrLabels);
  const active = hasActiveFilters(filters);

  return (
    <div className="flex items-start gap-6">
      <FilterSidebar facets={facets} filters={filters} subcategories={subcategories} />
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-500" aria-live="polite">
            <span className="num font-bold text-ink-900">{formatNumber(total)}</span> منتج
          </p>
          <div className="flex items-center gap-2">
            <MobileFilters facets={facets} filters={filters} subcategories={subcategories} total={total} activeCount={chips.length} />
            <SortSelect value={filters.sort} />
          </div>
        </div>
        {chips.length > 0 && (
          <div className="mb-4">
            <ActiveChips chips={chips} />
          </div>
        )}
        <h2 className="sr-only">المنتجات</h2>
        {items.length ? (
          <ProductGrid products={items} className="xl:grid-cols-4" />
        ) : (
          <EmptyState
            icon={<SearchX className="size-7" />}
            title={emptyTitle}
            description={active ? "جرّب تشيل بعض الفلاتر أو توسّع نطاق السعر." : "تابعنا — بنضيف منتجات جديدة باستمرار."}
          />
        )}
        <Pagination page={page} pages={pages} basePath={basePath} sp={searchParams} />
      </div>
    </div>
  );
}
