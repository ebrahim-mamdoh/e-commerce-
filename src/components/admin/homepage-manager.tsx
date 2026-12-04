"use client";
import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { createRailSection, deleteBanner, deleteSection, moveSection, saveBanner, saveSection, type BannerInput } from "@/app/admin/(panel)/homepage/actions";
import { themeClasses } from "@/components/home/theme";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ConfirmButton, ImageField, Modal, useAction } from "./client-ui";
import { fromLocalInput, toLocalInput } from "./pickers";
import { promoState } from "./promotion-manager";
import { Badge, Field, Panel, inputCls } from "./ui";

type Theme = "red" | "gold" | "dark" | "navy" | "light";
export type AdminBanner = { id: string; placement: "hero" | "promo" | "strip"; eyebrow: string | null; title: string; subtitle: string | null; cta_label: string | null; cta_href: string | null; image_url: string | null; theme: Theme; sort_order: number; is_active: boolean; starts_at: string | null; ends_at: string | null; is_demo: boolean };
export type AdminSection = { id: string; key: string; title: string; subtitle: string | null; section_type: string; config: Record<string, unknown>; sort_order: number; is_visible: boolean };
type Opt = { value: string; label: string };

const THEMES: Record<Theme, string> = { dark: "داكن", red: "أحمر", gold: "ذهبي", navy: "كحلي", light: "فاتح" };
const TYPE_LABEL: Record<string, string> = {
  product_rail: "شريط منتجات",
  category_grid: "شبكة الأقسام",
  brand_rail: "شريط الماركات",
  promo_banners: "بانرات ترويجية",
  bridal: "جهاز العروسة",
  festival: "حملة / مهرجان",
  trust: "مميزات الشراء",
  testimonials: "آراء (توضيحية)",
};
const SOURCES: Opt[] = [
  { value: "featured", label: "المنتجات المميزة" },
  { value: "best_sellers", label: "الأكثر مبيعًا" },
  { value: "on_sale", label: "عليها خصم" },
  { value: "new", label: "وصل حديثًا" },
  { value: "department", label: "قسم رئيسي محدد" },
  { value: "category", label: "قسم فرعي محدد" },
];

export function HomepageManager({ banners, sections, departments, categories, promotions }: { banners: AdminBanner[]; sections: AdminSection[]; departments: Opt[]; categories: Opt[]; promotions: Opt[] }) {
  const [banner, setBanner] = useState<{ id?: string; values: BannerInput } | null>(null);
  const [section, setSection] = useState<AdminSection | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const { run, pending } = useAction();

  const openBanner = (b?: AdminBanner, placement: "hero" | "promo" = "hero") =>
    setBanner(
      b
        ? { id: b.id, values: { placement: b.placement, eyebrow: b.eyebrow ?? "", title: b.title, subtitle: b.subtitle ?? "", cta_label: b.cta_label ?? "", cta_href: b.cta_href ?? "", image_url: b.image_url, theme: b.theme, sort_order: b.sort_order, is_active: b.is_active, starts_at: b.starts_at, ends_at: b.ends_at } }
        : { values: { placement, eyebrow: "", title: "", subtitle: "", cta_label: "تسوق الآن", cta_href: "/offers", image_url: null, theme: "dark", sort_order: 0, is_active: true, starts_at: null, ends_at: null } },
    );

  const bannerList = (placement: "hero" | "promo", title: string, hint: string) => (
    <Panel
      title={title}
      actions={
        <button type="button" onClick={() => openBanner(undefined, placement)} className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700">
          <Plus className="size-4" /> بانر جديد
        </button>
      }
    >
      <p className="mb-3 text-xs text-ink-500">{hint}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {banners.filter((b) => b.placement === placement).map((b) => {
          const st = promoState(b);
          const t = themeClasses(b.theme);
          return (
            <li key={b.id} className="overflow-hidden rounded-xl ring-1 ring-ink-200">
              <div className={cn("relative flex h-28 items-center gap-3 p-4", t.bg)}>
                <div className="relative z-10 min-w-0 flex-1">
                  {b.eyebrow && <p className={cn("text-[11px] font-semibold", t.text)}>{b.eyebrow}</p>}
                  <p className={cn("line-clamp-2 font-bold", t.title)}>{b.title}</p>
                </div>
                {b.image_url && (
                  <span className="relative size-20 shrink-0">
                    <Image src={b.image_url} alt="" fill sizes="80px" className="object-contain" />
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <div className="flex flex-wrap gap-1">
                  <Badge tone={st.tone}>{st.label}</Badge>
                  <Badge>ترتيب <span className="num ms-1">{b.sort_order}</span></Badge>
                  {b.is_demo && <Badge tone="warning">تجريبي</Badge>}
                </div>
                <div className="flex">
                  <button type="button" onClick={() => openBanner(b)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label={`تعديل ${b.title}`}>
                    <Pencil className="size-4" />
                  </button>
                  <ConfirmButton onConfirm={() => deleteBanner(b.id)} label="" className="px-2" confirmText={`حذف بانر «${b.title}»؟`} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );

  return (
    <div className="space-y-5">
      {bannerList("hero", "بانرات الواجهة الرئيسية (السلايدر)", "تظهر أعلى الصفحة الرئيسية بالترتيب. الصورة المقترحة: منتج بخلفية شفافة (PNG/WebP) أو رسم.")}
      {bannerList("promo", "بانرات ترويجية", "تظهر في قسم «بانرات ترويجية» داخل الصفحة الرئيسية (2–3 بانر).")}

      <Panel title="أقسام الصفحة الرئيسية">
        <p className="mb-3 text-xs text-ink-500">رتّب الأقسام، أخفِ أو أظهر أي قسم، وغيّر العناوين ومصدر المنتجات.</p>
        <ul className="divide-y divide-ink-100 rounded-xl ring-1 ring-ink-200">
          {sections.map((s, i) => (
            <li key={s.id} className={cn("flex items-center gap-2 px-3 py-2.5", !s.is_visible && "bg-ink-100/50")}>
              <div className="flex flex-col">
                <button type="button" disabled={pending || i === 0} onClick={() => run(() => moveSection(s.id, -1))} className="grid size-6 place-items-center rounded hover:bg-ink-100 disabled:opacity-30" aria-label="لأعلى">
                  <ArrowUp className="size-3.5" />
                </button>
                <button type="button" disabled={pending || i === sections.length - 1} onClick={() => run(() => moveSection(s.id, 1))} className="grid size-6 place-items-center rounded hover:bg-ink-100 disabled:opacity-30" aria-label="لأسفل">
                  <ArrowDown className="size-3.5" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className={cn("truncate font-semibold", !s.is_visible && "text-ink-400")}>{s.title}</p>
                <p className="text-xs text-ink-400">{TYPE_LABEL[s.section_type] ?? s.section_type}</p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => saveSection({ title: s.title, subtitle: s.subtitle ?? "", sort_order: s.sort_order, is_visible: !s.is_visible, config: s.config }, s.id))}
                className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100"
                aria-label={s.is_visible ? "إخفاء" : "إظهار"}
                title={s.is_visible ? "إخفاء" : "إظهار"}
              >
                {s.is_visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <button type="button" onClick={() => setSection(s)} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label={`تعديل ${s.title}`}>
                <Pencil className="size-4" />
              </button>
              {s.section_type === "product_rail" && <ConfirmButton onConfirm={() => deleteSection(s.id)} label="" className="px-2" confirmText={`حذف قسم «${s.title}» من الرئيسية؟`} />}
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => createRailSection(newTitle), { onSuccess: () => setNewTitle("") });
          }}
        >
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="عنوان شريط منتجات جديد (مثال: عروض التكييفات)" className={inputCls} aria-label="عنوان القسم الجديد" />
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm", className: "h-10" })}>
            <Plus className="size-4" /> إضافة
          </button>
        </form>
      </Panel>

      {banner && <BannerDialog key={banner.id ?? "new"} id={banner.id} initial={banner.values} onClose={() => setBanner(null)} />}
      {section && <SectionDialog key={section.id} section={section} departments={departments} categories={categories} promotions={promotions} onClose={() => setSection(null)} />}
    </div>
  );
}

function BannerDialog({ id, initial, onClose }: { id?: string; initial: BannerInput; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof BannerInput>(k: K, val: BannerInput[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <Modal open onClose={onClose} title={id ? "تعديل البانر" : "بانر جديد"} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveBanner(v, id), { onSuccess: onClose });
        }}
      >
        <Field label="مكان الظهور">
          <select value={v.placement} onChange={(e) => set("placement", e.target.value as "hero" | "promo")} className={inputCls}>
            <option value="hero">السلايدر الرئيسي</option>
            <option value="promo">بانرات ترويجية</option>
          </select>
        </Field>
        <Field label="سطر صغير أعلى العنوان">
          <input value={v.eyebrow ?? ""} onChange={(e) => set("eyebrow", e.target.value)} className={inputCls} />
        </Field>
        <Field label="العنوان *" className="sm:col-span-2">
          <input required value={v.title} onChange={(e) => set("title", e.target.value)} className={inputCls} />
        </Field>
        <Field label="النص" className="sm:col-span-2">
          <textarea rows={2} value={v.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} className={`${inputCls} h-auto py-2`} />
        </Field>
        <Field label="نص الزر">
          <input value={v.cta_label ?? ""} onChange={(e) => set("cta_label", e.target.value)} className={inputCls} />
        </Field>
        <Field label="رابط الزر" hint="مثال: /category/refrigerators أو /offers">
          <input dir="ltr" value={v.cta_href ?? ""} onChange={(e) => set("cta_href", e.target.value)} className={inputCls} />
        </Field>
        <Field label="اللون">
          <select value={v.theme} onChange={(e) => set("theme", e.target.value as Theme)} className={inputCls}>
            {Object.entries(THEMES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="الترتيب">
          <input type="number" min={0} value={String(v.sort_order ?? 0)} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
        </Field>
        <Field label="يظهر من">
          <input type="datetime-local" value={toLocalInput(v.starts_at)} onChange={(e) => set("starts_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <Field label="يختفي في">
          <input type="datetime-local" value={toLocalInput(v.ends_at)} onChange={(e) => set("ends_at", fromLocalInput(e.target.value))} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <ImageField value={v.image_url ?? null} onChange={(url) => set("image_url", url)} folder="banners" label="صورة البانر" />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-4 accent-gold-600" /> مفعّل
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}

function SectionDialog({ section, departments, categories, promotions, onClose }: { section: AdminSection; departments: Opt[]; categories: Opt[]; promotions: Opt[]; onClose: () => void }) {
  const [title, setTitle] = useState(section.title);
  const [subtitle, setSubtitle] = useState(section.subtitle ?? "");
  const [visible, setVisible] = useState(section.is_visible);
  const [config, setConfig] = useState<Record<string, unknown>>(section.config ?? {});
  const [json, setJson] = useState(JSON.stringify(section.config ?? {}, null, 2));
  const { run, pending } = useAction();
  const advanced = !["product_rail", "festival", "bridal", "category_grid", "brand_rail"].includes(section.section_type);
  const c = (k: string) => (config[k] == null ? "" : String(config[k]));
  const setC = (k: string, val: unknown) => setConfig((s) => ({ ...s, [k]: val === "" ? undefined : val }));

  return (
    <Modal open onClose={onClose} title={`تعديل: ${TYPE_LABEL[section.section_type] ?? section.section_type}`} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          let cfg = config;
          if (advanced) {
            try {
              const parsed = JSON.parse(json || "{}");
              if (typeof parsed !== "object" || Array.isArray(parsed) || parsed === null) throw new Error();
              cfg = parsed;
            } catch {
              run(async () => ({ ok: false, message: "صيغة الإعدادات (JSON) غير صحيحة" }));
              return;
            }
          }
          run(() => saveSection({ title, subtitle, is_visible: visible, sort_order: section.sort_order, config: JSON.parse(JSON.stringify(cfg)) }, section.id), { onSuccess: onClose });
        }}
      >
        <Field label="العنوان *">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </Field>
        <Field label="العنوان الفرعي">
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={inputCls} />
        </Field>

        {section.section_type === "product_rail" && (
          <>
            <Field label="مصدر المنتجات">
              <select value={c("source") || "featured"} onChange={(e) => setC("source", e.target.value)} className={inputCls}>
                {SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="عدد المنتجات">
              <input type="number" min={4} max={24} value={c("limit") || "12"} onChange={(e) => setC("limit", Number(e.target.value))} className={inputCls} />
            </Field>
            {c("source") === "department" && (
              <Field label="القسم الرئيسي">
                <select value={c("department")} onChange={(e) => setC("department", e.target.value)} className={inputCls}>
                  <option value="">اختار</option>
                  {departments.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </Field>
            )}
            {c("source") === "category" && (
              <Field label="القسم الفرعي">
                <select value={c("category")} onChange={(e) => setC("category", e.target.value)} className={inputCls}>
                  <option value="">اختار</option>
                  {categories.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </Field>
            )}
            <Field label="رابط «عرض الكل»" hint="اختياري — مثال: /offers">
              <input dir="ltr" value={c("href")} onChange={(e) => setC("href", e.target.value)} className={inputCls} />
            </Field>
          </>
        )}
        {section.section_type === "festival" && (
          <Field label="العرض المرتبط" className="sm:col-span-2">
            <select value={c("promotion")} onChange={(e) => setC("promotion", e.target.value)} className={inputCls}>
              <option value="">بدون</option>
              {promotions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Field>
        )}
        {section.section_type === "bridal" && (
          <Field label="عدد الباقات المعروضة">
            <input type="number" min={1} max={6} value={c("limit") || "3"} onChange={(e) => setC("limit", Number(e.target.value))} className={inputCls} />
          </Field>
        )}
        {advanced && (
          <Field label="إعدادات متقدمة (JSON)" hint={section.section_type === "testimonials" ? "الآراء دي نماذج توضيحية — لا تكتبها كآراء عملاء حقيقيين إلا لو حقيقية وبإذن أصحابها." : undefined} className="sm:col-span-2">
            <textarea rows={8} dir="ltr" value={json} onChange={(e) => setJson(e.target.value)} className={`${inputCls} h-auto py-2 font-mono text-xs`} />
          </Field>
        )}
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="size-4 accent-gold-600" /> ظاهر في الصفحة الرئيسية
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
