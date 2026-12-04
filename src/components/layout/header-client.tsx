"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, Gem, Heart, Menu, Percent, ShoppingBag, Tags, User, X } from "lucide-react";
import type { CategoryNode } from "@/lib/types";
import { cartTotals, useCart, useHydrated, useWishlist } from "@/lib/store";
import { CategoryIcon } from "@/components/ui/icons";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { SearchBox } from "./search-box";

function Counter({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="num absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-festival-600 px-1 text-[11px] font-bold text-white">
      {n > 99 ? "99+" : n}
    </span>
  );
}

export function HeaderActions() {
  const hydrated = useHydrated();
  const count = useCart((s) => cartTotals(s.lines).count);
  const wish = useWishlist((s) => s.items.length);
  return (
    <div className="flex items-center gap-0.5 sm:gap-1.5">
      <Link
        href="/account"
        className="hidden items-center gap-2 rounded-xl px-2.5 py-2 text-sm text-white/90 hover:bg-white/10 md:flex"
        aria-label="حسابي"
      >
        <User className="size-[22px]" aria-hidden />
        <span className="hidden lg:inline">حسابي</span>
      </Link>
      <Link href="/wishlist" className="relative grid size-10 place-items-center rounded-xl text-white/90 hover:bg-white/10" aria-label={`المفضلة (${hydrated ? wish : 0})`}>
        <Heart className="size-[22px]" aria-hidden />
        {hydrated && <Counter n={wish} />}
      </Link>
      <Link
        href="/cart"
        className="relative flex h-10 items-center gap-2 rounded-xl px-2 text-white/90 hover:bg-white/10 sm:px-2.5"
        aria-label={`سلة التسوق (${hydrated ? count : 0})`}
      >
        <span className="relative">
          <ShoppingBag className="size-[22px]" aria-hidden />
          {hydrated && <Counter n={count} />}
        </span>
        <span className="hidden text-sm lg:inline">السلة</span>
      </Link>
    </div>
  );
}

const EXTRA_LINKS = [
  { href: "/offers", label: "العروض", icon: Percent, className: "text-festival-600" },
  { href: "/bridal", label: "جهاز العروسة", icon: Gem, className: "text-gold-700" },
  { href: "/brands", label: "الماركات", icon: Tags, className: "" },
];

export function DesktopNav({ tree }: { tree: CategoryNode[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const [seenpathname, setSeenpathname] = useState(pathname);
  if (seenpathname !== pathname) {
    setSeenpathname(pathname);
    setOpen(null);
  }

  const schedule = (i: number | null) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(i), i === null ? 120 : 80);
  };

  const dept = open !== null ? tree[open] : null;

  return (
    <nav aria-label="الأقسام" className="relative hidden border-b border-ink-200 bg-white lg:block" onMouseLeave={() => schedule(null)}>
      <div className="container-page flex items-center gap-1">
        <ul className="scrollbar-none flex min-w-0 flex-1 items-center overflow-x-auto">
          {tree.map((d, i) => (
            <li key={d.id} onMouseEnter={() => schedule(i)}>
              <button
                type="button"
                aria-expanded={open === i}
                aria-haspopup="true"
                onClick={() => setOpen(open === i ? null : i)}
                className={cn(
                  "flex h-12 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium text-ink-800 transition-colors hover:text-gold-700 xl:px-3 xl:text-[14px]",
                  open === i && "text-gold-700",
                )}
              >
                {d.name_ar}
                <ChevronDown className={cn("size-3.5 transition-transform", open === i && "rotate-180")} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <ul className="flex shrink-0 items-center gap-0.5 border-s border-ink-200 ps-2">
          {EXTRA_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={cn("flex h-12 items-center gap-1.5 whitespace-nowrap px-2 text-[13px] font-semibold hover:text-ink-900 xl:text-[14px]", l.className)}>
                <l.icon className="size-4" aria-hidden />
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {dept && (
        <div
          className="absolute inset-x-0 top-full z-40 animate-fade-up border-t border-ink-100 bg-white shadow-lift"
          onMouseEnter={() => schedule(open)}
        >
          <div className="container-page grid grid-cols-[1fr_280px] gap-8 py-6">
            <div>
              <Link href={`/category/${dept.slug}`} className="mb-4 inline-flex items-center gap-1.5 text-lg font-bold text-ink-900 hover:text-gold-700">
                كل {dept.name_ar}
                <ChevronLeft className="size-4" aria-hidden />
              </Link>
              <ul className="grid grid-cols-3 gap-2 xl:grid-cols-4">
                {dept.children.map((c) => (
                  <li key={c.id}>
                    <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-canvas">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f1ec]">
                        {c.image_url ? (
                          <Image src={c.image_url} alt="" fill sizes="48px" className="object-contain p-1" />
                        ) : (
                          <CategoryIcon name={c.icon} className="m-3 size-6 text-gold-700" />
                        )}
                      </span>
                      <span className="text-sm font-medium text-ink-800">{c.name_ar}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={`/category/${dept.slug}`} className="relative overflow-hidden rounded-card bg-ink-900 p-5 text-white">
              <p className="text-xs text-gold-300">قسم</p>
              <p className="mt-1 text-xl font-bold">{dept.name_ar}</p>
              {dept.description && <p className="mt-2 line-clamp-3 text-sm text-white/70">{dept.description}</p>}
              {dept.image_url && (
                <Image src={dept.image_url} alt="" width={150} height={150} className="absolute -bottom-4 -start-2 opacity-90" />
              )}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export function MobileNav({ tree }: { tree: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();
  const [seenpathname, setSeenpathname] = useState(pathname);
  if (seenpathname !== pathname) {
    setSeenpathname(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة"
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-xl text-white hover:bg-white/10 lg:hidden"
      >
        <Menu className="size-6" aria-hidden />
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="القائمة">
          <button type="button" aria-label="إغلاق القائمة" className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm animate-drawer-in flex-col bg-white shadow-lift">
            <div className="flex items-center justify-between bg-ink-900 px-4 py-3">
              <Logo />
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="grid size-10 place-items-center rounded-xl text-white hover:bg-white/10">
                <X className="size-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-3 gap-2 border-b border-ink-100 p-3">
                {EXTRA_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} className="flex flex-col items-center gap-1 rounded-xl bg-canvas p-3 text-center text-[13px] font-semibold">
                    <l.icon className={cn("size-5", l.className || "text-ink-700")} aria-hidden />
                    {l.label}
                  </Link>
                ))}
              </div>
              <p className="px-4 pb-1 pt-4 text-xs font-semibold text-ink-500">تسوق حسب القسم</p>
              <ul className="px-2 pb-4">
                {tree.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      aria-expanded={expanded === d.id}
                      onClick={() => setExpanded(expanded === d.id ? null : d.id)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-start text-[15px] font-medium text-ink-900 hover:bg-canvas"
                    >
                      <CategoryIcon name={d.icon} className="size-5 text-gold-700" />
                      <span className="flex-1">{d.name_ar}</span>
                      <ChevronDown className={cn("size-4 text-ink-400 transition-transform", expanded === d.id && "rotate-180")} aria-hidden />
                    </button>
                    {expanded === d.id && (
                      <ul className="mb-2 ms-10 border-s border-ink-200 ps-3">
                        <li>
                          <Link href={`/category/${d.slug}`} className="block py-2 text-sm font-semibold text-gold-700">
                            كل {d.name_ar}
                          </Link>
                        </li>
                        {d.children.map((c) => (
                          <li key={c.id}>
                            <Link href={`/category/${c.slug}`} className="block py-2 text-sm text-ink-700">
                              {c.name_ar}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="border-t border-ink-100 p-3">
                <Link href="/account" className="flex items-center gap-3 rounded-xl px-2 py-3 text-[15px] font-medium hover:bg-canvas">
                  <User className="size-5 text-ink-500" aria-hidden />
                  حسابي وطلباتي
                </Link>
                <Link href="/compare" className="flex items-center gap-3 rounded-xl px-2 py-3 text-[15px] font-medium hover:bg-canvas">
                  <Tags className="size-5 text-ink-500" aria-hidden />
                  مقارنة المنتجات
                </Link>
                <Link href="/contact" className="flex items-center gap-3 rounded-xl px-2 py-3 text-[15px] font-medium hover:bg-canvas">
                  <ChevronLeft className="size-5 text-ink-500" aria-hidden />
                  تواصل معنا
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { SearchBox };
