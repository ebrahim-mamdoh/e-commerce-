"use client";
import { useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { updateStock } from "@/app/admin/(panel)/inventory/actions";
import { useAction } from "./client-ui";

export function StockEditor({ productId, quantity, threshold }: { productId: string; quantity: number; threshold: number }) {
  const [q, setQ] = useState(String(quantity));
  const [t, setT] = useState(String(threshold));
  const { run, pending } = useAction();
  const dirty = q !== String(quantity) || t !== String(threshold);
  const cls = "h-9 w-20 rounded-lg border border-ink-200 px-2 text-center text-sm num focus:border-gold-500 focus:outline-none";
  return (
    <form
      className="flex items-center justify-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => updateStock(productId, Number(q), Number(t)));
      }}
    >
      <input aria-label="الكمية" type="number" min={0} value={q} onChange={(e) => setQ(e.target.value)} className={cls} />
      <input aria-label="حد التنبيه" type="number" min={0} value={t} onChange={(e) => setT(e.target.value)} className={`${cls} w-16 text-ink-500`} />
      <button type="submit" disabled={!dirty || pending} aria-label="حفظ" className="grid size-9 place-items-center rounded-lg bg-ink-900 text-white disabled:bg-ink-200">
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
      </button>
    </form>
  );
}
