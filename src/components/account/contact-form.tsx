"use client";
import { useActionState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { sendContactMessage, type ContactState } from "@/app/(store)/contact/actions";
import { buttonClass } from "@/components/ui/button";

const input = "mt-1.5 block h-12 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-[15px] focus:border-gold-500 focus:outline-none";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, { status: "idle" });
  if (state.status === "ok")
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <CircleCheck className="size-12 text-success-600" aria-hidden />
        <p className="mt-3 text-lg font-bold">وصلتنا رسالتك</p>
        <p className="mt-1 text-sm text-ink-500">فريق عاشور هيرد عليك في أقرب وقت.</p>
      </div>
    );
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">
        الاسم <span className="text-festival-600">*</span>
        <input name="name" required minLength={3} maxLength={80} autoComplete="name" defaultValue={state.values?.name} className={input} />
      </label>
      <label className="text-sm font-medium">
        رقم الموبايل <span className="text-festival-600">*</span>
        <input name="phone" required type="tel" inputMode="tel" dir="ltr" autoComplete="tel" defaultValue={state.values?.phone} className={`${input} text-end`} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        البريد الإلكتروني (اختياري)
        <input name="email" type="email" dir="ltr" autoComplete="email" defaultValue={state.values?.email} className={`${input} text-end`} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        رسالتك <span className="text-festival-600">*</span>
        <textarea name="message" required minLength={10} maxLength={1500} rows={5} defaultValue={state.values?.message} className={`${input} h-auto py-3`} />
      </label>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-festival-600 sm:col-span-2">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass({ size: "lg", className: "sm:col-span-2" })}>
        {pending && <LoaderCircle className="size-5 animate-spin" />}
        إرسال
      </button>
    </form>
  );
}
