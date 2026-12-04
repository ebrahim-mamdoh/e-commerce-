import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { brandLabel, primaryImage, stockOf, toCartPayload } from "@/lib/product";
import { cn, discountPercent } from "@/lib/utils";
import { Price } from "./price";
import { AddToCartButton, CompareButton, WishlistButton } from "./product-actions";

export function ProductCard({ product, priority = false, className }: { product: ProductCardType; priority?: boolean; className?: string }) {
  const off = discountPercent(product.price, product.compare_at_price);
  const stock = stockOf(product);
  const payload = toCartPayload(product);
  const href = `/product/${product.slug}`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-ink-200/60 transition-shadow duration-200 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-[#f3f1ec]">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <Image
            src={primaryImage(product)}
            alt=""
            fill
            sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw"
            priority={priority}
            className={cn("object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]", stock.state === "out" && "opacity-60")}
          />
        </Link>
        <div className="pointer-events-none absolute start-2 top-2 flex flex-col items-start gap-1">
          {off > 0 && <span className="num rounded-md bg-festival-600 px-2 py-0.5 text-xs font-bold text-white">-{off}%</span>}
          {product.is_new && <span className="rounded-md bg-navy-700 px-2 py-0.5 text-xs font-semibold text-white">جديد</span>}
          {product.is_best_seller && !product.is_new && (
            <span className="rounded-md bg-gold-500 px-2 py-0.5 text-xs font-semibold text-ink-950">الأكثر مبيعًا</span>
          )}
        </div>
        <div className="absolute end-2 top-2 flex flex-col gap-1.5">
          <WishlistButton payload={payload} />
          <CompareButton payload={payload} className="max-sm:hidden" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-3.5">
        <p className="text-xs font-medium text-gold-700">{brandLabel(product)}</p>
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-[1.3] text-ink-900 sm:text-[15px]">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {product.name_ar}
          </Link>
        </h3>
        {product.model && (
          <p dir="ltr" className="truncate text-end text-[11px] text-ink-400">
            {product.model}
          </p>
        )}
        {product.rating_count > 0 && (
          <p className="flex items-center gap-1 text-xs text-ink-500">
            <Star className="size-3.5 fill-gold-500 text-gold-500" aria-hidden />
            <span className="num">{product.rating_avg.toFixed(1)}</span>
            <span className="num">({product.rating_count})</span>
          </p>
        )}
        <div className="mt-auto pt-1">
          <Price price={product.price} compareAt={product.compare_at_price} size="sm" />
          <p
            className={cn(
              "mt-0.5 text-xs",
              stock.state === "in" && "text-success-600",
              stock.state === "low" && "text-warning-600",
              stock.state === "out" && "text-ink-400",
            )}
          >
            {stock.label}
          </p>
        </div>
        <div className="relative z-10 pt-1.5">
          <AddToCartButton payload={payload} size="sm" label="أضف للسلة" />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, className }: { products: ProductCardType[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4", className)}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
