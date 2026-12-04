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
  const pointer = useRef<{
    x: number;
    y: number;
    t: number;
    axis: "x" | "y" | null;
  } | null>(null);
  const width = useRef(1);
  const dragged = useRef(false);
  const root = useRef<HTMLDivElement>(null);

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

  // Exact height: the CSS estimate of the header height is replaced by the measured one
  // (the hero fills the screen, so nothing visible below it moves — no layout shift).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sync = () => el.style.setProperty("--hero-top", `${el.getBoundingClientRect().top + window.scrollY}px`);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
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
    pointer.current = {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      axis: null,
    };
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
    <div ref={root} className="@container [--hero-top:154px] md:[--hero-top:148px] lg:[--hero-top:156px]">
      <section
        aria-roledescription="carousel"
        aria-label="العروض الرئيسية"
        className={cn(
          "relative overflow-hidden bg-ink-950 [--edge:max(5rem,calc((100cqw-1320px)/2+1.5rem))]",
          // Edge to edge, and exactly the screen height below the header. On wide landscape screens the
          // height stays within 1.5:1–2.9:1 so a group photo is never cut sideways or at the heads.
          "h-[max(520px,calc(100svh-var(--hero-top)))]",
          "wide:h-[clamp(calc(100cqw/2.9),calc(100svh-var(--hero-top)),calc(100cqw/1.5))]",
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
                  <button key={b.id} type="button" aria-label={`الشريحة ${i + 1}`} aria-current={i === index} onClick={() => goTo(i)} className="group grid h-6 min-w-6 place-items-center px-0.5">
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
                              ? {
                                  animation: `hero-progress ${INTERVAL}ms linear both`,
                                  animationPlayState: paused ? "paused" : "running",
                                }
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
              className="absolute start-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 wide:grid"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              type="button"
              aria-label="التالي"
              onClick={() => step(1)}
              className="absolute end-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 wide:grid"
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
  on
    ? {
        className: "animate-[hero-in_0.7s_cubic-bezier(0.2,0.7,0.2,1)_both]",
        style: { animationDelay: `${delay}ms` },
      }
    : { className: "", style: undefined };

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
        <p className={cn("mb-3 inline-block self-start rounded-full px-3.5 py-1 text-xs font-semibold sm:text-sm", tone.chip, e0.className)} style={e0.style}>
          {b.eyebrow}
        </p>
      )}
      {/* Compact (photo slides, wide screens): title and button share one line so the copy stays above the people. */}
      <div className={cn(compact && "wide:flex wide:flex-wrap wide:items-center wide:gap-x-8 wide:gap-y-4")}>
        <h2
          className={cn(
            "max-w-xl text-balance text-[26px] font-bold leading-[1.25] sm:text-4xl lg:text-[50px] lg:leading-[1.2]",
            compact && "wide:max-w-none wide:text-[34px] lg:text-[44px] xl:text-[48px]",
            tone.title,
            e1.className,
          )}
          style={e1.style}
        >
          {b.title}
        </h2>
        {b.subtitle && (
          <p className={cn("mt-2.5 line-clamp-2 max-w-lg text-[14.5px] leading-7 sm:mt-4 sm:line-clamp-none sm:text-lg", compact && "wide:hidden", tone.text, e2.className)} style={e2.style}>
            {b.subtitle}
          </p>
        )}
        {b.cta_label && b.cta_href && (
          <div className={e3.className} style={e3.style}>
            <Link
              href={b.cta_href}
              draggable={false}
              className={cn(
                "mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-[15px] font-bold shadow-lg shadow-black/20 transition-transform active:scale-[0.97] sm:mt-7 sm:h-12",
                compact && "wide:mt-0",
                tone.cta,
              )}
            >
              {b.cta_label}
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </div>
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
    <div className="relative flex h-full flex-col overflow-hidden bg-ink-950 wide:block">
      {/* Phone backdrop: a tiny copy, stretched and blurred, fills the space around the 3:2 photo. */}
      <div aria-hidden className="absolute inset-0 wide:hidden">
        <Image src={src} alt="" fill sizes="64px" draggable={false} className="scale-125 object-cover opacity-55 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/40 to-ink-950/85" />
      </div>

      <div className="relative aspect-[3/2] w-full shrink-0 [mask-image:linear-gradient(to_bottom,black_97%,transparent)] wide:absolute wide:inset-0 wide:aspect-auto wide:[mask-image:none]">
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

      {/* Wide-screen overlay: a dark band across the top (above the team) carries the copy; a floor keeps the dots legible. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden wide:block">
        <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-ink-950/75 via-ink-950/35 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_45%_at_100%_0%,rgb(14_16_20/0.6),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-950/50 to-transparent" />
      </div>

      <SlideCopy
        banner={b}
        tone={tone}
        entering={entering}
        compact
        className="relative z-10 flex flex-1 flex-col justify-center px-5 pb-14 pt-3 sm:px-10 wide:absolute wide:start-0 wide:top-0 wide:block wide:w-[calc(min(62cqw,980px)+var(--edge))] wide:pe-0 wide:ps-(--edge) wide:pt-8 lg:pt-10 [&_h2]:drop-shadow-[0_2px_14px_rgb(0_0_0/0.5)]"
      />
    </div>
  );
}

/** Split slide: copy on the start side, catalogue illustration on the end side (below on phones). */
function IllustrationSlide({ banner: b, svg, first, entering }: { banner: Banner; svg?: string | null; first: boolean; entering: boolean }) {
  const t = themeClasses(b.theme);
  return (
    <div className={cn("relative flex h-full flex-col overflow-hidden wide:grid wide:grid-cols-[1.1fr_1fr] wide:items-center", t.bg)}>
      <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
      <SlideCopy banner={b} tone={t} entering={entering} className="relative z-10 px-5 pt-8 sm:px-10 sm:pt-12 wide:py-12 wide:pe-6 wide:ps-(--edge)" />
      {b.image_url && (
        <div className="relative mb-12 mt-4 min-h-0 flex-1 wide:mb-0 wide:mt-0 wide:h-[78%] wide:me-(--edge)">
          {svg ? (
            <div
              className="absolute inset-0 flex items-end justify-center wide:items-center [&>svg]:h-full [&>svg]:w-full wide:[&>svg]:h-auto wide:[&>svg]:max-h-full"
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
              className="object-contain object-bottom wide:object-center"
            />
          )}
        </div>
      )}
    </div>
  );
}
