"use client";
import Image from "next/image";
import { useState } from "react";
import { Pencil, Plus, Star } from "lucide-react";
import { deleteBrand, saveBrand, type BrandInput } from "@/app/admin/(panel)/brands/actions";
import { buttonClass } from "@/components/ui/button";
import { slugify } from "@/lib/utils";
import { ConfirmButton, ImageField, Modal, useAction } from "./client-ui";
import { Badge, Field, Table, inputCls, td, th } from "./ui";

export type AdminBrand = { id: string; slug: string; name: string; name_ar: string | null; logo_url: string | null; description: string | null; country: string | null; sort_order: number; is_featured: boolean; product_count: number };

export function BrandManager({ brands }: { brands: AdminBrand[] }) {
  const [editing, setEditing] = useState<{ id?: string; values: BrandInput } | null>(null);
  const open = (b?: AdminBrand) =>
    setEditing(
      b
        ? { id: b.id, values: { name: b.name, name_ar: b.name_ar ?? "", slug: b.slug, logo_url: b.logo_url, description: b.description ?? "", country: b.country ?? "", sort_order: b.sort_order, is_featured: b.is_featured } }
        : { values: { name: "", name_ar: "", slug: "", logo_url: null, description: "", country: "", sort_order: 0, is_featured: false } },
    );
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => open()} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> ماركة جديدة
        </button>
      </div>
      <div className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
        <Table>
          <thead>
            <tr>
              <th className={th}>الماركة</th>
              <th className={th}>بلد المنشأ</th>
              <th className={th}>المنتجات</th>
              <th className={th}>الترتيب</th>
              <th className={th}><span className="sr-only">إجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.id}>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <span className="relative grid h-10 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-white ring-1 ring-ink-200">
                      {b.logo_url ? <Image src={b.logo_url} alt="" fill sizes="64px" className="object-contain p-1" /> : <span className="text-xs font-bold">{b.name.slice(0, 3)}</span>}
                    </span>
                    <div>
                      <p className="font-semibold">
                        {b.name} {b.name_ar && <span className="font-normal text-ink-500">— {b.name_ar}</span>}
                      </p>
                      {b.is_featured && <Badge tone="gold" className="mt-0.5"><Star className="me-1 size-3" />مميزة</Badge>}
                    </div>
                  </div>
                </td>
                <td className={`${td} text-ink-600`}>{b.country ?? "—"}</td>
                <td className={`${td} num`}>{b.product_count}</td>
                <td className={`${td} num`}>{b.sort_order}</td>
                <td className={td}>
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => open(b)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900" aria-label={`تعديل ${b.name}`}>
                      <Pencil className="size-4" />
                    </button>
                    <ConfirmButton onConfirm={() => deleteBrand(b.id)} label="" className="px-2" confirmText={`حذف ماركة ${b.name}؟ منتجاتها (${b.product_count}) هتفضل موجودة بدون ماركة.`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      {editing && <BrandDialog key={editing.id ?? "new"} id={editing.id} initial={editing.values} onClose={() => setEditing(null)} />}
    </>
  );
}

function BrandDialog({ id, initial, onClose }: { id?: string; initial: BrandInput; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof BrandInput>(k: K, val: BrandInput[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <Modal open onClose={onClose} title={id ? "تعديل الماركة" : "ماركة جديدة"}>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveBrand(v, id), { onSuccess: onClose });
        }}
      >
        <Field label="الاسم (إنجليزي) *">
          <input
            required
            dir="ltr"
            value={v.name}
            onChange={(e) => {
              const n = e.target.value;
              setV((s) => ({ ...s, name: n, slug: !id && (!s.slug || s.slug === slugify(s.name)) ? slugify(n) : s.slug }));
            }}
            className={inputCls}
          />
        </Field>
        <Field label="الاسم بالعربي">
          <input value={v.name_ar ?? ""} onChange={(e) => set("name_ar", e.target.value)} className={inputCls} />
        </Field>
        <Field label="الرابط (slug) *">
          <input required dir="ltr" value={v.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} className={inputCls} />
        </Field>
        <Field label="بلد المنشأ">
          <input value={v.country ?? ""} onChange={(e) => set("country", e.target.value)} className={inputCls} />
        </Field>
        <Field label="نبذة" className="sm:col-span-2">
          <textarea rows={2} value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <div className="sm:col-span-2">
          <ImageField value={v.logo_url ?? null} onChange={(url) => set("logo_url", url)} folder="brands" label="اللوجو" />
          <p className="mt-1 text-xs text-ink-400">استخدم لوجو الماركة فقط بإذن أو وفق إرشادات الماركة. بدون لوجو يظهر اسم الماركة نصًا.</p>
        </div>
        <Field label="ترتيب العرض">
          <input type="number" min={0} value={String(v.sort_order ?? 0)} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" checked={v.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="size-4 accent-gold-600" /> تظهر في شريط الماركات
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
