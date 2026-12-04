import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-gold-50 text-gold-700">
          <SearchX className="size-9" aria-hidden />
        </span>
        <p className="num mt-6 text-5xl font-bold text-ink-900">404</p>
        <h1 className="mt-2 text-2xl font-bold">الصفحة دي مش موجودة</h1>
        <p className="mt-2 text-ink-500">ممكن يكون الرابط اتغير أو المنتج مبقاش متاح. جرّب البحث أو ارجع للرئيسية.</p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className={buttonClass()}>الرئيسية</Link>
          <Link href="/offers" className={buttonClass({ variant: "outline" })}>العروض</Link>
        </div>
      </div>
    </div>
  );
}
