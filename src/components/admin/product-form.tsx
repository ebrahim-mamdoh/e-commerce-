"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveProduct, type ProductInput } from "@/app/admin/(panel)/products/actions";
import { buttonClass } from "@/components/ui/button";
import { slugify } from "@/lib/utils";
import { uploadImage } from "./client-ui";
import { Field, Panel, inputCls } from "./ui";

export type ProductFormValues = {
  name_ar: string;
  name_en: string;
  slug: string;
  sku: string;
  model: string;
  brand_id: string;
  category_id: string;
  price: string;
  compare_at_price: string;
  short_description: string;
  description: string;
  key_features: string;
  warranty_months: string;
  warranty_text: string;
  color: string;
  tags: string;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  sort_order: string;
  stock: string;
  low_stock_threshold: string;
  images: { url: string; alt: string }[];
  specs: { group_name: string; label: string; value: string; is_key: boolean }[];
  attributes: { key: string; label: string; value: string }[];
};

export const EMPTY_PRODUCT: ProductFormValues = {
  name_ar: "",
  name_en: "",
  slug: "",
  sku: "",
  model: "",
  brand_id: "",
  category_id: "",
  price: "",
  compare_at_price: "",
  short_description: "",
  description: "",
  key_features: "",
  warranty_months: "",
  warranty_text: "",
  color: "",
  tags: "",
  status: "draft",
  is_featured: false,
  is_best_seller: false,
  is_new: true,
  sort_order: "0",
  stock: "0",
  low_stock_threshold: "3",
  images: [],
  specs: [],
  attributes: [],
};

type Option = { id: string; label: string; group?: string };

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const list = (s: string) => s.split(/[,،]/).map((l) => l.trim()).filter(Boolean);
const numOrNull = (s: string) => (s.trim() === "" ? null : Number(s));

export function ProductForm({ initial, id, categories, brands }: { initial: ProductFormValues; id?: string; categories: Option[]; brands: Option[] }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((s) => ({ ...s, [k]: val }));

  const move = <T,>(arr: T[], i: number, d: -1 | 1) => {
    const next = [...arr];
    const j = i + d;
    if (j < 0 || j >= next.length) return arr;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ProductInput = {
      name_ar: v.name_ar,
      name_en: v.name_en,
      slug: v.slug,
      sku: v.sku,
      model: v.model,
      brand_id: v.brand_id || null,
      category_id: v.category_id,
      price: v.price,
      compare_at_price: numOrNull(v.compare_at_price),
      short_description: v.short_description,
      description: v.description,
      key_features: lines(v.key_features),
      warranty_months: numOrNull(v.warranty_months),
      warranty_text: v.warranty_text,
      color: v.color,
      tags: list(v.tags),
      status: v.status,
      is_featured: v.is_featured,
      is_best_seller: v.is_best_seller,
      is_new: v.is_new,
      sort_order: v.sort_order || 0,
      stock: v.stock || 0,
      low_stock_threshold: v.low_stock_threshold || 0,
      images: v.images.filter((i) => i.url.trim()),
      specs: v.specs.filter((s) => s.label.trim() && s.value.trim()).map((s) => ({ ...s, group_name: s.group_name.trim() || "عام" })),
      attributes: v.attributes.filter((a) => a.key.trim() && a.value.trim()),
    };
    start(async () => {
      const r = await saveProduct(payload, id);
      if (!r.ok) {
        toast.error(r.message);
        return;
      }
      toast.success(r.message);
      if (!id && r.data) router.replace(`/admin/products/${r.data.id}`);
      else router.refresh();
    });
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls: { url: string; alt: string }[] = [];
      for (const f of Array.from(files).slice(0, 12 - v.images.length)) urls.push({ url: await uploadImage(f, "products"), alt: "" });
      setV((s) => ({ ...s, images: [...s.images, ...urls] }));
      toast.success(urls.length > 1 ? `تم رفع ${urls.length} صور` : "تم رفع الصورة");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const groups = [...new Set(categories.map((c) => c.group ?? ""))];

  return (
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]" noValidate>
      <div className="space-y-5">
        <Panel title="البيانات الأساسية">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="اسم المنتج (عربي) *" className="sm:col-span-2">
              <input required value={v.name_ar} onChange={(e) => set("name_ar", e.target.value)} className={inputCls} />
            </Field>
            <Field label="الاسم بالإنجليزي" hint="يُستخدم في البحث وتوليد الرابط">
              <input
                value={v.name_en}
                dir="ltr"
                onChange={(e) => {
                  const name = e.target.value;
                  setV((s) => ({ ...s, name_en: name, slug: !id && (!s.slug || s.slug === slugify(s.name_en)) ? slugify(name) : s.slug }));
                }}
                className={inputCls}
              />
            </Field>
            <Field label="رابط المنتج (slug) *" hint="حروف إنجليزية صغيرة وأرقام وشرطات">
              <input required value={v.slug} dir="ltr" onChange={(e) => set("slug", e.target.value.toLowerCase())} className={inputCls} />
            </Field>
            <Field label="SKU *">
              <input required value={v.sku} dir="ltr" onChange={(e) => set("sku", e.target.value.toUpperCase())} className={inputCls} />
            </Field>
            <Field label="الموديل">
              <input value={v.model} dir="ltr" onChange={(e) => set("model", e.target.value)} className={inputCls} />
            </Field>
            <Field label="القسم *">
              <select required value={v.category_id} onChange={(e) => set("category_id", e.target.value)} className={inputCls}>
                <option value="">اختار القسم</option>
                {groups.map((g) => (
                  <optgroup key={g} label={g || "أقسام رئيسية"}>
                    {categories.filter((c) => (c.group ?? "") === g).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field label="الماركة">
              <select value={v.brand_id} onChange={(e) => set("brand_id", e.target.value)} className={inputCls}>
                <option value="">بدون ماركة (مختارات عاشور)</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
            </Field>
            <Field label="وصف مختصر" className="sm:col-span-2">
              <textarea rows={2} value={v.short_description} onChange={(e) => set("short_description", e.target.value)} className={`${inputCls} h-auto py-2`} />
            </Field>
            <Field label="الوصف التفصيلي" hint="يدعم Markdown بسيط: ## عنوان، - نقطة، **عريض**" className="sm:col-span-2">
              <textarea rows={6} value={v.description} onChange={(e) => set("description", e.target.value)} className={`${inputCls} h-auto py-2`} />
            </Field>
            <Field label="أهم المميزات" hint="ميزة في كل سطر" className="sm:col-span-2">
              <textarea rows={4} value={v.key_features} onChange={(e) => set("key_features", e.target.value)} className={`${inputCls} h-auto py-2`} />
            </Field>
          </div>
        </Panel>

        <Panel title="الصور" actions={<span className="text-xs text-ink-400">أول صورة هي الصورة الرئيسية</span>}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {v.images.map((img, i) => (
              <div key={`${img.url}-${i}`} className="rounded-lg ring-1 ring-ink-200">
                <div className="relative aspect-square overflow-hidden rounded-t-lg bg-[#f3f1ec]">
                  <Image src={img.url} alt={img.alt || ""} fill sizes="160px" className="object-contain p-2" />
                  {i === 0 && <span className="absolute start-1.5 top-1.5 rounded bg-ink-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">رئيسية</span>}
                </div>
                <div className="flex items-center justify-between p-1">
                  <div className="flex">
                    <button type="button" aria-label="تقديم" className="grid size-7 place-items-center rounded hover:bg-ink-100" onClick={() => set("images", move(v.images, i, -1))}>
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button type="button" aria-label="تأخير" className="grid size-7 place-items-center rounded hover:bg-ink-100" onClick={() => set("images", move(v.images, i, 1))}>
                      <ArrowDown className="size-3.5" />
                    </button>
                  </div>
                  <button type="button" aria-label="حذف الصورة" className="grid size-7 place-items-center rounded text-festival-600 hover:bg-festival-100" onClick={() => set("images", v.images.filter((_, j) => j !== i))}>
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {v.images.length < 12 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="grid aspect-square place-items-center rounded-lg border-2 border-dashed border-ink-200 text-sm text-ink-500 hover:border-gold-500 hover:text-gold-700"
              >
                <span className="flex flex-col items-center gap-1.5">
                  {uploading ? <LoaderCircle className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
                  {uploading ? "جاري الرفع..." : "رفع صور"}
                </span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
          <UrlAdder onAdd={(url) => set("images", [...v.images, { url, alt: "" }])} />
        </Panel>

        <Panel
          title="المواصفات الفنية"
          actions={
            <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700" onClick={() => set("specs", [...v.specs, { group_name: v.specs.at(-1)?.group_name ?? "عام", label: "", value: "", is_key: false }])}>
              <Plus className="size-4" /> إضافة
            </button>
          }
        >
          {v.specs.length === 0 && <p className="text-sm text-ink-500">لا توجد مواصفات. أضف مثلًا: السعة، القدرة، الأبعاد.</p>}
          <div className="space-y-2">
            {v.specs.map((s, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 rounded-lg bg-ink-100/40 p-2 sm:grid-cols-[120px_1fr_1.4fr_auto_auto]">
                <input aria-label="المجموعة" placeholder="المجموعة" value={s.group_name} onChange={(e) => set("specs", v.specs.map((x, j) => (j === i ? { ...x, group_name: e.target.value } : x)))} className={inputCls} />
                <input aria-label="البند" placeholder="البند (مثال: السعة)" value={s.label} onChange={(e) => set("specs", v.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={inputCls} />
                <input aria-label="القيمة" placeholder="القيمة" value={s.value} onChange={(e) => set("specs", v.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className={`${inputCls} col-span-2 sm:col-span-1`} />
                <label className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                  <input type="checkbox" checked={s.is_key} onChange={(e) => set("specs", v.specs.map((x, j) => (j === i ? { ...x, is_key: e.target.checked } : x)))} className="size-4 accent-gold-600" />
                  أساسية
                </label>
                <button type="button" aria-label="حذف" className="grid size-10 place-items-center rounded-lg text-festival-600 hover:bg-festival-100" onClick={() => set("specs", v.specs.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="خصائص الفلترة"
          actions={
            <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700" onClick={() => set("attributes", [...v.attributes, { key: "", label: "", value: "" }])}>
              <Plus className="size-4" /> إضافة
            </button>
          }
        >
          <p className="mb-3 text-xs text-ink-500">الخصائص دي بتظهر كفلاتر في صفحة القسم (مثال: المفتاح capacity، الاسم «السعة»، القيمة «16 قدم»). استخدم نفس المفتاح لكل منتجات القسم.</p>
          <div className="space-y-2">
            {v.attributes.map((a, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
                <input aria-label="المفتاح" placeholder="key" dir="ltr" value={a.key} onChange={(e) => set("attributes", v.attributes.map((x, j) => (j === i ? { ...x, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") } : x)))} className={inputCls} />
                <input aria-label="اسم الفلتر" placeholder="اسم الفلتر" value={a.label} onChange={(e) => set("attributes", v.attributes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={inputCls} />
                <input aria-label="القيمة" placeholder="القيمة" value={a.value} onChange={(e) => set("attributes", v.attributes.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className={inputCls} />
                <button type="button" aria-label="حذف" className="grid size-10 place-items-center rounded-lg text-festival-600 hover:bg-festival-100" onClick={() => set("attributes", v.attributes.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-5 xl:sticky xl:top-4 xl:self-start">
        <Panel title="النشر">
          <div className="space-y-4">
            <Field label="الحالة">
              <select value={v.status} onChange={(e) => set("status", e.target.value as ProductFormValues["status"])} className={inputCls}>
                <option value="published">منشور — يظهر في المتجر</option>
                <option value="draft">مسودة — مخفي</option>
                <option value="archived">مؤرشف</option>
              </select>
            </Field>
            <div className="space-y-2 text-sm">
              {(
                [
                  ["is_featured", "منتج مميز (يظهر في الرئيسية)"],
                  ["is_best_seller", "ضمن الأكثر مبيعًا"],
                  ["is_new", "وصل حديثًا"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex items-center gap-2">
                  <input type="checkbox" checked={v[k]} onChange={(e) => set(k, e.target.checked)} className="size-4 accent-gold-600" />
                  {label}
                </label>
              ))}
            </div>
            <Field label="ترتيب العرض" hint="الأقل يظهر أولًا">
              <input type="number" min={0} value={v.sort_order} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
            </Field>
            <button type="submit" disabled={pending || uploading} className={buttonClass({ variant: "primary", className: "w-full" })}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
              {id ? "حفظ التعديلات" : "إنشاء المنتج"}
            </button>
            {id && v.status === "published" && (
              <Link href={`/product/${initial.slug}`} target="_blank" className="block text-center text-sm font-semibold text-gold-700 hover:underline">
                عرض في المتجر
              </Link>
            )}
          </div>
        </Panel>

        <Panel title="السعر">
          <div className="space-y-4">
            <Field label="السعر (ج.م) *" hint="سعر استرشادي يظهر للعميل">
              <input required type="number" min={0} step="0.01" inputMode="decimal" value={v.price} onChange={(e) => set("price", e.target.value)} className={inputCls} />
            </Field>
            <Field label="السعر قبل الخصم" hint="اتركه فارغًا لو مفيش خصم">
              <input type="number" min={0} step="0.01" inputMode="decimal" value={v.compare_at_price} onChange={(e) => set("compare_at_price", e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Panel>

        <Panel title="المخزون">
          <div className="grid grid-cols-2 gap-3">
            <Field label="الكمية المتاحة">
              <input type="number" min={0} value={v.stock} onChange={(e) => set("stock", e.target.value)} className={inputCls} />
            </Field>
            <Field label="حد التنبيه">
              <input type="number" min={0} value={v.low_stock_threshold} onChange={(e) => set("low_stock_threshold", e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Panel>

        <Panel title="الضمان والتفاصيل">
          <div className="space-y-4">
            <Field label="مدة الضمان (بالشهور)">
              <input type="number" min={0} max={120} value={v.warranty_months} onChange={(e) => set("warranty_months", e.target.value)} className={inputCls} />
            </Field>
            <Field label="نص الضمان" hint="اكتب الضمان الفعلي فقط — مثال: ضمان الشركة المصنّعة سنتين">
              <input value={v.warranty_text} onChange={(e) => set("warranty_text", e.target.value)} className={inputCls} />
            </Field>
            <Field label="اللون">
              <input value={v.color} onChange={(e) => set("color", e.target.value)} className={inputCls} />
            </Field>
            <Field label="كلمات مفتاحية" hint="افصل بينها بفاصلة">
              <input value={v.tags} onChange={(e) => set("tags", e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Panel>
      </div>
    </form>
  );
}

function UrlAdder({ onAdd }: { onAdd: (url: string) => void }) {
  const [url, setUrl] = useState("");
  const ok = /^(https:\/\/|\/)/.test(url.trim());
  return (
    <div className="mt-3 flex gap-2">
      <input value={url} onChange={(e) => setUrl(e.target.value)} dir="ltr" placeholder="أو أضف رابط صورة (https://... أو /catalog/...)" className={`${inputCls} h-9 text-xs`} />
      <button
        type="button"
        disabled={!ok}
        onClick={() => {
          onAdd(url.trim());
          setUrl("");
        }}
        className={buttonClass({ variant: "outline", size: "sm" })}
      >
        إضافة
      </button>
    </div>
  );
}
