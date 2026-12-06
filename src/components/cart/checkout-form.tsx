"use client";
import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CreditCard, Info, LoaderCircle, Lock, ShoppingBag, Smartphone, Tag, Wallet } from "lucide-react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/section";
import { checkCoupon, placeOrder, type CouponResult } from "@/app/(store)/checkout/actions";
import { cartTotals, useCart, useHydrated } from "@/lib/store";
import type { PaymentMethod } from "@/lib/types";
import { checkoutSchema, GOVERNORATES, type CheckoutInput } from "@/lib/validation";
import { cn, formatPrice } from "@/lib/utils";
import { shippingFor, shippingLabel } from "./cart-view";

const METHODS: { id: PaymentMethod; label: string; hint: string; icon: typeof Banknote }[] = [
  { id: "cod", label: "الدفع كاش عند الاستلام", hint: "ادفع نقدًا لمندوب التوصيل", icon: Banknote },
  { id: "card_on_delivery", label: "الدفع بالكارت عند الاستلام", hint: "ادفع بالفيزا أو الميزة عند الاستلام", icon: CreditCard },
  { id: "online_card", label: "الدفع أونلاين بالكارت", hint: "غير متاح حاليًا — قريبًا", icon: Lock },
  { id: "instapay", label: "إنستاباي / محفظة إلكترونية", hint: "غير متاح حاليًا — قريبًا", icon: Smartphone },
];

function Field({ label, error, children, className, required }: { label: string; error?: string; children: React.ReactNode; className?: string; required?: boolean }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-ink-800">
        {label}
        {required && <span className="text-festival-600"> *</span>}
        {children}
      </label>
      {error && (
        <p role="alert" className="mt-1 text-[13px] text-festival-600">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (err?: boolean) =>
  cn(
    "mt-1.5 block h-12 w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-gold-500/40",
    err ? "border-festival-600" : "border-ink-200 focus:border-gold-500",
  );

export type CheckoutDefaults = Partial<Pick<CheckoutInput, "full_name" | "phone" | "email" | "governorate" | "city" | "street" | "building" | "floor">>;

export function CheckoutForm({
  paymentMethods,
  shippingFee,
  freeThreshold,
  demoMode,
  defaults,
  signedIn,
}: {
  paymentMethods: Record<PaymentMethod, boolean>;
  shippingFee: number;
  freeThreshold: number | null;
  demoMode: boolean;
  defaults: CheckoutDefaults;
  signedIn: boolean;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const bundles = useCart((s) => s.bundles);
  const storedCoupon = useCart((s) => s.coupon);
  const setStoredCoupon = useCart((s) => s.setCoupon);
  const clear = useCart((s) => s.clear);
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponInput, setCouponInput] = useState(storedCoupon ?? "");
  const [checking, startCheck] = useTransition();
  const [submitting, startSubmit] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const firstEnabled = METHODS.find((m) => paymentMethods[m.id])?.id ?? "cod";
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { payment_method: firstEnabled, email: "", save_address: signedIn, ...defaults },
  });
  const method = useWatch({ control, name: "payment_method" });

  if (!hydrated) return <div className="h-96 animate-pulse rounded-card bg-surface" />;
  if (!lines.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-7" />}
        title="السلة فاضية"
        description="أضف منتجات للسلة الأول عشان تكمل الطلب."
        action={
          <Link href="/" className={buttonClass()}>
            تسوق الآن
          </Link>
        }
      />
    );
  }

  const { subtotal, count } = cartTotals(lines);
  const discount = coupon?.valid ? (coupon.discount ?? 0) : 0;
  const shipping = shippingFor(subtotal - discount, shippingFee, freeThreshold);
  const total = subtotal - discount + shipping;

  const applyCoupon = () =>
    startCheck(async () => {
      const r = await checkCoupon(couponInput, subtotal);
      setCoupon(r);
      if (r.valid) {
        setStoredCoupon(couponInput.trim().toUpperCase());
        toast.success("تم تطبيق كود الخصم");
      } else setStoredCoupon(null);
    });

  const onSubmit = handleSubmit((values) =>
    startSubmit(async () => {
      setServerError(null);
      const bundleNote = bundles.length ? `باقات جهاز العروسة المختارة: ${bundles.map((b) => b.name).join("، ")}` : undefined;
      const res = await placeOrder(
        { ...values, coupon_code: coupon?.valid ? couponInput.trim().toUpperCase() : "" },
        lines.map((l) => ({ product_id: l.productId, quantity: l.quantity })),
        bundleNote,
      );
      if (!res.ok) {
        setServerError(res.message);
        for (const [k, msg] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof CheckoutInput, { message: msg });
        toast.error(res.message);
        return;
      }
      sessionStorage.setItem(
        "ashour-last-order",
        JSON.stringify({ ...res.order, lines: lines.map((l) => ({ name: l.name, quantity: l.quantity, price: l.price, image: l.image })), payment_method: values.payment_method }),
      );
      clear();
      router.replace(`/checkout/success?order=${encodeURIComponent(res.order.order_number)}`);
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-5">
        {demoMode && (
          <p className="flex items-start gap-2.5 rounded-card bg-warning-100 p-4 text-sm text-warning-600 ring-1 ring-warning-600/20">
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>
              <strong>الموقع في وضع العرض التجريبي:</strong> الطلبات بتتسجل كطلبات تجريبية لعرض النظام ولن يتم تنفيذها أو تحصيل أي مبالغ.
            </span>
          </p>
        )}

        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6" aria-labelledby="contact-title">
          <h2 id="contact-title" className="mb-4 text-lg font-bold">
            بيانات التواصل
          </h2>
          {!signedIn && (
            <p className="mb-4 text-sm text-ink-500">
              عندك حساب؟{" "}
              <Link href="/login?next=/checkout" className="font-semibold text-gold-700 hover:underline">
                سجّل دخول
              </Link>{" "}
              عشان تتابع طلباتك. أو كمّل كزائر.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الاسم بالكامل" error={errors.full_name?.message} required>
              <input {...register("full_name")} autoComplete="name" className={inputClass(!!errors.full_name)} />
            </Field>
            <Field label="رقم الموبايل" error={errors.phone?.message} required>
              <input {...register("phone")} type="tel" inputMode="tel" dir="ltr" autoComplete="tel" placeholder="01xxxxxxxxx" className={cn(inputClass(!!errors.phone), "text-end")} />
            </Field>
            <Field label="البريد الإلكتروني (اختياري)" error={errors.email?.message} className="sm:col-span-2">
              <input {...register("email")} type="email" dir="ltr" autoComplete="email" className={cn(inputClass(!!errors.email), "text-end")} />
            </Field>
          </div>
        </section>

        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6" aria-labelledby="address-title">
          <h2 id="address-title" className="mb-4 text-lg font-bold">
            عنوان التوصيل
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="المحافظة" error={errors.governorate?.message} required>
              <select {...register("governorate")} defaultValue={defaults.governorate ?? ""} className={inputClass(!!errors.governorate)}>
                <option value="" disabled>
                  اختار المحافظة
                </option>
                {GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="المدينة / المنطقة" error={errors.city?.message} required>
              <input {...register("city")} autoComplete="address-level2" className={inputClass(!!errors.city)} />
            </Field>
            <Field label="الشارع والعنوان بالتفصيل" error={errors.street?.message} className="sm:col-span-2" required>
              <input {...register("street")} autoComplete="street-address" className={inputClass(!!errors.street)} />
            </Field>
            <Field label="رقم العمارة" error={errors.building?.message}>
              <input {...register("building")} className={inputClass(!!errors.building)} />
            </Field>
            <Field label="الدور / الشقة" error={errors.floor?.message}>
              <input {...register("floor")} className={inputClass(!!errors.floor)} />
            </Field>
            <Field label="علامة مميزة (اختياري)" error={errors.address_notes?.message} className="sm:col-span-2">
              <input {...register("address_notes")} placeholder="مثال: بجوار مسجد..." className={inputClass(!!errors.address_notes)} />
            </Field>
            {signedIn && (
              <label className="flex items-center gap-2 text-sm text-ink-700 sm:col-span-2">
                <input type="checkbox" {...register("save_address")} className="size-[18px] accent-ink-900" />
                احفظ العنوان في حسابي
              </label>
            )}
          </div>
        </section>

        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6" aria-labelledby="pay-title">
          <h2 id="pay-title" className="mb-4 text-lg font-bold">
            طريقة الدفع
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup">
            {METHODS.map((m) => {
              const enabled = paymentMethods[m.id];
              return (
                <label
                  key={m.id}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3.5 transition-colors",
                    enabled ? "cursor-pointer" : "cursor-not-allowed opacity-55",
                    method === m.id && enabled ? "border-ink-900 bg-ink-100/60" : "border-ink-200",
                  )}
                >
                  <input type="radio" value={m.id} disabled={!enabled} {...register("payment_method")} className="mt-1 size-[18px] accent-ink-900" />
                  <m.icon className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
                  <span>
                    <span className="block text-[15px] font-semibold text-ink-900">{m.label}</span>
                    <span className="block text-xs text-ink-500">{enabled ? m.hint : "غير متاح حاليًا — قريبًا"}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
          <Field label="ملاحظات على الطلب (اختياري)" error={errors.notes?.message}>
            <textarea {...register("notes")} rows={3} placeholder="مثال: أفضل التواصل بعد الساعة 5 مساءً" className={cn(inputClass(!!errors.notes), "h-auto py-3")} />
          </Field>
        </section>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-[140px]" aria-label="ملخص الطلب">
        <div className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
          <h2 className="mb-3 text-lg font-bold">
            طلبك <span className="num text-sm font-normal text-ink-500">({count} قطعة)</span>
          </h2>
          <ul className="max-h-72 space-y-3 overflow-y-auto">
            {lines.map((l) => (
              <li key={l.productId} className="flex items-center gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                  <Image src={mediaUrl(l.image) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="56px" className="object-contain p-1" />
                  <span className="num absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-ink-900 text-[11px] text-white">{l.quantity}</span>
                </span>
                <span className="line-clamp-2 flex-1 text-sm text-ink-800">{l.name}</span>
                <span className="num text-sm font-semibold">{formatPrice(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          {bundles.length > 0 && (
            <p className="mt-3 rounded-lg bg-gold-50 p-2.5 text-xs text-gold-800">
              باقات مختارة: {bundles.map((b) => b.name).join("، ")} — سعر الباقة النهائي يتأكد مع فريق المبيعات.
            </p>
          )}

          <div className="mt-4 border-t border-ink-100 pt-4">
            <label htmlFor="coupon" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
              <Tag className="size-4 text-gold-700" aria-hidden />
              كود الخصم
            </label>
            <div className="flex gap-2">
              <input
                id="coupon"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCoupon(null);
                }}
                dir="ltr"
                className="h-11 min-w-0 flex-1 rounded-xl border border-ink-200 px-3 text-center font-semibold uppercase tracking-wider focus:border-gold-500 focus:outline-none"
              />
              <button type="button" onClick={applyCoupon} disabled={checking || !couponInput.trim()} className={buttonClass({ variant: "outline", size: "md", className: "h-11" })}>
                {checking ? <LoaderCircle className="size-4 animate-spin" /> : "تطبيق"}
              </button>
            </div>
            {coupon && (
              <p role="status" className={cn("mt-1.5 text-[13px]", coupon.valid ? "text-success-600" : "text-festival-600")}>
                {coupon.valid ? `تم تطبيق الكود — خصم ${formatPrice(coupon.discount ?? 0)}` : (coupon.message ?? "الكود غير صالح")}
              </p>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-ink-500">المجموع</dt>
              <dd className="num font-semibold">{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-success-600">
                <dt>خصم الكود</dt>
                <dd className="num font-semibold">- {formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">التوصيل</dt>
              <dd className="num font-semibold">{shippingLabel(shipping, shippingFee, freeThreshold)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-3 text-lg">
              <dt className="font-bold">الإجمالي</dt>
              <dd className="num font-bold">{formatPrice(total)}</dd>
            </div>
          </dl>
          {serverError && (
            <p role="alert" className="mt-3 rounded-lg bg-festival-100 p-2.5 text-sm text-festival-700">
              {serverError}
            </p>
          )}
          <button type="submit" disabled={submitting} className={buttonClass({ size: "lg", className: "mt-4 w-full" })}>
            {submitting ? <LoaderCircle className="size-5 animate-spin" /> : <Wallet className="size-5" aria-hidden />}
            {submitting ? "جارٍ تسجيل الطلب..." : "تأكيد الطلب"}
          </button>
          <p className="mt-2 text-center text-xs leading-5 text-ink-400">
            بتأكيد الطلب أنت موافق على{" "}
            <Link href="/pages/terms" className="underline">
              الشروط والأحكام
            </Link>
            . فريق عاشور هيتواصل معاك لتأكيد السعر النهائي وموعد التوصيل.
          </p>
        </div>
      </aside>
    </form>
  );
}
