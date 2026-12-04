import { cn, discountPercent, formatPrice } from "@/lib/utils";

export function Price({
  price,
  compareAt,
  size = "md",
  className,
  showSaving = false,
}: {
  price: number;
  compareAt: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
  showSaving?: boolean;
}) {
  const off = discountPercent(price, compareAt);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "num font-bold",
          off ? "text-festival-600" : "text-ink-900",
          size === "sm" && "text-[15px]",
          size === "md" && "text-[17px]",
          size === "lg" && "text-[28px] sm:text-[32px]",
        )}
      >
        {formatPrice(price)}
      </span>
      {off > 0 && compareAt && (
        <span className={cn("num text-ink-400 line-through", size === "lg" ? "text-base" : "text-[13px]")}>
          <span className="sr-only">بدلًا من </span>
          {formatPrice(compareAt)}
        </span>
      )}
      {showSaving && off > 0 && compareAt && (
        <span className="num rounded-full bg-festival-100 px-2.5 py-0.5 text-[13px] font-semibold text-festival-700">
          وفّر {formatPrice(compareAt - price)}
        </span>
      )}
    </div>
  );
}
