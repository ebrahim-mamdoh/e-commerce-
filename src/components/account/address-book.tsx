"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAddress, saveAddress } from "@/app/(store)/account/actions";
import { buttonClass } from "@/components/ui/button";
import { addressSchema, GOVERNORATES, type AddressInput } from "@/lib/validation";
import { addressLine } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { fieldClass } from "./auth-forms";

type Address = AddressInput & { id: string; is_default: boolean };

function AddressForm({ initial, id, onDone }: { initial?: Partial<AddressInput>; id?: string; onDone: () => void }) {
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: "المنزل", ...initial },
  });
  const err = (k: keyof AddressInput) => errors[k]?.message && <span className="mt-1 block text-[13px] text-festival-600">{errors[k]?.message}</span>;
  return (
    <form
      onSubmit={handleSubmit((v) =>
        start(async () => {
          const r = await saveAddress(v, id);
          if (r.ok) {
            toast.success(r.message);
            onDone();
          } else toast.error(r.message);
        }),
      )}
      className="grid gap-4 rounded-card bg-surface p-5 ring-1 ring-gold-500 sm:grid-cols-2"
      noValidate
    >
      <label className="text-sm font-medium">اسم العنوان<input {...register("label")} className={fieldClass} />{err("label")}</label>
      <label className="text-sm font-medium">الاسم بالكامل<input {...register("full_name")} className={fieldClass} />{err("full_name")}</label>
      <label className="text-sm font-medium">رقم الموبايل<input {...register("phone")} type="tel" dir="ltr" className={cn(fieldClass, "text-end")} />{err("phone")}</label>
      <label className="text-sm font-medium">
        المحافظة
        <select {...register("governorate")} className={fieldClass} defaultValue={initial?.governorate ?? ""}>
          <option value="" disabled>اختار المحافظة</option>
          {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        {err("governorate")}
      </label>
      <label className="text-sm font-medium">المدينة / المنطقة<input {...register("city")} className={fieldClass} />{err("city")}</label>
      <label className="text-sm font-medium">الشارع<input {...register("street")} className={fieldClass} />{err("street")}</label>
      <label className="text-sm font-medium">رقم العمارة<input {...register("building")} className={fieldClass} /></label>
      <label className="text-sm font-medium">الدور / الشقة<input {...register("floor")} className={fieldClass} /></label>
      <label className="text-sm font-medium sm:col-span-2">علامة مميزة<input {...register("notes")} className={fieldClass} /></label>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" {...register("is_default")} className="size-[18px] accent-ink-900" />العنوان الافتراضي</label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={pending} className={buttonClass()}>{pending && <LoaderCircle className="size-4 animate-spin" />}حفظ العنوان</button>
        <button type="button" onClick={onDone} className={buttonClass({ variant: "ghost" })}>إلغاء</button>
      </div>
    </form>
  );
}

export function AddressBook({ addresses }: { addresses: Address[] }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">عناويني</h1>
        {editing !== "new" && (
          <button type="button" onClick={() => setEditing("new")} className={buttonClass({ size: "sm" })}>
            <Plus className="size-4" /> عنوان جديد
          </button>
        )}
      </div>
      {editing === "new" && <AddressForm onDone={() => setEditing(null)} />}
      {!addresses.length && editing !== "new" && (
        <p className="rounded-card bg-surface p-6 text-center text-sm text-ink-500 ring-1 ring-ink-200/60">مفيش عناوين محفوظة لسه.</p>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {addresses.map((a) =>
          editing === a.id ? (
            <li key={a.id} className="md:col-span-2">
              <AddressForm id={a.id} initial={{ ...a, building: a.building ?? "", floor: a.floor ?? "", notes: a.notes ?? "" }} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={a.id} className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
                <div className="flex-1 text-sm">
                  <p className="font-bold text-ink-900">
                    {a.label} {a.is_default && <span className="ms-1 rounded-full bg-gold-100 px-2 py-0.5 text-[11px] text-gold-800">افتراضي</span>}
                  </p>
                  <p className="mt-1 text-ink-700">{a.full_name} — <span dir="ltr">{a.phone}</span></p>
                  <p className="text-ink-500">{addressLine(a)}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setEditing(a.id)} className={buttonClass({ variant: "outline", size: "sm" })}><Pencil className="size-3.5" />تعديل</button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (!confirm("تحذف العنوان ده؟")) return;
                    start(async () => {
                      const r = await deleteAddress(a.id);
                      if (r.ok) toast.success(r.message);
                      else toast.error(r.message);
                    });
                  }}
                  className={buttonClass({ variant: "ghost", size: "sm", className: "text-festival-600" })}
                >
                  <Trash2 className="size-3.5" />حذف
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
