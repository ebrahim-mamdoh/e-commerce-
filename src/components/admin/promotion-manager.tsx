"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { deletePromotion, savePromotion, type PromotionInput } from "@/app/admin/(panel)/promotions/actions";
import { themeClasses } from "@/components/home/theme";
import { buttonClass } from "@/components/ui/button";
import { cn, formatDate, slugify } from "@/lib/utils";
import { ConfirmButton, ImageField, Modal, useAction } from "./client-ui";
import { ProductPicker, fromLocalInput, toLocalInput, type PickerProduct } from "./pickers";
import { Badge, Field, inputCls } from "./ui";

export type AdminPromotion = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  badge: string | null;
  image_url: string | null;
  theme: "red" | "gold" | "dark" | "navy" | "light";
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  is_demo: boolean;
  sort_order: number;
  product_ids: string[];
};

const THEMES = { red: "أحمر", gold: "ذهبي", dark: "داكن", navy: "كحلي", light: "فاتح" } as const;

export function promoState(p: { is_active: boolean; starts_at: string | null; ends_at: string | null }, now = Date.now()) {
  if (!p.is_active) return { label: "متوقف", tone: "neutral" as const };
  if (p.starts_at && Date.parse(p.starts_at) > now) return { label: "مجدول", tone: "info" as const };
  if (p.ends_at && Date.parse(p.ends_at) < now) return { label: "منتهي", tone: "warning" as const };
  return { label: "شغال", tone: "success" as const };
}

export function PromotionManager({ promotions, products }: { promotions: AdminPromotion[]; products: PickerProduct[] }) {
  const [editing, setEditing] = useState<{ id?: string; values: PromotionInput } | null>(null);
  const open = (p?: AdminPromotion) =>
    setEditing(
      p
        ? { id: p.id, values: { title: p.title, subtitle: p.subtitle ?? "", description: p.description ?? "", slug: p.slug, badge: p.badge ?? "", image_url: p.image_url, theme: p.theme, starts_at: p.starts_at, ends_at: p.ends_at, is_active: p.is_active, sort_order: p.sort_order, product_ids: p.product_ids } }
        : { values: { title: "", subtitle: "", description: "", slug: "", badge: "", image_url: null, theme: "red", starts_at: null, ends_at: null, is_active: true, sort_order: 0, product_ids: [] } },
    );
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => open()} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> عرض جديد
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {promotions.map((p) => {
          const st = promoState(p);
          return (
            <article key={p.id} className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
              <div className={cn("relative flex h-28 items-center gap-3 overflow-hidden p-4", themeClasses(p.theme).bg)}>
                <div className="relative z-10 min-w-0 flex-1">
                  {p.badge && <span className="mb-1 inline-block rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-bold text-ink-900">{p.badge}</span>}
                  <h3 className={cn("line-clamp-2 font-bold", themeClasses(p.theme).title)}>{p.title}</h3>
                </div>
                {p.image_url && (
                  <span className="relative size-20 shrink-0">
                    <Image src={p.image_url} alt="" fill sizes="80px" className="object-contain" />
                  </span>
                )}
              </div>
              <div className="space-y-2 p-4 text-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={st.tone}>{st.label}</Badge>
                  <Badge><span className="num">{p.product_ids.length}</span>&nbsp;منتج</Badge>
                  {p.is_demo && <Badge tone="warning">تجريبي</Badge>}
                </div>
                <p className="text-xs text-ink-500">
                  {p.starts_at ? `من ${formatDate(p.starts_at)}` : "بدون تاريخ بداية"} · {p.ends_at ? `حتى ${formatDate(p.ends_at)}` : "بدون تاريخ نهاية"}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <Link href={`/offers/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:underline">
                    <ExternalLink className="size-3.5" /> صفحة العرض
                  </Link>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => open(p)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900" aria-label={`تعديل ${p.title}`}>
                      <Pencil className="size-4" />
                    </button>
                    <ConfirmButton onConfirm={() => deletePromotion(p.id)} label="" className="px-2" confirmText={`حذف عرض «${p.title}»؟ المنتجات نفسها مش هتتمسح.`} />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {editing && <PromotionDialog key={editing.id ?? "new"} id={editing.id} initial={editing.values} products={products} onClose={() => setEditing(null)} />}
    </>
  );
}

function PromotionDialog({ id, initial, products, onClose }: { id?: string; initial: PromotionInput; products: PickerProduct[]; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof PromotionInput>(k: K, val: PromotionInput[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <Modal open onClose={onClose} title={id ? "تعديل العرض" : "عرض جديد"} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePromotion(v, id), { onSuccess: onClose });
        }}
      >
        <Field label="عنوان العرض *" className="sm:col-span-2">
          <input
            required
            value={v.title}
            onChange={(e) => set("title", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="الرابط (slug) *" hint="مثال: winter-offers">
          <input required dir="ltr" value={v.slug} onChange={(e) => set("slug", slugify(e.target.value) || e.target.value.toLowerCase())} className={inputCls} />
        </Field>
        <Field label="شارة قصيرة" hint="مثال: خصومات الشتاء">
          <input value={v.badge ?? ""} onChange={(e) => set("badge", e.target.value)} maxLength={30} className={inputCls} />
        </Field>
        <Field label="عنوان فرعي" className="sm:col-span-2">
          <input value={v.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} className={inputCls} />
        </Field>
        <Field label="تفاصيل وشروط العرض" className="sm:col-span-2">
          <textarea rows={3} value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="يبدأ في">
          <input type="datetime-local" value={toLocalInput(v.starts_at)} onChange={(e) => set("starts_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <Field label="ينتهي في">
          <input type="datetime-local" value={toLocalInput(v.ends_at)} onChange={(e) => set("ends_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <Field label="لون التصميم">
          <select value={v.theme} onChange={(e) => set("theme", e.target.value as PromotionInput["theme"])} className={inputCls}>
            {Object.entries(THEMES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="ترتيب العرض">
          <input type="number" min={0} value={String(v.sort_order ?? 0)} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <ImageField value={v.image_url ?? null} onChange={(url) => set("image_url", url)} folder="promotions" label="صورة العرض" />
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink-800">منتجات العرض</span>
          <ProductPicker products={products} value={v.product_ids} onChange={(ids) => set("product_ids", ids)} />
          <p className="mt-1 text-xs text-ink-400">الخصم الفعلي يتحدد من «السعر قبل الخصم» في كل منتج. العرض بيجمع المنتجات في صفحة واحدة.</p>
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-4 accent-gold-600" /> العرض مفعّل
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
