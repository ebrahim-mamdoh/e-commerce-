"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { MAX_COMPARE, useCart, useCompare, useHydrated, useWishlist } from "@/lib/store";
import { toLine, toSaved, type CartPayload } from "@/lib/product";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  payload,
  quantity = 1,
  className,
  size = "md",
  label = "أضف للسلة",
  compact = false,
}: {
  payload: CartPayload;
  quantity?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines.some((l) => l.productId === payload.productId));
  const hydrated = useHydrated();
  const out = payload.maxQuantity <= 0;

  if (out) {
    return (
      <button type="button" disabled className={buttonClass({ variant: "outline", size, className: cn("w-full", className) })}>
        غير متوفر
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        add(toLine(payload), quantity);
        toast.success("تمت الإضافة إلى السلة", {
          description: payload.name,
          action: { label: "عرض السلة", onClick: () => router.push("/cart") },
        });
      }}
      className={buttonClass({ variant: "primary", size, className: cn("w-full", className) })}
    >
      {hydrated && inCart ? <Check className="size-4" aria-hidden /> : <ShoppingCart className="size-4" aria-hidden />}
      <span className={cn(compact && "max-xs:sr-only")}>{hydrated && inCart ? "أضف مرة أخرى" : label}</span>
    </button>
  );
}

export function WishlistButton({ payload, className, withLabel = false }: { payload: CartPayload; className?: string; withLabel?: boolean }) {
  const toggle = useWishlist((s) => s.toggle);
  const active = useWishlist((s) => s.items.some((i) => i.productId === payload.productId));
  const hydrated = useHydrated();
  const on = hydrated && active;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
      onClick={() => {
        const added = toggle(toSaved(payload));
        toast(added ? "تمت الإضافة إلى المفضلة" : "تمت الإزالة من المفضلة");
      }}
      className={cn(
        withLabel
          ? buttonClass({ variant: "outline", size: "md", className: on ? "border-festival-600 text-festival-600" : "" })
          : "grid size-9 place-items-center rounded-full bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 transition-colors hover:text-festival-600",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", on && "fill-festival-600 text-festival-600")} aria-hidden />
      {withLabel && <span>{on ? "في المفضلة" : "المفضلة"}</span>}
    </button>
  );
}

export function CompareButton({ payload, className, withLabel = false }: { payload: CartPayload; className?: string; withLabel?: boolean }) {
  const router = useRouter();
  const toggle = useCompare((s) => s.toggle);
  const count = useCompare((s) => s.items.length);
  const active = useCompare((s) => s.items.some((i) => i.productId === payload.productId));
  const hydrated = useHydrated();
  const on = hydrated && active;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "إزالة من المقارنة" : "أضف للمقارنة"}
      onClick={() => {
        if (!active && count >= MAX_COMPARE) toast.info(`يمكن مقارنة ${MAX_COMPARE} منتجات كحد أقصى — تم استبدال الأقدم`);
        const added = toggle(toSaved(payload));
        toast(added ? "أضيف للمقارنة" : "أزيل من المقارنة", {
          action: added ? { label: "قارن الآن", onClick: () => router.push("/compare") } : undefined,
        });
      }}
      className={cn(
        withLabel
          ? buttonClass({ variant: "outline", size: "md", className: on ? "border-navy-700 text-navy-700" : "" })
          : "grid size-9 place-items-center rounded-full bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 transition-colors hover:text-navy-700",
        on && !withLabel && "bg-navy-700 text-white ring-navy-700 hover:text-white",
        className,
      )}
    >
      <GitCompareArrows className="size-[17px]" aria-hidden />
      {withLabel && <span>{on ? "في المقارنة" : "قارن"}</span>}
    </button>
  );
}

/**
 * Every action on a product card in a single client island: one hydration,
 * one copy of the payload in the RSC stream, one post-hydration re-render.
 * Renders the floating wishlist/compare pair (positioned against the card)
 * and the add-to-cart button.
 */
export function CardActions({ payload }: { payload: CartPayload }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines.some((l) => l.productId === payload.productId));
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.items.some((i) => i.productId === payload.productId));
  const toggleCompare = useCompare((s) => s.toggle);
  const compareCount = useCompare((s) => s.items.length);
  const compared = useCompare((s) => s.items.some((i) => i.productId === payload.productId));
  const wishOn = hydrated && wished;
  const compareOn = hydrated && compared;
  const carted = hydrated && inCart;
  const icon = "grid size-9 place-items-center rounded-full bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 transition-colors";

  return (
    <>
      <div className="absolute end-2 top-2 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          aria-pressed={wishOn}
          aria-label={wishOn ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
          onClick={() => toast(toggleWish(toSaved(payload)) ? "تمت الإضافة إلى المفضلة" : "تمت الإزالة من المفضلة")}
          className={cn(icon, "hover:text-festival-600")}
        >
          <Heart className={cn("size-[18px]", wishOn && "fill-festival-600 text-festival-600")} aria-hidden />
        </button>
        <button
          type="button"
          aria-pressed={compareOn}
          aria-label={compareOn ? "إزالة من المقارنة" : "أضف للمقارنة"}
          onClick={() => {
            if (!compared && compareCount >= MAX_COMPARE) toast.info(`يمكن مقارنة ${MAX_COMPARE} منتجات كحد أقصى — تم استبدال الأقدم`);
            const added = toggleCompare(toSaved(payload));
            toast(added ? "أضيف للمقارنة" : "أزيل من المقارنة", {
              action: added ? { label: "قارن الآن", onClick: () => router.push("/compare") } : undefined,
            });
          }}
          className={cn(icon, "hover:text-navy-700 max-sm:hidden", compareOn && "bg-navy-700 text-white ring-navy-700 hover:text-white")}
        >
          <GitCompareArrows className="size-[17px]" aria-hidden />
        </button>
      </div>
      <div className="relative z-10 pt-1.5">
        {payload.maxQuantity <= 0 ? (
          <button type="button" disabled className={buttonClass({ variant: "outline", size: "sm", className: "w-full" })}>
            غير متوفر
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              add(toLine(payload), 1);
              toast.success("تمت الإضافة إلى السلة", {
                description: payload.name,
                action: { label: "عرض السلة", onClick: () => router.push("/cart") },
              });
            }}
            className={buttonClass({ variant: "primary", size: "sm", className: "w-full" })}
          >
            {carted ? <Check className="size-4" aria-hidden /> : <ShoppingCart className="size-4" aria-hidden />}
            <span>{carted ? "أضف مرة أخرى" : "أضف للسلة"}</span>
          </button>
        )}
      </div>
    </>
  );
}

export function CompareBar() {
  const items = useCompare((s) => s.items);
  const clear = useCompare((s) => s.clear);
  const hydrated = useHydrated();
  if (!hydrated || items.length < 1) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 backdrop-blur supports-[padding:max(0px)]:pb-[max(0px,env(safe-area-inset-bottom))]">
      <div className="container-page flex items-center gap-3 py-2.5">
        <GitCompareArrows className="size-5 shrink-0 text-navy-700" aria-hidden />
        <p className="text-sm font-medium text-ink-800">
          {items.length} {items.length === 1 ? "منتج" : "منتجات"} في المقارنة
        </p>
        <button type="button" onClick={clear} className="ms-auto text-sm text-ink-500 hover:text-ink-900">
          مسح
        </button>
        <Link href="/compare" className={buttonClass({ variant: "primary", size: "sm" })}>
          قارن الآن
        </Link>
      </div>
    </div>
  );
}
