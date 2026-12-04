"use client";
import { useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { saveSettings, type SettingsInput } from "@/app/admin/(panel)/settings/actions";
import { buttonClass } from "@/components/ui/button";
import { useAction } from "./client-ui";
import { Field, Panel, inputCls } from "./ui";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [v, setV] = useState(initial);
  const { run, pending } = useAction();
  const set = <K extends keyof SettingsInput>(k: K, val: SettingsInput[K]) => setV((s) => ({ ...s, [k]: val }));
  const text = (k: keyof SettingsInput, label: string, hint?: string, ltr = false) => (
    <Field label={label} hint={hint}>
      <input dir={ltr ? "ltr" : undefined} value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} className={inputCls} />
    </Field>
  );
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSettings(v));
      }}
    >
      <Panel title="بيانات المتجر">
        <div className="grid gap-4 sm:grid-cols-2">
          {text("store_name", "اسم المتجر *")}
          {text("legal_name", "الاسم القانوني")}
          {text("tagline", "الشعار", "مثال: اسمنا ضمان")}
          {text("announcement", "شريط الإعلان أعلى الموقع", "اتركه فارغًا لإخفائه")}
          <Field label="نبذة الفوتر" className="sm:col-span-2">
            <textarea rows={2} value={v.footer_about ?? ""} onChange={(e) => set("footer_about", e.target.value)} className={`${inputCls} h-auto py-2`} />
          </Field>
        </div>
      </Panel>

      <Panel title="بيانات التواصل">
        <p className="mb-4 rounded-lg bg-warning-100 p-3 text-xs text-warning-600">اكتب بيانات حقيقية ومؤكدة فقط. الحقول الفارغة لا تظهر في الموقع.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("phone", "رقم التليفون", undefined, true)}
          {text("whatsapp", "واتساب (صيغة دولية)", "مثال: 2010xxxxxxxx", true)}
          {text("email", "البريد الإلكتروني", undefined, true)}
          {text("working_hours", "مواعيد العمل")}
          {text("address", "العنوان")}
          {text("map_url", "رابط الخريطة", "https://maps...", true)}
        </div>
      </Panel>

      <Panel title="السوشيال ميديا">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["facebook", "instagram", "tiktok", "youtube"] as const).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input dir="ltr" value={v.social[k] ?? ""} onChange={(e) => set("social", { ...v.social, [k]: e.target.value })} placeholder="https://" className={inputCls} />
            </Field>
          ))}
        </div>
      </Panel>

      <Panel title="الشحن والدفع">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رسوم الشحن الافتراضية (ج.م)" hint="0 = يتم تحديدها عند تأكيد الطلب">
            <input type="number" min={0} value={String(v.default_shipping_fee ?? 0)} onChange={(e) => set("default_shipping_fee", e.target.value)} className={inputCls} />
          </Field>
          <Field label="شحن مجاني للطلبات فوق (ج.م)" hint="فارغ = بدون شحن مجاني">
            <input type="number" min={0} value={v.free_shipping_threshold == null ? "" : String(v.free_shipping_threshold)} onChange={(e) => set("free_shipping_threshold", e.target.value)} className={inputCls} />
          </Field>
          <Field label="ملاحظة التوصيل" hint="تظهر في صفحة المنتج والسلة — بدون وعود بمواعيد غير مؤكدة" className="sm:col-span-2">
            <input value={v.delivery_note ?? ""} onChange={(e) => set("delivery_note", e.target.value)} className={inputCls} />
          </Field>
          <fieldset className="space-y-2 text-sm sm:col-span-2">
            <legend className="mb-1.5 font-medium text-ink-800">طرق الدفع</legend>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.payment_methods.cod} onChange={(e) => set("payment_methods", { ...v.payment_methods, cod: e.target.checked })} className="size-4 accent-gold-600" /> كاش عند الاستلام
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.payment_methods.card_on_delivery} onChange={(e) => set("payment_methods", { ...v.payment_methods, card_on_delivery: e.target.checked })} className="size-4 accent-gold-600" /> كارت عند الاستلام
            </label>
            <label className="flex items-center gap-2 text-ink-400">
              <input type="checkbox" disabled checked={false} className="size-4" /> دفع أونلاين بالكارت / إنستاباي — يحتاج ربط بوابة دفع (Paymob أو Fawry...) واختبارها أولًا
            </label>
          </fieldset>
        </div>
      </Panel>

      <Panel title="وضع العرض التجريبي">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={v.demo_mode} onChange={(e) => set("demo_mode", e.target.checked)} className="mt-0.5 size-4 accent-gold-600" />
          <span>
            <strong>مفعّل</strong> — الطلبات الجديدة تتسجل كطلبات تجريبية، ويظهر تنبيه في صفحة الدفع إن الموقع في مرحلة العرض.
            <span className="block text-xs text-ink-500">اقفله بس بعد مراجعة الأسعار والمخزون وبيانات التواصل وتجهيز فريق استلام الطلبات.</span>
          </span>
        </label>
      </Panel>

      <div className="sticky bottom-3 flex justify-end">
        <button type="submit" disabled={pending} className={buttonClass({ className: "shadow-lift" })}>
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} حفظ الإعدادات
        </button>
      </div>
    </form>
  );
}
