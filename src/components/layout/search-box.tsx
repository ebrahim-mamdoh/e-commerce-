"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LayoutGrid, LoaderCircle, Search, X } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

type Suggestion = {
  products: { slug: string; name: string; brand: string; image: string; price: number; compareAt: number | null }[];
  categories: { slug: string; name: string }[];
};

const POPULAR = ["ثلاجة نوفروست", "غسالة أوتوماتيك", "تكييف إنفرتر", "شاشة سمارت", "قلاية هوائية", "بوتاجاز"];

export function SearchBox({ className, autoFocus = false, onNavigate }: { className?: string; autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Suggestion | null>(null);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) {
          setData(await res.json());
          setActive(-1);
        }
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const submit = (term = q) => {
    const t = term.trim();
    if (!t) return;
    go(`/search?q=${encodeURIComponent(t)}`);
  };

  const showResults = q.trim().length >= 2 && data;
  const products = showResults ? data.products : [];
  const categories = showResults ? data.categories : [];

  return (
    <div ref={boxRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && products[active]) go(`/product/${products[active].slug}`);
          else submit();
        }}
        className="relative"
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          ابحث في عاشور
        </label>
        <input
          id={`${listId}-input`}
          type="search"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, products.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, -1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder="ابحث عن ثلاجة، غسالة، شاشة، ماركة..."
          className="h-11 w-full rounded-xl border border-transparent bg-white pe-12 ps-4 text-[15px] text-ink-900 placeholder:text-ink-400 focus:border-gold-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="مسح البحث"
            onClick={() => setQ("")}
            className="absolute end-11 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-400 hover:text-ink-900"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          aria-label="بحث"
          className="absolute end-1 top-1 grid size-9 place-items-center rounded-[10px] bg-gold-500 text-ink-950 hover:bg-gold-400"
        >
          {loading ? <LoaderCircle className="size-[18px] animate-spin" /> : <Search className="size-[18px]" />}
        </button>
      </form>

      {open && (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl bg-white p-2 text-ink-900 shadow-lift ring-1 ring-ink-200"
        >
          {q.trim().length < 2 ? (
            <div className="p-2">
              <p className="mb-2 text-xs font-semibold text-ink-500">عمليات بحث شائعة</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => submit(term)}
                    className="rounded-full bg-ink-100 px-3 py-1.5 text-sm text-ink-700 hover:bg-gold-100"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2 border-b border-ink-100 p-2">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3 py-1.5 text-sm text-gold-800 hover:bg-gold-100"
                    >
                      <LayoutGrid className="size-3.5" aria-hidden />
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
              {products.length === 0 && !loading && (
                <p className="p-4 text-center text-sm text-ink-500">مفيش نتائج مطابقة لـ &quot;{q}&quot; — جرّب كلمة تانية</p>
              )}
              <ul>
                {products.map((p, i) => (
                  <li key={p.slug} role="option" aria-selected={i === active}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className={cn("flex items-center gap-3 rounded-lg p-2 hover:bg-ink-100", i === active && "bg-ink-100")}
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                        <Image src={p.image} alt="" fill sizes="48px" className="object-contain p-1" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{p.name}</span>
                        <span className="block text-xs text-ink-500">{p.brand}</span>
                      </span>
                      <span className="num shrink-0 text-sm font-bold">{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => submit()}
                  className="mt-1 w-full rounded-lg p-2.5 text-center text-sm font-semibold text-gold-700 hover:bg-gold-50"
                >
                  عرض كل النتائج لـ &quot;{q}&quot;
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
