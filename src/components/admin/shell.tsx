"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Boxes,
  ExternalLink,
  FileText,
  FolderTree,
  Gem,
  House,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Percent,
  TicketPercent,
  Settings,
  ShoppingCart,
  Tags,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/app/(store)/(auth)/actions";
import { Wordmark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { group: "عام", items: [{ href: "/admin", label: "نظرة عامة", icon: LayoutDashboard }] },
  {
    group: "الكتالوج",
    items: [
      { href: "/admin/products", label: "المنتجات", icon: Package },
      { href: "/admin/categories", label: "الأقسام", icon: FolderTree },
      { href: "/admin/brands", label: "الماركات", icon: Tags },
      { href: "/admin/inventory", label: "المخزون", icon: Boxes },
    ],
  },
  {
    group: "المبيعات",
    items: [
      { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
      { href: "/admin/customers", label: "العملاء", icon: Users },
      { href: "/admin/messages", label: "الرسائل والمشتركين", icon: Mail },
    ],
  },
  {
    group: "التسويق والمحتوى",
    items: [
      { href: "/admin/promotions", label: "العروض والحملات", icon: Percent },
      { href: "/admin/coupons", label: "كوبونات الخصم", icon: TicketPercent },
      { href: "/admin/homepage", label: "الصفحة الرئيسية", icon: House },
      { href: "/admin/bridal", label: "جهاز العروسة", icon: Gem },
      { href: "/admin/pages", label: "صفحات المحتوى", icon: FileText },
    ],
  },
  {
    group: "الإعدادات",
    items: [
      { href: "/admin/settings", label: "إعدادات المتجر", icon: Settings, admin: true },
      { href: "/admin/team", label: "فريق العمل والصلاحيات", icon: UserCog, admin: true },
    ],
  },
];

export function AdminShell({
  user,
  demoMode,
  children,
}: {
  user: { name: string; email: string; role: string };
  demoMode: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seenpathname, setSeenpathname] = useState(pathname);
  if (seenpathname !== pathname) {
    setSeenpathname(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="قائمة لوحة التحكم" className="flex-1 overflow-y-auto px-3 py-4">
      {NAV.map((g) => {
        const items = g.items.filter((i) => !("admin" in i && i.admin) || user.role === "admin");
        if (!items.length) return null;
        return (
          <div key={g.group} className="mb-5">
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wide text-white/40">{g.group}</p>
            <ul className="space-y-0.5">
              {items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={isActive(i.href) ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                      isActive(i.href) ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    {isActive(i.href) && <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-gold-500" aria-hidden />}
                    <i.icon className="size-[18px]" aria-hidden />
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const sidebarFooter = (
    <div className="border-t border-white/10 p-3">
      <p className="truncate px-3 text-sm font-semibold text-white">{user.name}</p>
      <p className="truncate px-3 text-xs text-white/50">
        {user.role === "admin" ? "مدير" : "موظف"} — {user.email}
      </p>
      <div className="mt-2 flex gap-1">
        <Link href="/" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-3.5" aria-hidden />
          المتجر
        </Link>
        <form action={signOut} className="flex-1">
          <button type="submit" className="flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-festival-100">
            <LogOut className="size-3.5" aria-hidden />
            خروج
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-ink-100 lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink-950 lg:flex">
        <Link href="/admin" className="flex items-center gap-2 border-b border-white/10 px-6 py-5">
          <Wordmark className="text-3xl" />
          <span className="text-xs text-gold-300">لوحة التحكم</span>
        </Link>
        {nav}
        {sidebarFooter}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink-200 bg-white px-4 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="فتح القائمة" className="grid size-10 place-items-center rounded-lg hover:bg-ink-100">
            <Menu className="size-5" />
          </button>
          <Wordmark className="text-2xl" />
        </header>
        {demoMode && (
          <div className="bg-warning-100 px-4 py-2 text-center text-xs font-medium text-warning-600 sm:text-sm">
            وضع العرض التجريبي مفعّل — الطلبات الجديدة بتتسجل كطلبات تجريبية. يمكن إيقافه من إعدادات المتجر.
          </div>
        )}
        <main className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="قائمة لوحة التحكم">
          <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 flex w-72 animate-drawer-in flex-col bg-ink-950">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <Wordmark className="text-2xl" />
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="grid size-9 place-items-center rounded-lg text-white hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {sidebarFooter}
          </aside>
        </div>
      )}
    </div>
  );
}
