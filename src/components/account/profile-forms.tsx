"use client";
import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { changePassword, updateProfile, type ActionResult } from "@/app/(store)/account/actions";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fieldClass } from "./auth-forms";

function Status({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return <p role="status" className={cn("text-sm", state.ok ? "text-success-600" : "text-festival-600")}>{state.message}</p>;
}

export function ProfileForms({ profile }: { profile: { full_name: string; phone: string; email: string } }) {
  const [pState, pAction, pPending] = useActionState(updateProfile, null);
  const [wState, wAction, wPending] = useActionState(changePassword, null);
  return (
    <>
      <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">بياناتي</h2>
        <form action={pAction} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            الاسم بالكامل
            <input name="full_name" defaultValue={profile.full_name} required className={fieldClass} />
          </label>
          <label className="text-sm font-medium">
            رقم الموبايل
            <input name="phone" type="tel" dir="ltr" defaultValue={profile.phone} className={cn(fieldClass, "text-end")} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            البريد الإلكتروني
            <input value={profile.email} readOnly dir="ltr" className={cn(fieldClass, "bg-ink-100 text-end text-ink-500")} />
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={pPending} className={buttonClass()}>
              {pPending && <LoaderCircle className="size-4 animate-spin" />}
              حفظ
            </button>
            <Status state={pState} />
          </div>
        </form>
      </section>
      <section className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">تغيير كلمة المرور</h2>
        <form action={wAction} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            كلمة المرور الجديدة
            <input name="password" type="password" minLength={8} required autoComplete="new-password" dir="ltr" className={cn(fieldClass, "text-end")} />
          </label>
          <label className="text-sm font-medium">
            تأكيد كلمة المرور
            <input name="confirm" type="password" minLength={8} required autoComplete="new-password" dir="ltr" className={cn(fieldClass, "text-end")} />
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={wPending} className={buttonClass({ variant: "outline" })}>
              {wPending && <LoaderCircle className="size-4 animate-spin" />}
              تغيير كلمة المرور
            </button>
            <Status state={wState} />
          </div>
        </form>
      </section>
    </>
  );
}
