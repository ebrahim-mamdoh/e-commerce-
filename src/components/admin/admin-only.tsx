import { ShieldAlert } from "lucide-react";

export function AdminOnly() {
  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow-card ring-1 ring-ink-200/70">
      <ShieldAlert className="mx-auto size-10 text-warning-600" aria-hidden />
      <h1 className="mt-3 text-lg font-bold">الصفحة دي للمدير فقط</h1>
      <p className="mt-1 text-sm text-ink-500">صلاحيتك الحالية «موظف». اطلب من مدير المتجر لو محتاج تعدّل الإعدادات أو الفريق.</p>
    </div>
  );
}
