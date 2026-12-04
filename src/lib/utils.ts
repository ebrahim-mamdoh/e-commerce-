import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const egp = new Intl.NumberFormat("ar-EG-u-nu-latn", { maximumFractionDigits: 0 });

/** 12999 -> "12,999 ج.م" (Western digits are the norm in Egyptian retail). */
export function formatPrice(value: number | string | null | undefined) {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return `${egp.format(Math.round(n))} ج.م`;
}

export function formatNumber(value: number) {
  return egp.format(value);
}

export function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

const dateFmt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium" });
const dateTimeFmt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });

export function formatDate(value: string | Date) {
  return dateFmt.format(new Date(value));
}
export function formatDateTime(value: string | Date) {
  return dateTimeFmt.format(new Date(value));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function pluralAr(n: number, one: string, two: string, few: string, many: string) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${formatNumber(n)} ${few}`;
  return `${formatNumber(n)} ${many}`;
}
