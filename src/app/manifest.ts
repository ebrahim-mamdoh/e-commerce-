import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "عاشور — اسمنا ضمان",
    short_name: "عاشور",
    description: "أجهزة كهربائية وأدوات منزلية وباقات جهاز العروسة — أكتر من 50 سنة.",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar-EG",
    background_color: "#f7f5f0",
    theme_color: "#16181d",
    categories: ["shopping"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
