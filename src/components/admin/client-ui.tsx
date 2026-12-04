"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, LoaderCircle, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";

type Result = { ok: boolean; message: string };

/** Runs a server action, shows a toast and refreshes the route on success. */
export function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<Result>, opts?: { onSuccess?: () => void; refresh?: boolean }) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          toast.success(r.message);
          opts?.onSuccess?.();
          if (opts?.refresh !== false) router.refresh();
        } else toast.error(r.message);
      } catch {
        toast.error("حصل خطأ غير متوقع، حاول تاني");
      }
    });
  return { run, pending };
}

export function ConfirmButton({
  onConfirm,
  label = "حذف",
  confirmText = "متأكد؟ لا يمكن التراجع عن الحذف.",
  className,
  icon = true,
}: {
  onConfirm: () => Promise<Result>;
  label?: string;
  confirmText?: string;
  className?: string;
  icon?: boolean;
}) {
  const { run, pending } = useAction();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={label ? undefined : "حذف"}
      title={label ? undefined : "حذف"}
      onClick={() => {
        if (window.confirm(confirmText)) run(onConfirm);
      }}
      className={cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-festival-600 hover:bg-festival-100 disabled:opacity-50", className)}
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : icon && <Trash2 className="size-4" aria-hidden />}
      {label}
    </button>
  );
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"];

/** Uploads straight from the browser to the Supabase `media` bucket (staff-only by RLS). */
export async function uploadImage(file: File, folder: string) {
  if (!TYPES.includes(file.type)) throw new Error("نوع الملف غير مدعوم — استخدم JPG أو PNG أو WEBP");
  if (file.size > MAX_BYTES) throw new Error("حجم الصورة أكبر من 5 ميجا");
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) throw new Error("فشل رفع الصورة — تأكد من صلاحياتك");
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export function ImageField({ value, onChange, folder, label = "الصورة" }: { value: string | null; onChange: (url: string | null) => void; folder: string; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-800">{label}</span>
      <div className="flex items-center gap-3">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec] ring-1 ring-ink-200">
          {value ? <Image src={value} alt="" fill sizes="80px" className="object-contain p-1" /> : <ImagePlus className="m-6 size-8 text-ink-300" aria-hidden />}
        </div>
        <div className="flex flex-col gap-1.5">
          <input
            ref={ref}
            type="file"
            accept={TYPES.join(",")}
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setBusy(true);
              try {
                onChange(await uploadImage(f, folder));
                toast.success("تم رفع الصورة");
              } catch (err) {
                toast.error((err as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          />
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={buttonClass({ variant: "outline", size: "sm" })}>
            {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {value ? "تغيير" : "رفع صورة"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-festival-600">
              <X className="size-3.5" /> إزالة
            </button>
          )}
        </div>
      </div>
      <input
        type="text"
        inputMode="url"
        aria-label={`رابط ${label}`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        placeholder="أو الصق رابط صورة / مسار مثل /catalog/..."
        dir="ltr"
        className="mt-2 block h-9 w-full rounded-lg border border-ink-200 px-3 text-xs focus:border-gold-500 focus:outline-none"
      />
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-ink-950/50" onClick={onClose} />
      <div className={cn("relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-lift sm:rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-100 bg-white px-5 py-3.5">
          <h2 className="font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="grid size-8 place-items-center rounded-lg hover:bg-ink-100">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
