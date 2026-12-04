"use client";
import Link from "next/link";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container-page py-16">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-festival-100 text-festival-600">
          <TriangleAlert className="size-9" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-bold">حصلت مشكلة مؤقتة</h1>
        <p className="mt-2 text-ink-500">معلش، حصل خطأ أثناء تحميل الصفحة. حاول تاني بعد لحظات.</p>
        <div className="mt-6 flex gap-3">
          <Button onClick={reset}>حاول تاني</Button>
          <Link href="/" className={buttonClass({ variant: "outline" })}>الرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
