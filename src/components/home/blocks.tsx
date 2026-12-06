import Image from "next/image";
import { mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, Gem, Headset, Quote, ShieldCheck, Store, Truck } from "lucide-react";
import type { Banner, Brand, BridalPackageWithItems, CategoryNode, Promotion } from "@/lib/types";
import { SectionHeading } from "@/components/ui/section";
import { CategoryIcon } from "@/components/ui/icons";
import { cn, formatPrice } from "@/lib/utils";
import { themeClasses } from "./theme";
import { FestivalCountdown } from "./festival-countdown";

export function CategoryGrid({ title, subtitle, tree }: { title: string; subtitle?: string | null; tree: CategoryNode[] }) {
  return (
    <section className="container-page" aria-label={title}>
      <SectionHeading title={title} subtitle={subtitle} />
      <ul className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
        {tree.map((d) => (
          <li key={d.id}>
            <Link
              href={`/category/${d.slug}`}
              className="group flex h-full flex-col items-center gap-2 rounded-card bg-surface p-2 pb-3 text-center ring-1 ring-ink-200/60 transition-shadow hover:shadow-lift sm:p-3"
            >
              <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-xl bg-[#f3f1ec]">
                {d.image_url ? (
                  <Image src={d.image_url} alt="" fill sizes="(min-width: 1024px) 140px, 22vw" className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105" />
                ) : (
                  <CategoryIcon name={d.icon} className="size-8 text-gold-700" />
                )}
              </span>
              <span className="text-[12px] font-semibold leading-tight text-ink-800 sm:text-sm">{d.name_ar}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PromoBanners({ banners }: { banners: Banner[] }) {
  if (!banners.length) return null;
  return (
    <section className="container-page" aria-label="عروض مميزة">
      <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {banners.map((b) => {
          const t = themeClasses(b.theme);
          return (
            <li key={b.id}>
              <Link href={b.cta_href ?? "/offers"} className={cn("group relative flex min-h-[180px] overflow-hidden rounded-card p-5 sm:min-h-[200px]", t.bg)}>
                <div className={cn("pointer-events-none absolute inset-0", t.pattern)} aria-hidden />
                <div className="relative z-10 max-w-[60%]">
                  {b.eyebrow && <p className={cn("mb-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", t.chip)}>{b.eyebrow}</p>}
                  <h3 className={cn("text-xl font-bold leading-snug", t.title)}>{b.title}</h3>
                  {b.subtitle && <p className={cn("mt-1 text-sm", t.text)}>{b.subtitle}</p>}
                  {b.cta_label && (
                    <span className={cn("mt-4 inline-flex items-center gap-1 text-sm font-bold underline-offset-4 group-hover:underline", t.title)}>
                      {b.cta_label}
                      <ChevronLeft className="size-4" aria-hidden />
                    </span>
                  )}
                </div>
                {b.image_url && (
                  <Image src={b.image_url} alt="" width={180} height={180} className="absolute -bottom-3 end-0 size-[150px] object-contain transition-transform duration-300 group-hover:scale-105 sm:size-[170px]" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function FestivalBlock({ title, subtitle, promotion }: { title: string; subtitle?: string | null; promotion: Promotion | null }) {
  return (
    <section className="container-page" aria-label={title}>
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-bl from-festival-600 via-festival-700 to-[#5c0a11] p-6 text-white sm:p-10">
        <div className="pointer-events-none absolute -end-20 -top-24 size-80 rounded-full bg-gold-400/25 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 -start-10 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">{promotion?.badge ?? "موسم سنوي"}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-[42px]">{title}</h2>
            {subtitle && <p className="mt-2 text-lg text-white/85">{subtitle}</p>}
            {promotion?.description && <p className="mt-4 max-w-xl text-[15px] leading-7 text-white/80">{promotion.description}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={promotion ? `/offers/${promotion.slug}` : "/offers"} className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-bold text-festival-700 hover:bg-gold-50">
                شوف العروض الحالية
                <ChevronLeft className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
          <FestivalCountdown />
        </div>
      </div>
    </section>
  );
}

export function BridalTeaser({
  title,
  subtitle,
  packages,
}: {
  title: string;
  subtitle?: string | null;
  packages: BridalPackageWithItems[];
}) {
  if (!packages.length) return null;
  return (
    <section className="bg-gradient-to-b from-gold-50 to-canvas py-10 sm:py-14" aria-label={title}>
      <div className="container-page">
        <SectionHeading title={title} subtitle={subtitle} href="/bridal" linkLabel="كل الباقات" />
        <ul className="grid gap-4 md:grid-cols-3">
          {packages.map((p, i) => (
            <li key={p.id}>
              <BridalCard pkg={p} featured={i === 1} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function BridalCard({ pkg, featured = false }: { pkg: BridalPackageWithItems; featured?: boolean }) {
  const sum = pkg.items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return (
    <Link
      href={`/bridal/${pkg.slug}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-card bg-surface ring-1 transition-shadow hover:shadow-lift",
        featured ? "ring-2 ring-gold-500" : "ring-gold-300/60",
      )}
    >
      <div className="relative h-40 overflow-hidden bg-gradient-to-bl from-gold-100 to-gold-50">
        <div className="absolute inset-x-6 bottom-0 flex items-end justify-center gap-1">
          {pkg.items.slice(0, 4).map((it) => (
            <span key={it.product.id} className="relative size-24 shrink-0">
              <Image src={mediaUrl(it.product.images[0]?.url) ?? PLACEHOLDER_IMAGE} alt="" fill sizes="96px" className="object-contain" />
            </span>
          ))}
        </div>
        {featured && <span className="absolute start-3 top-3 rounded-full bg-ink-900 px-3 py-1 text-xs font-semibold text-gold-300">الأكثر طلبًا</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-700">
          <Gem className="size-3.5" aria-hidden />
          {pkg.items.length} منتج
        </p>
        <h3 className="mt-1 text-lg font-bold text-ink-900">{pkg.name}</h3>
        {pkg.tagline && <p className="mt-1 text-sm text-ink-500">{pkg.tagline}</p>}
        <ul className="mt-3 space-y-1 text-sm text-ink-700">
          {pkg.highlights.slice(0, 3).map((h) => (
            <li key={h} className="flex items-center gap-2">
              <BadgeCheck className="size-4 shrink-0 text-gold-600" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2 pt-5">
          <div>
            {pkg.package_price ? (
              <>
                <p className="text-xs text-ink-500">سعر الباقة الاسترشادي</p>
                <p className="num text-xl font-bold text-ink-900">{formatPrice(pkg.package_price)}</p>
                {sum > pkg.package_price && <p className="num text-xs text-ink-400 line-through">{formatPrice(sum)}</p>}
              </>
            ) : (
              <>
                <p className="text-xs text-ink-500">إجمالي الأجهزة</p>
                <p className="num text-xl font-bold text-ink-900">{formatPrice(sum)}</p>
              </>
            )}
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white group-hover:bg-ink-800">
            خصّصي الباقة
            <ChevronLeft className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function BrandRail({ title, subtitle, brands }: { title: string; subtitle?: string | null; brands: Brand[] }) {
  return (
    <section className="container-page" aria-label={title}>
      <SectionHeading title={title} subtitle={subtitle} href="/brands" linkLabel="كل الماركات" />
      <ul className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:-mx-6 md:px-6">
        {brands.map((b) => (
          <li key={b.id} className="shrink-0">
            <Link
              href={`/brand/${b.slug}`}
              className="flex h-20 w-36 flex-col items-center justify-center rounded-card bg-surface ring-1 ring-ink-200/60 transition-shadow hover:shadow-lift sm:w-40"
            >
              <span dir="ltr" className="text-[17px] font-bold tracking-wide text-ink-900">{b.name}</span>
              {b.name_ar && <span className="mt-0.5 text-xs text-ink-500">{b.name_ar}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const TRUST = [
  { icon: Store, title: "أكتر من 50 سنة خبرة", text: "اسم عائلي موثوق في تجارة الأجهزة الكهربائية والأدوات المنزلية." },
  { icon: ShieldCheck, title: "ضمان الشركة المصنّعة", text: "حسب شروط كل شركة — مدة الضمان بتتأكد معاك عند تأكيد الطلب." },
  { icon: Truck, title: "توصيل وتركيب", text: "بننسق معاك موعد التوصيل والتركيب حسب منطقتك بعد تأكيد الطلب." },
  { icon: Headset, title: "نصيحة صادقة", text: "فريق مبيعات يساعدك تختار الجهاز المناسب لبيتك وميزانيتك." },
];

export function TrustStrip({ title }: { title: string }) {
  return (
    <section className="container-page" aria-label={title}>
      <SectionHeading title={title} />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST.map((t) => (
          <li key={t.title} className="flex gap-4 rounded-card bg-surface p-5 ring-1 ring-ink-200/60">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink-900 text-gold-400">
              <t.icon className="size-6" aria-hidden strokeWidth={1.6} />
            </span>
            <div>
              <h3 className="font-bold text-ink-900">{t.title}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-500">{t.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Testimonials({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string | null;
  items: { name: string; city?: string; text: string }[];
}) {
  if (!items.length) return null;
  return (
    <section className="container-page" aria-label={title}>
      <SectionHeading title={title} subtitle={subtitle} />
      <ul className="grid gap-3 md:grid-cols-3">
        {items.map((t) => (
          <li key={t.name} className="relative rounded-card bg-surface p-6 ring-1 ring-ink-200/60">
            <Quote className="size-7 text-gold-400" aria-hidden />
            <p className="mt-3 text-[15px] leading-7 text-ink-800">{t.text}</p>
            <p className="mt-4 text-sm font-semibold text-ink-900">
              {t.name}
              {t.city && <span className="font-normal text-ink-500"> — {t.city}</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-400">* نماذج توضيحية لطريقة عرض آراء العملاء، وسيتم استبدالها بآراء حقيقية موثقة.</p>
    </section>
  );
}
