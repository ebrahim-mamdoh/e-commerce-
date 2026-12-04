"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { signIn, signUp, type AuthState } from "@/app/(store)/(auth)/actions";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const fieldClass =
  "mt-1.5 block h-12 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-[15px] text-ink-900 placeholder:text-ink-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/30";

function PasswordInput({ name, autoComplete, label }: { name: string; autoComplete: string; label: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block text-sm font-medium text-ink-800">
      {label}
      <span className="relative block">
        <input name={name} type={show ? "text" : "password"} required minLength={6} autoComplete={autoComplete} dir="ltr" className={cn(fieldClass, "pe-12 text-end")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} className="absolute end-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-ink-400 hover:text-ink-900">
          {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      </span>
    </label>
  );
}

function Alert({ state }: { state: AuthState }) {
  if (!state.message) return null;
  return (
    <p role={state.status === "error" ? "alert" : "status"} className={cn("rounded-xl p-3 text-sm", state.status === "error" ? "bg-festival-100 text-festival-700" : "bg-success-100 text-success-600")}>
      {state.message}
    </p>
  );
}

export function LoginForm({ next, admin = false }: { next: string; admin?: boolean }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, { status: "idle" });
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Alert state={state} />
      <label className="block text-sm font-medium text-ink-800">
        البريد الإلكتروني
        <input name="email" type="email" required autoComplete="email" dir="ltr" defaultValue={state.email} className={cn(fieldClass, "text-end")} />
      </label>
      <PasswordInput name="password" autoComplete="current-password" label="كلمة المرور" />
      <button type="submit" disabled={pending} className={buttonClass({ size: "lg", variant: admin ? "accent" : "primary", className: "w-full" })}>
        {pending && <LoaderCircle className="size-5 animate-spin" />}
        تسجيل الدخول
      </button>
      {!admin && (
        <p className="text-center text-sm text-ink-500">
          معندكش حساب؟{" "}
          <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-gold-700 hover:underline">
            أنشئ حساب جديد
          </Link>
        </p>
      )}
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, { status: "idle" });
  if (state.status === "ok") return <Alert state={state} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Alert state={state} />
      <label className="block text-sm font-medium text-ink-800">
        الاسم بالكامل
        <input name="full_name" required minLength={3} autoComplete="name" className={fieldClass} />
      </label>
      <label className="block text-sm font-medium text-ink-800">
        رقم الموبايل
        <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" className={cn(fieldClass, "text-end")} />
      </label>
      <label className="block text-sm font-medium text-ink-800">
        البريد الإلكتروني
        <input name="email" type="email" required autoComplete="email" dir="ltr" defaultValue={state.email} className={cn(fieldClass, "text-end")} />
      </label>
      <PasswordInput name="password" autoComplete="new-password" label="كلمة المرور (8 حروف على الأقل)" />
      <PasswordInput name="confirm" autoComplete="new-password" label="تأكيد كلمة المرور" />
      <button type="submit" disabled={pending} className={buttonClass({ size: "lg", className: "w-full" })}>
        {pending && <LoaderCircle className="size-5 animate-spin" />}
        إنشاء الحساب
      </button>
      <p className="text-center text-sm text-ink-500">
        عندك حساب؟{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-gold-700 hover:underline">
          سجّل دخول
        </Link>
      </p>
    </form>
  );
}
