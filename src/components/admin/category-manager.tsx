"use client";
import Image from "next/image";
import { useState } from "react";
import { EyeOff, Pencil, Plus, Star } from "lucide-react";
import { deleteCategory, saveCategory, type CategoryInput } from "@/app/admin/(panel)/categories/actions";
import { buttonClass } from "@/components/ui/button";
import { CATEGORY_ICON_KEYS, CategoryIcon } from "@/components/ui/icons";
import { slugify } from "@/lib/utils";
import { ConfirmButton, ImageField, Modal, useAction } from "./client-ui";
import { Badge, Field, inputCls } from "./ui";

export type AdminCategory = {
  id: string;
  parent_id: string | null;
  slug: string;
  name_ar: string;
  name_en: string | null;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  sort_order: number;
  is_visible: boolean;
  is_featured: boolean;
  product_count: number;
};

const blank = (parent_id: string | null = null): CategoryInput => ({ name_ar: "", name_en: "", slug: "", parent_id, description: "", image_url: null, icon: "", sort_order: 0, is_visible: true, is_featured: false });

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const [editing, setEditing] = useState<{ id?: string; values: CategoryInput } | null>(null);
  const parents = categories.filter((c) => !c.parent_id);
  const children = (id: string) => categories.filter((c) => c.parent_id === id);

  const open = (c?: AdminCategory, parent: string | null = null) =>
    setEditing(
      c
        ? { id: c.id, values: { name_ar: c.name_ar, name_en: c.name_en ?? "", slug: c.slug, parent_id: c.parent_id, description: c.description ?? "", image_url: c.image_url, icon: c.icon ?? "", sort_order: c.sort_order, is_visible: c.is_visible, is_featured: c.is_featured } }
        : { values: blank(parent) },
    );

  const row = (c: AdminCategory, child = false) => (
    <li key={c.id} className={`flex items-center gap-3 px-4 py-2.5 ${child ? "ps-12" : "bg-ink-100/40"}`}>
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white ring-1 ring-ink-200">
        {c.image_url ? <Image src={c.image_url} alt="" fill sizes="40px" className="object-contain p-1" /> : <CategoryIcon name={c.icon} className="size-5 text-ink-500" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`truncate ${child ? "" : "font-bold"}`}>
          {c.name_ar}
          <span className="ms-2 text-xs font-normal text-ink-400" dir="ltr">/{c.slug}</span>
        </p>
        <p className="text-xs text-ink-500">
          <span className="num">{c.product_count}</span> منتج{!child && ` · ${children(c.id).length} قسم فرعي`}
        </p>
      </div>
      <div className="hidden gap-1 sm:flex">
        {!c.is_visible && <Badge><EyeOff className="me-1 size-3" />مخفي</Badge>}
        {c.is_featured && <Badge tone="gold"><Star className="me-1 size-3" />في الرئيسية</Badge>}
      </div>
      {!child && (
        <button type="button" onClick={() => open(undefined, c.id)} className="hidden items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-gold-700 hover:bg-gold-50 sm:inline-flex">
          <Plus className="size-3.5" /> فرعي
        </button>
      )}
      <button type="button" onClick={() => open(c)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900" aria-label={`تعديل ${c.name_ar}`}>
        <Pencil className="size-4" />
      </button>
      <ConfirmButton onConfirm={() => deleteCategory(c.id)} label="" className="px-2" confirmText={`حذف قسم «${c.name_ar}»؟ لازم يكون فاضي من المنتجات والأقسام الفرعية.`} />
    </li>
  );

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => open()} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> قسم رئيسي جديد
        </button>
      </div>
      <div className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
        <ul className="divide-y divide-ink-100">
          {parents.map((p) => (
            <li key={p.id}>
              <ul className="divide-y divide-ink-100">
                {row(p)}
                {children(p.id).map((c) => row(c, true))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      {editing && <CategoryDialog key={editing.id ?? "new"} id={editing.id} initial={editing.values} parents={parents} onClose={() => setEditing(null)} />}
    </>
  );
}

function CategoryDialog({ id, initial, parents, onClose }: { id?: string; initial: CategoryInput; parents: AdminCategory[]; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof CategoryInput>(k: K, val: CategoryInput[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <Modal open onClose={onClose} title={id ? "تعديل القسم" : "قسم جديد"}>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCategory(v, id), { onSuccess: onClose });
        }}
      >
        <Field label="الاسم بالعربي *">
          <input required value={v.name_ar} onChange={(e) => set("name_ar", e.target.value)} className={inputCls} />
        </Field>
        <Field label="الاسم بالإنجليزي">
          <input
            dir="ltr"
            value={v.name_en ?? ""}
            onChange={(e) => {
              const n = e.target.value;
              setV((s) => ({ ...s, name_en: n, slug: !id && (!s.slug || s.slug === slugify(s.name_en ?? "")) ? slugify(n) : s.slug }));
            }}
            className={inputCls}
          />
        </Field>
        <Field label="الرابط (slug) *">
          <input required dir="ltr" value={v.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} className={inputCls} />
        </Field>
        <Field label="القسم الرئيسي">
          <select value={v.parent_id ?? ""} onChange={(e) => set("parent_id", e.target.value || null)} className={inputCls}>
            <option value="">— قسم رئيسي —</option>
            {parents.filter((p) => p.id !== id).map((p) => <option key={p.id} value={p.id}>{p.name_ar}</option>)}
          </select>
        </Field>
        <Field label="الأيقونة">
          <select value={v.icon ?? ""} onChange={(e) => set("icon", e.target.value)} className={inputCls} dir="ltr">
            <option value="">package</option>
            {CATEGORY_ICON_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </Field>
        <Field label="ترتيب العرض">
          <input type="number" min={0} value={String(v.sort_order ?? 0)} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
        </Field>
        <Field label="وصف (يظهر أعلى صفحة القسم)" className="sm:col-span-2">
          <textarea rows={2} value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <div className="sm:col-span-2">
          <ImageField value={v.image_url ?? null} onChange={(url) => set("image_url", url)} folder="categories" label="صورة القسم" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={v.is_visible} onChange={(e) => set("is_visible", e.target.checked)} className="size-4 accent-gold-600" /> ظاهر في المتجر
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={v.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="size-4 accent-gold-600" /> يظهر في الرئيسية
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
