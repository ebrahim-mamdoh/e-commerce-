"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Facets, Filters, SortKey } from "@/lib/listing";
import { SORTS } from "@/lib/listing";
import { cn, formatNumber } from "@/lib/utils";

type SubLink = { slug: string; name: string; count: number; active?: boolean };

function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    next.delete("page");
    const qs = next.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { update, pending, params };
}

function Group({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-ink-100 py-4 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-ink-400 transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function Check({ checked, onChange, label, count }: { checked: boolean; onChange: () => void; label: string; count?: number }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm hover:bg-canvas", count === 0 && !checked && "opacity-50")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="size-[18px] shrink-0 rounded accent-ink-900" />
      <span className="flex-1 text-ink-800">{label}</span>
      {count != null && <span className="num text-xs text-ink-400">{count}</span>}
    </label>
  );
}

function PanelBody({ facets, filters, subcategories }: { facets: Facets; filters: Filters; subcategories?: SubLink[] }) {
  const { update } = useQueryUpdater();
  const [min, setMin] = useState(filters.min?.toString() ?? "");
  const [max, setMax] = useState(filters.max?.toString() ?? "");
  const rangeKey = `${filters.min ?? ""}|${filters.max ?? ""}`;
  const [seenRange, setSeenRange] = useState(rangeKey);
  if (seenRange !== rangeKey) {
    setSeenRange(rangeKey);
    setMin(filters.min?.toString() ?? "");
    setMax(filters.max?.toString() ?? "");
  }

  const toggleList = (key: string, value: string, sep = ",") =>
    update((p) => {
      const cur = (p.get(key) ?? "").split(sep).filter(Boolean);
      const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
      if (next.length) p.set(key, next.join(sep));
      else p.delete(key);
    });

  return (
    <div>
      {subcategories && subcategories.length > 0 && (
        <Group title="الأقسام">
          <ul className="space-y-0.5">
            {subcategories.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/category/${s.slug}`}
                  className={cn("flex items-center justify-between rounded-lg px-1 py-1.5 text-sm hover:bg-canvas", s.active ? "font-bold text-gold-700" : "text-ink-800")}
                >
                  {s.name}
                  <span className="num text-xs text-ink-400">{s.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Group>
      )}

      <Group title="السعر (ج.م)">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update((p) => {
              if (Number(min) > 0) p.set("min", String(Math.floor(Number(min))));
              else p.delete("min");
              if (Number(max) > 0) p.set("max", String(Math.ceil(Number(max))));
              else p.delete("max");
            });
          }}
        >
          <label className="sr-only" htmlFor="price-min">من</label>
          <input
            id="price-min"
            inputMode="numeric"
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder={formatNumber(facets.price.min)}
            className="num h-10 w-full min-w-0 rounded-lg border border-ink-200 px-2.5 text-sm focus:border-gold-500 focus:outline-none"
          />
          <span className="text-ink-400">–</span>
          <label className="sr-only" htmlFor="price-max">إلى</label>
          <input
            id="price-max"
            inputMode="numeric"
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder={formatNumber(facets.price.max)}
            className="num h-10 w-full min-w-0 rounded-lg border border-ink-200 px-2.5 text-sm focus:border-gold-500 focus:outline-none"
          />
          <button type="submit" className="h-10 shrink-0 rounded-lg bg-ink-900 px-3 text-sm font-semibold text-white hover:bg-ink-800">
            تطبيق
          </button>
        </form>
      </Group>

      <Group title="التوفر والعروض">
        <Check
          checked={filters.inStock}
          onChange={() => update((p) => (filters.inStock ? p.delete("stock") : p.set("stock", "1")))}
          label="المتوفر فقط"
          count={facets.inStockCount}
        />
        <Check
          checked={filters.onSale}
          onChange={() => update((p) => (filters.onSale ? p.delete("sale") : p.set("sale", "1")))}
          label="عليه خصم"
          count={facets.onSaleCount}
        />
      </Group>

      {facets.brands.length > 1 && (
        <Group title="الماركة">
          <div className="max-h-64 overflow-y-auto pe-1">
            {facets.brands.map((b) => (
              <Check key={b.slug} checked={filters.brands.includes(b.slug)} onChange={() => toggleList("brand", b.slug)} label={b.name} count={b.count} />
            ))}
          </div>
        </Group>
      )}

      {facets.attributes.map((a) => (
        <Group key={a.key} title={a.label} defaultOpen={a.values.length <= 6}>
          <div className="max-h-56 overflow-y-auto pe-1">
            {a.values.map((v) => (
              <Check
                key={v.value}
                checked={(filters.attrs[a.key] ?? []).includes(v.value)}
                onChange={() => toggleList(`f_${a.key}`, v.value, "|")}
                label={v.value}
                count={v.count}
              />
            ))}
          </div>
        </Group>
      ))}
    </div>
  );
}

export function FilterSidebar(props: { facets: Facets; filters: Filters; subcategories?: SubLink[] }) {
  return (
    <aside className="hidden w-[260px] shrink-0 lg:block" aria-label="تصفية النتائج">
      <div className="sticky top-[140px] max-h-[calc(100dvh-160px)] overflow-y-auto rounded-card bg-surface px-4 ring-1 ring-ink-200/60">
        <PanelBody {...props} />
      </div>
    </aside>
  );
}

export function MobileFilters(props: { facets: Facets; filters: Filters; subcategories?: SubLink[]; total: number; activeCount: number }) {
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  const query = params.toString();
  const [seenquery, setSeenquery] = useState(query);
  if (seenquery !== query) {
    setSeenquery(query);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 text-sm font-semibold text-ink-900 lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        تصفية
        {props.activeCount > 0 && <span className="num grid size-5 place-items-center rounded-full bg-gold-500 text-[11px] text-ink-950">{props.activeCount}</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="تصفية النتائج">
          <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] animate-fade-up flex-col rounded-t-[22px] bg-white">
            <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
              <p className="text-base font-bold">تصفية النتائج</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="grid size-9 place-items-center rounded-full hover:bg-ink-100">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4">
              <PanelBody facets={props.facets} filters={props.filters} subcategories={props.subcategories} />
            </div>
            <div className="border-t border-ink-100 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => setOpen(false)} className="h-12 w-full rounded-xl bg-ink-900 font-bold text-white">
                عرض {formatNumber(props.total)} منتج
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SortSelect({ value }: { value: SortKey }) {
  const { update, pending } = useQueryUpdater();
  return (
    <label className="flex items-center gap-2 text-sm text-ink-500">
      <span className="hidden sm:inline">ترتيب حسب</span>
      <select
        value={value}
        aria-label="ترتيب النتائج"
        onChange={(e) => update((p) => (e.target.value === "featured" ? p.delete("sort") : p.set("sort", e.target.value)))}
        className={cn("h-10 rounded-xl border border-ink-200 bg-white pe-8 ps-3 text-sm font-medium text-ink-900 focus:border-gold-500 focus:outline-none", pending && "opacity-60")}
      >
        {Object.entries(SORTS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ActiveChips({ chips }: { chips: { label: string; param: string; value?: string; sep?: string }[] }) {
  const { update } = useQueryUpdater();
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={`${c.param}-${c.value ?? ""}`}
          type="button"
          onClick={() =>
            update((p) => {
              if (!c.value) return p.delete(c.param);
              const sep = c.sep ?? ",";
              const next = (p.get(c.param) ?? "").split(sep).filter((v) => v && v !== c.value);
              if (next.length) p.set(c.param, next.join(sep));
              else p.delete(c.param);
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 py-1.5 pe-2.5 ps-3 text-[13px] font-medium text-white hover:bg-ink-800"
        >
          {c.label}
          <X className="size-3.5" aria-label="إزالة" />
        </button>
      ))}
      <button
        type="button"
        onClick={() =>
          update((p) => {
            for (const k of [...p.keys()]) if (k !== "q" && k !== "sort") p.delete(k);
          })
        }
        className="text-[13px] font-semibold text-festival-600 hover:underline"
      >
        مسح الكل
      </button>
    </div>
  );
}
