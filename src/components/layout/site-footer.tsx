import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";
import { FacebookIcon, InstagramIcon, WhatsappIcon } from "@/components/ui/icons";
import type { CategoryNode, StoreSettings } from "@/lib/types";

export function SiteFooter({ tree, settings }: { tree: CategoryNode[]; settings: StoreSettings }) {
  const year = new Date().getFullYear();
  const wa = settings.whatsapp?.replace(/[^0-9]/g, "");
  return (
    <footer className="cv-auto mt-16 bg-ink-950 text-white/75">
      <div className="border-b border-white/10">
        <div className="container-page grid gap-4 py-6 text-sm sm:grid-cols-3">
          {[
            ["ضمان الأجهزة", "حسب شروط الشركة المصنّعة — يتأكد عند الطلب"],
            ["الدفع عند الاستلام", "كاش أو كارت عند استلام طلبك"],
            ["أكتر من 50 سنة", "خبرة وثقة في تجهيز البيوت المصرية"],
          ].map(([t, d]) => (
            <div key={t} className="flex items-start gap-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold-500" aria-hidden />
              <p>
                <span className="block font-semibold text-white">{t}</span>
                {d}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark className="text-4xl" />
          <p className="mt-1 text-sm font-semibold text-gold-300">{settings.legal_name ?? "مؤسسة عاشور"} — {settings.tagline}</p>
          {settings.footer_about && <p className="mt-4 max-w-sm text-sm leading-7">{settings.footer_about}</p>}
          <div className="mt-5 flex gap-2">
            {settings.social.facebook && (
              <a href={settings.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-gold-500 hover:text-ink-950">
                <FacebookIcon className="size-5" />
              </a>
            )}
            {settings.social.instagram && (
              <a href={settings.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-gold-500 hover:text-ink-950">
                <InstagramIcon className="size-5" />
              </a>
            )}
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-gold-500 hover:text-ink-950">
                <WhatsappIcon className="size-5" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold text-white">الأقسام</h2>
          <ul className="space-y-2.5 text-sm">
            {tree.map((d) => (
              <li key={d.id}>
                <Link href={`/category/${d.slug}`} className="hover:text-gold-300">
                  {d.name_ar}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold text-white">خدمة العملاء</h2>
          <ul className="space-y-2.5 text-sm">
            {[
              ["/pages/delivery", "التوصيل والتركيب"],
              ["/pages/warranty", "الضمان"],
              ["/pages/returns", "الاستبدال والاسترجاع"],
              ["/account/orders", "تتبع طلباتي"],
              ["/contact", "تواصل معنا"],
              ["/pages/privacy", "سياسة الخصوصية"],
              ["/pages/terms", "الشروط والأحكام"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-gold-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold text-white">عاشور</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/pages/about" className="hover:text-gold-300">عن عاشور</Link></li>
            <li><Link href="/bridal" className="hover:text-gold-300">جهاز العروسة</Link></li>
            <li><Link href="/offers" className="hover:text-gold-300">العروض</Link></li>
            <li><Link href="/brands" className="hover:text-gold-300">الماركات</Link></li>
          </ul>
          <ul className="mt-6 space-y-2.5 text-sm">
            {settings.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-gold-400" aria-hidden />
                <a href={`tel:${settings.phone}`} dir="ltr" className="hover:text-gold-300">{settings.phone}</a>
              </li>
            )}
            {settings.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-gold-400" aria-hidden />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-gold-300">{settings.email}</a>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                <span>{settings.address}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.legal_name ?? "مؤسسة عاشور"}. جميع الحقوق محفوظة.</p>
          <p className="max-w-2xl">
            الأسعار المعروضة استرشادية وقابلة للتغيير، ويتم تأكيد السعر النهائي والتوفر مع فريق عاشور عند تأكيد الطلب. أسماء الماركات ملك لأصحابها.
          </p>
        </div>
      </div>
    </footer>
  );
}
