"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Minus, Plus, Zap } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { MAX_QTY_PER_LINE, useCart } from "@/lib/store";
import { toLine, type CartPayload } from "@/lib/product";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton, CompareButton, WishlistButton } from "./product-actions";

export function QuantityStepper({ value, onChange, max, size = "md" }: { value: number; onChange: (n: number) => void; max: number; size?: "sm" | "md" }) {
  const cap = Math.max(1, Math.min(max, MAX_QTY_PER_LINE));
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div className={`inline-flex ${h} items-center rounded-xl border border-ink-200 bg-white`}>
      <button type="button" aria-label="زيادة الكمية" disabled={value >= cap} onClick={() => onChange(Math.min(cap, value + 1))} className="grid h-full w-10 place-items-center text-ink-700 disabled:text-ink-300">
        <Plus className="size-4" />
      </button>
      <span className="num w-8 text-center font-semibold" aria-live="polite" aria-label={`الكمية ${value}`}>
        {value}
      </span>
      <button type="button" aria-label="تقليل الكمية" disabled={value <= 1} onClick={() => onChange(Math.max(1, value - 1))} className="grid h-full w-10 place-items-center text-ink-700 disabled:text-ink-300">
        <Minus className="size-4" />
      </button>
    </div>
  );
}

export function BuyBox({ payload }: { payload: CartPayload }) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const router = useRouter();
  const out = payload.maxQuantity <= 0;

  return (
    <div className="space-y-3">
      {!out && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-ink-700">الكمية</span>
          <QuantityStepper value={qty} onChange={setQty} max={payload.maxQuantity} />
        </div>
      )}
      <div className="flex gap-2">
        <AddToCartButton payload={payload} quantity={qty} size="lg" className="flex-1" />
        <WishlistButton payload={payload} className="size-12 shrink-0" />
        <CompareButton payload={payload} className="size-12 shrink-0" />
      </div>
      {!out && (
        <button
          type="button"
          onClick={() => {
            add(toLine(payload), qty);
            router.push("/checkout");
          }}
          className={buttonClass({ variant: "accent", size: "lg", className: "w-full" })}
        >
          <Zap className="size-4" aria-hidden />
          اشتري الآن
        </button>
      )}
    </div>
  );
}

export function StickyBuyBar({ payload }: { payload: CartPayload }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 px-4 py-2.5 backdrop-blur pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs text-ink-500">{payload.name}</p>
          <p className="num font-bold text-ink-900">{formatPrice(payload.price)}</p>
        </div>
        <AddToCartButton payload={payload} size="md" className="ms-auto w-auto flex-1" />
      </div>
    </div>
  );
}
