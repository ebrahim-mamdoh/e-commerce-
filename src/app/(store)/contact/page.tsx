import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/account/contact-form";
import { FacebookIcon, InstagramIcon, WhatsappIcon } from "@/components/ui/icons";
import { Breadcrumbs } from "@/components/ui/section";
import { getSettings } from "@/lib/data/catalog";

export const revalidate = 300;
export const metadata: Metadata = pageMeta({ title: "تواصل معنا", description: "تواصل مع فريق عاشور للاستفسار عن الأجهزة والأسعار وباقات جهاز العروسة.", path: "/contact" });

export default async function ContactPage() {
  const s = await getSettings();
  const wa = s.whatsapp?.replace(/[^0-9]/g, "");
  const channels = [
    s.phone && { icon: Phone, label: "التليفون", value: s.phone, href: `tel:${s.phone}`, ltr: true },
    wa && { icon: WhatsappIcon, label: "واتساب", value: s.whatsapp!, href: `https://wa.me/${wa}`, ltr: true },
    s.email && { icon: Mail, label: "البريد الإلكتروني", value: s.email, href: `mailto:${s.email}`, ltr: true },
    s.social.facebook && { icon: FacebookIcon, label: "فيسبوك", value: "صفحة عاشور على فيسبوك", href: s.social.facebook },
    s.social.instagram && { icon: InstagramIcon, label: "إنستجرام", value: "عاشور على إنستجرام", href: s.social.instagram },
    s.address && { icon: MapPin, label: "العنوان", value: s.address, href: s.map_url ?? undefined },
    s.working_hours && { icon: Clock, label: "مواعيد العمل", value: s.working_hours },
  ].filter(Boolean) as { icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string; ltr?: boolean }[];

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "تواصل معنا" }]} />
      <h1 className="text-2xl font-bold sm:text-[32px]">تواصل معنا</h1>
      <p className="mt-1 text-ink-500">عندك سؤال عن منتج أو طلب؟ فريق عاشور يسعده يساعدك.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ul className="grid gap-3">
          {channels.map((c) => (
            <li key={c.label}>
              {c.href ? (
                <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-4 rounded-card bg-surface p-4 ring-1 ring-ink-200/60 hover:ring-gold-500">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink-900 text-gold-400">
                    <c.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-ink-500">{c.label}</span>
                    <span dir={c.ltr ? "ltr" : undefined} className="block break-all font-semibold text-ink-900">{c.value}</span>
                  </span>
                </a>
              ) : (
                <div className="flex items-center gap-4 rounded-card bg-surface p-4 ring-1 ring-ink-200/60">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink-900 text-gold-400">
                    <c.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-ink-500">{c.label}</span>
                    <span className="block font-semibold text-ink-900">{c.value}</span>
                  </span>
                </div>
              )}
            </li>
          ))}
          {!s.phone && !s.address && (
            <li className="rounded-card bg-gold-50 p-4 text-sm text-gold-800 ring-1 ring-gold-300/60">
              أرقام التليفون وعناوين الفروع هتتضاف قريبًا. لحد كده تقدر تبعتلنا رسالة من النموذج أو على صفحاتنا.
            </li>
          )}
        </ul>
        <div className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">ابعتلنا رسالة</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
