"use client";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { inputCls } from "./ui";

export type PickerProduct = { id: string; name_ar: string; sku: string; category: string };

/** ISO → value for <input type="datetime-local"> in the browser's timezone. */
export function toLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/** datetime-local value (browser timezone) → ISO, or null. */
export function fromLocalInput(v: string) {
  return v ? new Date(v).toISOString() : null;
}

export function ProductPicker({ products, value, onChange, max = 300 }: { products: PickerProduct[]; value: string[]; onChange: (ids: string[]) => void; max?: number }) {
  const [q, setQ] = useState("");
  const selected = new Set(value);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? products.filter((p) => `${p.name_ar} ${p.sku} ${p.category}`.toLowerCase().includes(s)) : products).slice(0, 60);
  }, [q, products]);
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {value.map((id) => (
            <li key={id} className="inline-flex max-w-full items-center gap-1 rounded-full bg-gold-100 py-1 ps-3 pe-1 text-xs text-gold-800">
              <span className="truncate">{byId.get(id)?.name_ar ?? id}</span>
              <button type="button" aria-label="إزالة" onClick={() => onChange(value.filter((x) => x !== id))} className="grid size-5 place-items-center rounded-full hover:bg-gold-200">
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج لإضافته" className={`${inputCls} ps-9`} aria-label="بحث عن منتج" />
      </div>
      <ul className="mt-1 max-h-52 overflow-y-auto rounded-lg border border-ink-100">
        {matches.map((p) => (
          <li key={p.id}>
            <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-ink-100/60">
              <input
                type="checkbox"
                className="size-4 accent-gold-600"
                checked={selected.has(p.id)}
                disabled={!selected.has(p.id) && value.length >= max}
                onChange={(e) => onChange(e.target.checked ? [...value, p.id] : value.filter((x) => x !== p.id))}
              />
              <span className="line-clamp-1 flex-1">{p.name_ar}</span>
              <span className="shrink-0 text-xs text-ink-400">{p.category}</span>
            </label>
          </li>
        ))}
        {!matches.length && <li className="p-3 text-center text-sm text-ink-500">لا توجد نتائج</li>}
      </ul>
    </div>
  );
}
