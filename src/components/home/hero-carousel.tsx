"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";
import { themeClasses } from "./theme";

/** Autoplay interval per slide (ms). The active dot fills over this time. */
const INTERVAL = 7000;
/** Slide transition length (ms). */
const SPEED = 750;

/** A raster banner image (photo) gets the full-bleed layout; our SVG illustrations get the split layout. */
const isPhoto = (url: string | null) => Boolean(url) && !/\.svg(\?|$)/i.test(url!);

/**
 * Full-height hero carousel with an infinite loop.
 *
 * The track renders [last-clone, ...slides, first-clone]; after sliding onto
 * a clone it snaps (without transition) to the real slide, so the loop never
 * rewinds. Swipe/drag follows the finger, autoplay pauses on hover, focus,
 * drag and when the tab is hidden, and is off under reduced motion.
 *
 * @param firstSvg Inline markup for the first slide's illustration (see
 *   inlineCatalogSvg) so an above-the-fold SVG needs no extra request.
 */
export function HeroCarousel({ banners, firstSvg }: { banners: Banner[]; firstSvg?: string | null }) {
  const count = banners.length;
  const loop = count > 1;
  const [pos, setPos] = useState(loop ? 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [drag, setDrag] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [moved, setMoved] = useState(false);
  const pointer = useRef<{ x: number; y: number; t: number; axis: "x" | "y" | null } | null>(null);
  const width = useRef(1);
  const dragged = useRef(false);

  const index = loop ? (pos - 1 + count) % count : 0;
  const paused = hover || focus || hidden || drag !== 0;

  // Autoplay only when motion is welcome.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAutoplay(loop && !mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [loop]);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Re-enable the transition two frames after a silent snap so the snap itself isn't animated.
  useEffect(() => {
    if (animate) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setAnimate(true));
    });
    return () => cancelAnimationFrame(id);
  }, [animate]);

  const step = useCallback(
    (delta: number) => {
      if (!loop) return;
      setMoved(true);
      setAnimate(true);
      setPos((p) => Math.min(Math.max(p + delta, 0), count + 1));
    },
    [loop, count],
  );

  const goTo = (i: number) => {
    setMoved(true);
    setAnimate(true);
    setPos(i + 1);
  };

  // Landed on a clone → jump to its real twin without animating.
  const settle = () => {
    if (pos === count + 1) {
      setAnimate(false);
      setPos(1);
    } else if (pos === 0) {
      setAnimate(false);
      setPos(count);
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!loop || (e.pointerType === "mouse" && e.button !== 0)) return;
    width.current = e.currentTarget.offsetWidth || 1;
    pointer.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, axis: null };
    dragged.current = false;
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      p.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (p.axis === "x") {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // pointer already gone — the drag still works without capture
        }
      }
    }
    if (p.axis !== "x") return;
    dragged.current = true;
    setAnimate(false);
    setDrag(dx);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p || p.axis !== "x") return;
    const dx = e.clientX - p.x;
    const velocity = Math.abs(dx) / Math.max(e.timeStamp - p.t, 1);
    setDrag(0);
    setAnimate(true);
    // RTL: dragging toward the right reveals the next slide (it sits to the left).
    if (Math.abs(dx) > width.current * 0.18 || (velocity > 0.45 && Math.abs(dx) > 30)) step(dx > 0 ? 1 : -1);
  };

  if (!count) return null;

  const slides = loop ? [banners[count - 1], ...banners, banners[0]] : banners;

  return (
    <div className="@container">
      <section
        aria-roledescription="carousel"
        aria-label="العروض الرئيسية"
        className={cn(
          "relative overflow-hidden rounded-[18px] bg-ink-950 sm:rounded-[22px]",
          // Full height: the viewport below the header (with a peek of the next section),
          // kept between 1.55:1 and 2.3:1 on wide screens so a group photo is never cut sideways.
          "h-[max(540px,calc(100svh-var(--hero-top)))] [--hero-top:196px] sm:[--hero-top:212px]",
          "md:h-[clamp(max(460px,calc(100cqw/2.3)),calc(100svh-var(--hero-top)),calc(100cqw/1.55))] md:[--hero-top:192px] lg:[--hero-top:200px]",
        )}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(1);
          else if (e.key === "ArrowRight") step(-1);
        }}
      >
        <div
          className="flex h-full touch-pan-y select-none ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:duration-1"
          style={{
            transform: `translateX(calc(${pos * 100}% + ${drag}px))`,
            transitionProperty: animate ? "transform" : "none",
            transitionDuration: `${SPEED}ms`,
          }}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) settle();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={(e) => {
            if (dragged.current) {
              e.preventDefault();
              e.stopPropagation();
              dragged.current = false;
            }
          }}
        >
          {slides.map((b, k) => {
            const real = loop ? k - 1 : k;
            const clone = real < 0 || real >= count;
            const active = k === pos;
            return (
              <div
                key={clone ? `clone-${k}-${b.id}` : b.id}
                role={clone ? undefined : "group"}
                aria-roledescription={clone ? undefined : "slide"}
                aria-label={clone ? undefined : `${real + 1} من ${count}`}
                aria-hidden={!active}
                inert={!active}
                className="relative h-full w-full shrink-0"
              >
                {isPhoto(b.image_url) ? (
                  <PhotoSlide banner={b} first={real === 0 && !clone} entering={moved && active} />
                ) : (
                  <IllustrationSlide banner={b} svg={real === 0 && !clone ? firstSvg : null} first={real === 0 && !clone} entering={moved && active} />
                )}
              </div>
            );
          })}
        </div>

        {loop && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center sm:bottom-5">
              <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 backdrop-blur-sm">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`الشريحة ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => goTo(i)}
                    className="group grid h-6 min-w-6 place-items-center px-0.5"
                  >
                    <span
                      className={cn(
                        "relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300",
                        i === index ? "w-8 bg-white/35" : "w-1.5 bg-white/55 group-hover:bg-white/85",
                      )}
                    >
                      {i === index && (
                        <span
                          key={`${index}-${autoplay}`}
                          className="absolute inset-0 origin-right rounded-full bg-gold-400"
                          style={
                            autoplay
                              ? { animation: `hero-progress ${INTERVAL}ms linear both`, animationPlayState: paused ? "paused" : "running" }
                              : undefined
                          }
                          onAnimationEnd={() => step(1)}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-label="السابق"
              onClick={() => step(-1)}
              className="absolute start-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 md:grid"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              type="button"
              aria-label="التالي"
              onClick={() => step(1)}
              className="absolute end-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 md:grid"
            >
              <ChevronLeft className="size-5" />
            </button>
          </>
        )}
      </section>
    </div>
  );
}

/** Staggered entrance for slide copy — only after the first slide change, so the first paint is never delayed. */
const enter = (on: boolean, delay: number) =>
  on ? { className: "animate-[hero-in_0.7s_cubic-bezier(0.2,0.7,0.2,1)_both]", style: { animationDelay: `${delay}ms` } } : { className: "", style: undefined };

function SlideCopy({
  banner: b,
  entering,
  tone,
  className,
  compact = false,
}: {
  banner: Banner;
  entering: boolean;
  tone: ReturnType<typeof themeClasses>;
  className?: string;
  /** Drop the subtitle on wide screens (photo slides keep the copy off the faces). */
  compact?: boolean;
}) {
  const e0 = enter(entering, 80);
  const e1 = enter(entering, 160);
  const e2 = enter(entering, 240);
  const e3 = enter(entering, 320);
  return (
    <div className={className}>
      {b.eyebrow && (
        <p className={cn("mb-3 inline-block rounded-full px-3.5 py-1 text-xs font-semibold sm:text-sm", tone.chip, e0.className)} style={e0.style}>
          {b.eyebrow}
        </p>
      )}
      <h2 className={cn("max-w-xl text-balance text-[26px] font-bold leading-[1.25] sm:text-4xl lg:text-[50px] lg:leading-[1.2]", tone.title, e1.className)} style={e1.style}>
        {b.title}
      </h2>
      {b.subtitle && (
        <p className={cn("mt-2.5 line-clamp-2 max-w-lg text-[14.5px] leading-7 sm:mt-4 sm:line-clamp-none sm:text-lg", compact && "md:hidden", tone.text, e2.className)} style={e2.style}>
          {b.subtitle}
        </p>
      )}
      {b.cta_label && b.cta_href && (
        <div className={e3.className} style={e3.style}>
          <Link
            href={b.cta_href}
            draggable={false}
            className={cn("mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-[15px] font-bold shadow-lg shadow-black/20 transition-transform active:scale-[0.97] sm:mt-7 sm:h-12", tone.cta)}
          >
            {b.cta_label}
            <ChevronLeft className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}

/**
 * Full-bleed photo slide. The photo is anchored to the bottom so a group photo
 * keeps everyone in frame: on wide screens it fills the slide (only sky/sign
 * is trimmed), on phones it shows whole at 3:2 over a blurred copy of itself.
 */
function PhotoSlide({ banner: b, first, entering }: { banner: Banner; first: boolean; entering: boolean }) {
  const tone = themeClasses("dark");
  const src = b.image_url!;
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-ink-950 md:block">
      {/* Phone backdrop: a tiny copy, stretched and blurred, fills the space around the 3:2 photo. */}
      <div aria-hidden className="absolute inset-0 md:hidden">
        <Image src={src} alt="" fill sizes="64px" draggable={false} className="scale-125 object-cover opacity-55 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/40 to-ink-950/85" />
      </div>

      <div className="relative aspect-[3/2] w-full shrink-0 [mask-image:linear-gradient(to_bottom,black_97%,transparent)] md:absolute md:inset-0 md:aspect-auto md:[mask-image:none]">
        <Image
          src={src}
          alt=""
          fill
          draggable={false}
          preload={first}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : "low"}
          sizes="(min-width: 1320px) 1290px, calc(100vw - 2rem)"
          className="object-cover object-bottom"
        />
      </div>

      {/* Wide-screen overlay: reading side (start) darkened, plus a floor for the dots. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="absolute inset-y-0 start-0 w-[64%] bg-gradient-to-l from-ink-950/90 via-ink-950/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-950/55 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink-950/35 to-transparent" />
      </div>

      <SlideCopy
        banner={b}
        tone={tone}
        entering={entering}
        compact
        className="relative z-10 flex flex-1 flex-col justify-center px-5 pb-14 pt-3 sm:px-10 md:absolute md:start-0 md:top-0 md:block md:w-[min(50%,620px)] md:pt-10 lg:ps-16 lg:pt-12 [&_h2]:drop-shadow-[0_2px_14px_rgb(0_0_0/0.5)]"
      />
    </div>
  );
}

/** Split slide: copy on the start side, catalogue illustration on the end side (below on phones). */
function IllustrationSlide({ banner: b, svg, first, entering }: { banner: Banner; svg?: string | null; first: boolean; entering: boolean }) {
  const t = themeClasses(b.theme);
  return (
    <div className={cn("relative flex h-full flex-col overflow-hidden md:grid md:grid-cols-[1.1fr_1fr] md:items-center", t.bg)}>
      <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
      <SlideCopy banner={b} tone={t} entering={entering} className="relative z-10 px-5 pt-8 sm:px-10 sm:pt-12 md:py-12 md:ps-16 lg:ps-20" />
      {b.image_url && (
        <div className="relative mb-12 mt-4 min-h-0 flex-1 md:mb-0 md:mt-0 md:h-[78%] md:me-14">
          {svg ? (
            <div
              className="absolute inset-0 flex items-end justify-center md:items-center [&>svg]:h-full [&>svg]:w-full md:[&>svg]:h-auto md:[&>svg]:max-h-full"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <Image
              src={b.image_url}
              alt=""
              fill
              draggable={false}
              preload={first}
              loading={first ? "eager" : "lazy"}
              fetchPriority={first ? "high" : "low"}
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-contain object-bottom md:object-center"
            />
          )}
        </div>
      )}
    </div>
  );
}
