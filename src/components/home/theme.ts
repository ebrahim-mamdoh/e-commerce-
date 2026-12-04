import type { Theme } from "@/lib/types";

/** Shared colour treatments for banners, promotions and campaign blocks. */
export function themeClasses(theme: Theme) {
  switch (theme) {
    case "red":
      return {
        bg: "bg-gradient-to-bl from-festival-600 via-festival-700 to-[#6d0d14]",
        pattern: "bg-[radial-gradient(circle_at_20%_20%,rgb(255_255_255/0.14),transparent_45%)]",
        chip: "bg-white/15 text-white",
        title: "text-white",
        text: "text-white/85",
        cta: "bg-white text-festival-700 hover:bg-gold-50",
      };
    case "gold":
      return {
        bg: "bg-gradient-to-bl from-gold-100 via-gold-50 to-[#efe0bd]",
        pattern: "bg-[radial-gradient(circle_at_80%_10%,rgb(200_161_90/0.25),transparent_50%)]",
        chip: "bg-gold-500/20 text-gold-800",
        title: "text-ink-900",
        text: "text-ink-700",
        cta: "bg-ink-900 text-white hover:bg-ink-800",
      };
    case "navy":
      return {
        bg: "bg-gradient-to-bl from-navy-700 via-navy-800 to-navy-900",
        pattern: "bg-[radial-gradient(circle_at_15%_15%,rgb(255_255_255/0.12),transparent_45%)]",
        chip: "bg-white/10 text-gold-300",
        title: "text-white",
        text: "text-white/80",
        cta: "bg-gold-500 text-ink-950 hover:bg-gold-400",
      };
    case "light":
      return {
        bg: "bg-white",
        pattern: "",
        chip: "bg-ink-100 text-ink-700",
        title: "text-ink-900",
        text: "text-ink-600",
        cta: "bg-ink-900 text-white hover:bg-ink-800",
      };
    default:
      return {
        bg: "bg-gradient-to-bl from-ink-800 via-ink-900 to-ink-950",
        pattern: "bg-[radial-gradient(circle_at_85%_15%,rgb(200_161_90/0.22),transparent_45%)]",
        chip: "bg-gold-500/15 text-gold-300",
        title: "text-white",
        text: "text-white/75",
        cta: "bg-gold-500 text-ink-950 hover:bg-gold-400",
      };
  }
}
