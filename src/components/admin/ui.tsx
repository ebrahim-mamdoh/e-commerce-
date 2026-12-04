import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900">
          <ChevronRight className="size-4" aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
          {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Panel({ title, actions, children, className, bodyClassName }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("rounded-xl bg-white shadow-card ring-1 ring-ink-200/70", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-3.5">
          {title && <h2 className="font-bold text-ink-900">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" | "gold"; className?: string }) {
  const tones = {
    neutral: "bg-ink-100 text-ink-600",
    success: "bg-success-100 text-success-600",
    warning: "bg-warning-100 text-warning-600",
    danger: "bg-festival-100 text-festival-700",
    info: "bg-navy-100 text-navy-700",
    gold: "bg-gold-100 text-gold-800",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone], className)}>{children}</span>;
}

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full min-w-[640px] text-sm">{children}</table>
    </div>
  );
}

export const th = "px-4 py-3 text-start text-xs font-semibold text-ink-500 bg-ink-100/60 whitespace-nowrap";
export const td = "px-4 py-3 border-t border-ink-100 align-middle";

export const inputCls =
  "block h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/25 disabled:bg-ink-100";

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-ink-800">
        <span className="mb-1.5 block">{label}</span>
        {children}
      </label>
      {hint && !error && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-festival-600">{error}</p>}
    </div>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3 text-sm">
      <span className="text-ink-500">
        صفحة <span className="num">{page}</span> من <span className="num">{pages}</span>
      </span>
      <div className="flex gap-1">
        {page > 1 && (
          <Link href={href(page - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-ink-200 px-3 hover:border-ink-900">
            <ChevronRight className="size-4" /> السابق
          </Link>
        )}
        {page < pages && (
          <Link href={href(page + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-ink-200 px-3 hover:border-ink-900">
            التالي <ChevronLeft className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone = "ink" }: { label: string; value: string; hint?: string; icon?: React.ReactNode; tone?: "ink" | "gold" | "red" | "navy" | "green" }) {
  const tones = { ink: "bg-ink-900 text-gold-400", gold: "bg-gold-100 text-gold-800", red: "bg-festival-100 text-festival-700", navy: "bg-navy-100 text-navy-700", green: "bg-success-100 text-success-600" };
  return (
    <div className="flex items-start gap-4 rounded-xl bg-white p-5 shadow-card ring-1 ring-ink-200/70">
      {icon && <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tones[tone])}>{icon}</span>}
      <div className="min-w-0">
        <p className="text-sm text-ink-500">{label}</p>
        <p className="num mt-0.5 truncate text-2xl font-bold text-ink-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-ink-400">{hint}</p>}
      </div>
    </div>
  );
}
