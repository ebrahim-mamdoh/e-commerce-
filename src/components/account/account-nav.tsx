"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard, LogOut, MapPin, Package, User } from "lucide-react";
import { signOut } from "@/app/(store)/(auth)/actions";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "بياناتي", icon: User },
  { href: "/account/orders", label: "طلباتي", icon: Package },
  { href: "/account/addresses", label: "عناويني", icon: MapPin },
  { href: "/wishlist", label: "المفضلة", icon: Heart },
];

export function AccountNav({ name, isStaff }: { name: string; isStaff: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="حسابي" className="rounded-card bg-surface p-2 ring-1 ring-ink-200/60">
      <p className="px-3 pb-2 pt-2 text-sm text-ink-500">
        أهلًا، <span className="font-bold text-ink-900">{name}</span>
      </p>
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map((l) => {
          const active = l.href === "/account" ? pathname === "/account" : pathname.startsWith(l.href);
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm", active ? "bg-ink-900 font-semibold text-white" : "text-ink-700 hover:bg-canvas")}
              >
                <l.icon className="size-[18px]" aria-hidden />
                {l.label}
              </Link>
            </li>
          );
        })}
        {isStaff && (
          <li className="shrink-0">
            <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-gold-700 hover:bg-gold-50">
              <LayoutDashboard className="size-[18px]" aria-hidden />
              لوحة التحكم
            </Link>
          </li>
        )}
        <li className="shrink-0">
          <form action={signOut}>
            <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-festival-600 hover:bg-festival-100">
              <LogOut className="size-[18px]" aria-hidden />
              تسجيل الخروج
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
