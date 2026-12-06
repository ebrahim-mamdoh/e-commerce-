"use client";
import Image from "next/image";
import { PLACEHOLDER_IMAGE } from "@/lib/media";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function Gallery({ images, name, badge }: { images: { url: string; alt: string | null }[]; name: string; badge?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const touch = useRef<number | null>(null);
  const list = images.length ? images : [{ url: PLACEHOLDER_IMAGE, alt: name }];
  const go = (i: number) => setActive(((i % list.length) + list.length) % list.length);

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse">
      <div
        className="relative aspect-square flex-1 overflow-hidden rounded-card bg-[#f3f1ec] ring-1 ring-ink-200/60"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(active + (dx > 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        {list.map((img, i) => (
          <Image
            key={img.url}
            src={img.url}
            alt={img.alt ?? name}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className={cn("object-contain p-4 transition-opacity duration-300", i === active ? "opacity-100" : "opacity-0")}
            aria-hidden={i !== active}
          />
        ))}
        {badge && <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">{badge}</div>}
        {list.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden">
            {list.map((img, i) => (
              <span key={img.url} className={cn("h-1.5 rounded-full", i === active ? "w-5 bg-ink-900" : "w-1.5 bg-ink-300")} />
            ))}
          </div>
        )}
      </div>
      {list.length > 1 && (
        <ul className="flex gap-2 md:flex-col" aria-label="صور المنتج">
          {list.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`عرض الصورة ${i + 1}`}
                aria-current={i === active}
                className={cn("relative block size-16 overflow-hidden rounded-xl bg-[#f3f1ec] ring-2 sm:size-20", i === active ? "ring-gold-500" : "ring-transparent hover:ring-ink-200")}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
