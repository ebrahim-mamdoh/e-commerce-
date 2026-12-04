import type { ProductCard as ProductCardType } from "@/lib/types";
import { SectionHeading } from "@/components/ui/section";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

export function ProductRail({
  title,
  subtitle,
  href,
  products,
  className,
}: {
  title: string;
  subtitle?: string | null;
  href?: string;
  products: ProductCardType[];
  className?: string;
}) {
  if (!products.length) return null;
  return (
    <section className={cn("container-page", className)} aria-label={title}>
      <SectionHeading title={title} subtitle={subtitle} href={href} />
      <ul className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-2 sm:gap-4 md:-mx-6 md:px-6">
        {products.map((p) => (
          <li key={p.id} className="w-[46%] shrink-0 snap-start xs:w-[44%] sm:w-[31%] lg:w-[23.5%] xl:w-[19%]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
