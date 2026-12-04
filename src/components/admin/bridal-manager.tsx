"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteBridalPackage, saveBridalPackage, type BridalInput } from "@/app/admin/(panel)/bridal/actions";
import { buttonClass } from "@/components/ui/button";
import { formatPrice, slugify } from "@/lib/utils";
import { ConfirmButton, ImageField, Modal, useAction } from "./client-ui";
import { ProductPicker, type PickerProduct } from "./pickers";
import { Badge, Field, inputCls } from "./ui";

type Tier = "essential" | "kitchen" | "large" | "complete" | "premium" | "custom";
type Item = { product_id: string; quantity: number; is_optional: boolean };
export type AdminBridal = { id: string; slug: string; name: string; tier: Tier; tagline: string | null; description: string | null; highlights: string[]; image_url: string | null; package_price: number | null; is_published: boolean; is_demo: boolean; sort_order: number; items: Item[] };

const TIERS: Record<Tier, string> = { essential: "أساسية", kitchen: "مطبخ", large: "أجهزة كبيرة", complete: "متكاملة", premium: "بريميوم", custom: "اعملها بنفسك" };

export function BridalManager({ packages, products, prices }: { packages: AdminBridal[]; products: PickerProduct[]; prices: Record<string, number> }) {
  const [editing, setEditing] = useState<{ id?: string; values: BridalInput } | null>(null);
  const open = (p?: AdminBridal) =>
    setEditing(
      p
        ? { id: p.id, values: { name: p.name, slug: p.slug, tier: p.tier, tagline: p.tagline ?? "", description: p.description ?? "", highlights: p.highlights, image_url: p.image_url, package_price: p.package_price, is_published: p.is_published, sort_order: p.sort_order, items: p.items } }
        : { values: { name: "", slug: "", tier: "complete", tagline: "", description: "", highlights: [], image_url: null, package_price: null, is_published: false, sort_order: 0, items: [] } },
    );
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => open()} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> باقة جديدة
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {packages.map((p) => {
          const sum = p.items.filter((i) => !i.is_optional).reduce((s, i) => s + (prices[i.product_id] ?? 0) * i.quantity, 0);
          return (
            <article key={p.id} className="flex gap-3 rounded-xl bg-white p-4 shadow-card ring-1 ring-ink-200/70">
              <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                {p.image_url && <Image src={p.image_url} alt="" fill sizes="80px" className="object-contain p-1" />}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold">{p.name}</h3>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge tone={p.is_published ? "success" : "neutral"}>{p.is_published ? "منشورة" : "مخفية"}</Badge>
                  <Badge tone="gold">{TIERS[p.tier]}</Badge>
                  {p.is_demo && <Badge tone="warning">تجريبي</Badge>}
                </div>
                <p className="mt-1.5 text-xs text-ink-500">
                  <span className="num">{p.items.length}</span> منتج · مجموع الأساسي <span className="num">{formatPrice(sum)}</span>
                  {p.package_price != null && <> · سعر الباقة <span className="num">{formatPrice(p.package_price)}</span></>}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <Link href={`/bridal/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:underline">
                    <ExternalLink className="size-3.5" /> عرض
                  </Link>
                  <div className="flex">
                    <button type="button" onClick={() => open(p)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label={`تعديل ${p.name}`}>
                      <Pencil className="size-4" />
                    </button>
                    <ConfirmButton onConfirm={() => deleteBridalPackage(p.id)} label="" className="px-2" confirmText={`حذف باقة «${p.name}»؟`} />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {editing && <BridalDialog key={editing.id ?? "new"} id={editing.id} initial={editing.values} products={products} prices={prices} onClose={() => setEditing(null)} />}
    </>
  );
}

function BridalDialog({ id, initial, products, prices, onClose }: { id?: string; initial: BridalInput; products: PickerProduct[]; prices: Record<string, number>; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [highlights, setHighlights] = useState(initial.highlights.join("\n"));
  const { run, pending } = useAction();
  const set = <K extends keyof BridalInput>(k: K, val: BridalInput[K]) => setV((s) => ({ ...s, [k]: val }));
  const items = v.items as Item[];
  const byId = new Map(products.map((p) => [p.id, p]));
  const setItems = (next: Item[]) => set("items", next);
  const sum = items.filter((i) => !i.is_optional).reduce((s, i) => s + (prices[i.product_id] ?? 0) * i.quantity, 0);
  return (
    <Modal open onClose={onClose} title={id ? "تعديل الباقة" : "باقة جديدة"} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveBridalPackage({ ...v, highlights: highlights.split("\n").map((h) => h.trim()).filter(Boolean) }, id), { onSuccess: onClose });
        }}
      >
        <Field label="اسم الباقة *">
          <input required value={v.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
        </Field>
        <Field label="الرابط (slug) *">
          <input required dir="ltr" value={v.slug} onChange={(e) => set("slug", slugify(e.target.value) || e.target.value.toLowerCase())} className={inputCls} />
        </Field>
        <Field label="المستوى">
          <select value={v.tier} onChange={(e) => set("tier", e.target.value as Tier)} className={inputCls}>
            {Object.entries(TIERS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="سعر الباقة (اختياري)" hint="فارغ = يظهر مجموع أسعار المنتجات">
          <input type="number" min={0} value={v.package_price == null ? "" : String(v.package_price)} onChange={(e) => set("package_price", e.target.value)} className={inputCls} />
        </Field>
        <Field label="جملة تعريفية" className="sm:col-span-2">
          <input value={v.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} className={inputCls} />
        </Field>
        <Field label="الوصف" className="sm:col-span-2">
          <textarea rows={3} value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="مميزات الباقة" hint="ميزة في كل سطر" className="sm:col-span-2">
          <textarea rows={3} value={highlights} onChange={(e) => setHighlights(e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <div className="sm:col-span-2">
          <ImageField value={v.image_url ?? null} onChange={(url) => set("image_url", url)} folder="bridal" label="صورة الباقة" />
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink-800">
            منتجات الباقة — مجموع الأساسي: <span className="num">{formatPrice(sum)}</span>
          </span>
          {items.length > 0 && (
            <ul className="mb-3 divide-y divide-ink-100 rounded-lg ring-1 ring-ink-200">
              {items.map((it, i) => (
                <li key={it.product_id} className="flex items-center gap-2 px-3 py-2 text-sm">
                  <div className="flex flex-col">
                    <button type="button" aria-label="لأعلى" disabled={i === 0} onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setItems(n); }} className="disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                    <button type="button" aria-label="لأسفل" disabled={i === items.length - 1} onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; setItems(n); }} className="disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                  </div>
                  <span className="line-clamp-1 flex-1">{byId.get(it.product_id)?.name_ar ?? "منتج محذوف"}</span>
                  <input aria-label="الكمية" type="number" min={1} max={10} value={it.quantity} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, quantity: Math.max(1, Number(e.target.value) || 1) } : x)))} className="h-8 w-14 rounded border border-ink-200 text-center num" />
                  <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                    <input type="checkbox" checked={it.is_optional} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, is_optional: e.target.checked } : x)))} className="size-4 accent-gold-600" /> اختياري
                  </label>
                  <button type="button" aria-label="حذف" onClick={() => setItems(items.filter((_, j) => j !== i))} className="grid size-7 place-items-center rounded text-festival-600 hover:bg-festival-100"><Trash2 className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          )}
          <ProductPicker
            products={products}
            value={items.map((i) => i.product_id)}
            onChange={(ids) => setItems(ids.map((pid) => items.find((i) => i.product_id === pid) ?? { product_id: pid, quantity: 1, is_optional: false }))}
            max={40}
          />
        </div>
        <Field label="الترتيب">
          <input type="number" min={0} value={String(v.sort_order ?? 0)} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" checked={v.is_published} onChange={(e) => set("is_published", e.target.checked)} className="size-4 accent-gold-600" /> منشورة في المتجر
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
