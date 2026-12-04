import Link from "next/link";
import { cn } from "@/lib/utils";

/** The "o" of the wordmark drawn as a wall socket, echoing the shop sign. */
function SocketO({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("inline-block h-[0.78em] w-[0.78em] align-[-0.04em]", className)}>
      <defs>
        <linearGradient id="ashour-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ecd8a8" />
          <stop offset="0.55" stopColor="#c8a15a" />
          <stop offset="1" stopColor="#9c7836" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="9.6" fill="none" stroke="url(#ashour-gold)" strokeWidth="3.4" />
      <circle cx="8.9" cy="12" r="1.6" fill="url(#ashour-gold)" />
      <circle cx="15.1" cy="12" r="1.6" fill="url(#ashour-gold)" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" aria-hidden className={cn("font-logo font-bold tracking-tight gold-text leading-none", className)}>
      ash
      <SocketO />
      ur
    </span>
  );
}

export function Logo({ className, compact = false, tone = "dark" }: { className?: string; compact?: boolean; tone?: "dark" | "light" }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="sr-only">عاشور — الصفحة الرئيسية</span>
      <Wordmark className="text-[28px] sm:text-[32px]" />
      {!compact && (
        <span aria-hidden className="hidden flex-col leading-tight xs:flex">
          <span className={cn("text-[15px] font-bold", tone === "dark" ? "text-white" : "text-ink-900")}>عاشور</span>
          <span className={cn("text-[11px] font-medium", tone === "dark" ? "text-gold-300" : "text-gold-700")}>اسمنا ضمان</span>
        </span>
      )}
    </Link>
  );
}
