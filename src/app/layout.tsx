import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Quicksand } from "next/font/google";
import { Toaster } from "sonner";
import { SITE_URL } from "@/lib/supabase/env";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const logo = Quicksand({
  variable: "--font-logo-face",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "عاشور — اسمنا ضمان | أجهزة كهربائية وأدوات منزلية",
    template: "%s | عاشور",
  },
  description:
    "عاشور — أكتر من 50 سنة في تجارة الأجهزة الكهربائية والأدوات المنزلية. ثلاجات، غسالات، بوتاجازات، تكييفات، شاشات، أجهزة مطبخ وباقات جهاز العروسة.",
  applicationName: "عاشور",
  keywords: ["عاشور", "أجهزة كهربائية", "أدوات منزلية", "جهاز العروسة", "ثلاجات", "غسالات", "تكييفات", "مصر"],
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "عاشور — اسمنا ضمان",
    title: "عاشور — اسمنا ضمان | أجهزة كهربائية وأدوات منزلية",
    description:
      "أكتر من 50 سنة في تجارة الأجهزة الكهربائية والأدوات المنزلية. ثلاجات، غسالات، بوتاجازات، تكييفات، شاشات وباقات جهاز العروسة — والدفع عند الاستلام.",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  category: "shopping",
  other: { "geo.region": "EG", "geo.placename": "Egypt", "content-language": "ar-EG" },
  formatDetection: { telephone: false },
  verification: { google: "kEVY_-7JfBOWxEJHCCwUCXXfGoFh8s56dpbR1HTME0A" },
};

export const viewport: Viewport = {
  themeColor: "#16181d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar-EG" dir="rtl" className={`${arabic.variable} ${logo.variable}`}>
      <body className="min-h-dvh flex flex-col">
        {children}
        <Toaster position="top-center" dir="rtl" richColors closeButton toastOptions={{ style: { fontFamily: "var(--font-sans)" } }} />
      </body>
    </html>
  );
}
