"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";
import { themeClasses } from "./theme";

/**
 * @param firstSvg Inline markup for the first slide's illustration (see
 *   inlineCatalogSvg) so the above-the-fold visual needs no extra request.
 */
export function HeroCarousel({ banners, firstSvg }: { banners: Banner[]; firstSvg?: string | null }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;
  const touch = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="العروض الرئيسية"
      className="relative overflow-hidden rounded-[18px] sm:rounded-[22px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(index + (dx > 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(${index * 100}%)` }}>
        {banners.map((b, i) => {
          const t = themeClasses(b.theme);
          return (
            <div
              key={b.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} من ${count}`}
              aria-hidden={i !== index}
              className={cn("relative grid min-h-[300px] w-full shrink-0 grid-cols-1 items-center overflow-hidden sm:min-h-[380px] md:grid-cols-[1.1fr_1fr] lg:min-h-[420px]", t.bg)}
            >
              <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
              <div className="relative z-10 px-5 pb-32 pt-6 sm:px-10 sm:pb-44 md:py-12 lg:px-14">
                {b.eyebrow && <p className={cn("mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold sm:text-sm", t.chip)}>{b.eyebrow}</p>}
                <h2 className={cn("max-w-xl text-[24px] font-bold leading-[1.25] sm:text-4xl lg:text-[46px]", t.title)}>{b.title}</h2>
                {b.subtitle && <p className={cn("mt-2.5 line-clamp-2 max-w-lg text-[14.5px] leading-7 sm:mt-3 sm:line-clamp-none sm:text-lg", t.text)}>{b.subtitle}</p>}
                {b.cta_label && b.cta_href && (
                  <Link
                    href={b.cta_href}
                    tabIndex={i === index ? 0 : -1}
                    className={cn("mt-5 inline-flex h-11 sm:mt-6 sm:h-12 items-center gap-2 rounded-xl px-6 text-[15px] font-bold transition-transform active:scale-[0.97]", t.cta)}
                  >
                    {b.cta_label}
                    <ChevronLeft className="size-4" aria-hidden />
                  </Link>
                )}
              </div>
              {b.image_url && (
                <div className="absolute inset-x-0 bottom-0 h-32 sm:h-44 md:relative md:inset-auto md:h-full md:min-h-[380px]">
                  {i === 0 && firstSvg ? (
                    <div
                      className="absolute inset-0 flex items-end md:items-center [&>svg]:h-full [&>svg]:w-full md:[&>svg]:h-auto md:[&>svg]:max-h-full"
                      dangerouslySetInnerHTML={{ __html: firstSvg }}
                    />
                  ) : (
                    <Image src={b.image_url} alt="" fill priority={i === 0} fetchPriority={i === 0 ? "high" : "low"} sizes="(min-width: 768px) 45vw, 100vw" className="object-contain object-bottom md:object-center" />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-1.5 z-20 flex justify-center">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`الشريحة ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="group grid h-6 min-w-6 place-items-center px-0.5"
              >
                <span className={cn("block h-2 rounded-full transition-all", i === index ? "w-6 bg-gold-400" : "w-2 bg-white/50 group-hover:bg-white/80")} />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="السابق"
            onClick={() => go(index - 1)}
            className="absolute start-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink-900 shadow hover:bg-white md:grid"
          >
            <ChevronRight className="size-5" />
          </button>
          <button
            type="button"
            aria-label="التالي"
            onClick={() => go(index + 1)}
            className="absolute end-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink-900 shadow hover:bg-white md:grid"
          >
            <ChevronLeft className="size-5" />
          </button>
        </>
      )}
    </section>
  );
}
