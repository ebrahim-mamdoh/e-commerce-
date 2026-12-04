import type { Metadata } from "next";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { FaqSection } from "@/components/ui/faq";
import { storeFaqs } from "@/lib/faqs";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { inlineCatalogSvg } from "@/lib/inline-svg";
import { BrandRail, BridalTeaser, CategoryGrid, FestivalBlock, PromoBanners, Testimonials, TrustStrip } from "@/components/home/blocks";
import { Newsletter } from "@/components/home/newsletter";
import { ProductRail } from "@/components/product/product-rail";
import {
  getBrands,
  getBridalPackages,
  getCategoryTree,
  getHomepage,
  getProductPool,
  getPromotions,
  getSettings,
  type PoolProduct,
} from "@/lib/data/catalog";
import type { HomepageSection } from "@/lib/types";
import { discountPercent } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    locale: "ar_EG",
    siteName: "عاشور — اسمنا ضمان",
    title: "عاشور — اسمنا ضمان | أجهزة كهربائية وأدوات منزلية",
    description: "أكتر من 50 سنة في تجارة الأجهزة الكهربائية والأدوات المنزلية. ثلاجات، غسالات، بوتاجازات، تكييفات، شاشات وباقات جهاز العروسة — والدفع عند الاستلام.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
};

/** Round-robin across subcategories so a department rail isn't one product type. */
function diversify(list: PoolProduct[]) {
  const groups = new Map<string, PoolProduct[]>();
  for (const p of list) groups.set(p.category_id, [...(groups.get(p.category_id) ?? []), p]);
  const out: PoolProduct[] = [];
  const queues = [...groups.values()].map((g) => [...g.filter((p) => p.is_featured || p.is_best_seller), ...g.filter((p) => !p.is_featured && !p.is_best_seller)]);
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift()!);
  return out;
}

/**
 * Home rails are horizontal scrollers with a "view all" link, so a few cards
 * each is enough. Capping them keeps the home page's DOM and RSC payload small
 * (the main driver of mobile Total Blocking Time / LCP render delay).
 */
const HOME_RAIL_MAX = 8;

function pickProducts(pool: PoolProduct[], config: Record<string, unknown>) {
  const limit = Math.min(Number(config.limit ?? HOME_RAIL_MAX), HOME_RAIL_MAX);
  const inStock = (p: PoolProduct) => (p.inventory?.quantity ?? 0) > 0;
  let list: PoolProduct[];
  switch (config.source) {
    case "best_sellers":
      list = pool.filter((p) => p.is_best_seller);
      break;
    case "on_sale":
      list = pool.filter((p) => discountPercent(p.price, p.compare_at_price) > 0).sort((a, b) => discountPercent(b.price, b.compare_at_price) - discountPercent(a.price, a.compare_at_price));
      break;
    case "new":
      list = pool.filter((p) => p.is_new).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
      break;
    case "featured":
      list = pool.filter((p) => p.is_featured);
      break;
    case "department": {
      list = diversify(pool.filter((p) => p.category?.slug === config.department || p.category?.parent_id === config.departmentId));
      break;
    }
    case "category":
      list = pool.filter((p) => p.category?.slug === config.category);
      break;
    default:
      list = pool;
  }
  return [...list.filter(inStock), ...list.filter((p) => !inStock(p))].slice(0, limit);
}

export default async function HomePage() {
  const [{ sections, banners }, tree, pool, brands, promotions, packages, settings] = await Promise.all([
    getHomepage(),
    getCategoryTree(),
    getProductPool(),
    getBrands(),
    getPromotions(),
    getBridalPackages(),
    getSettings(),
  ]);

  const hero = banners.filter((b) => b.placement === "hero");
  const promo = banners.filter((b) => b.placement === "promo");
  const firstSvg = await inlineCatalogSvg(hero[0]?.image_url, "hero");

  const render = (s: HomepageSection) => {
    const config = s.config ?? {};
    switch (s.section_type) {
      case "category_grid":
        return <CategoryGrid title={s.title} subtitle={s.subtitle} tree={tree} />;
      case "product_rail": {
        const dept = tree.find((d) => d.slug === config.department);
        const products = pickProducts(pool, { ...config, departmentId: dept?.id });
        return <ProductRail title={s.title} subtitle={s.subtitle} href={(config.href as string) ?? undefined} products={products} />;
      }
      case "festival": {
        const promotion = promotions.find((p) => p.slug === config.promotion) ?? null;
        return <FestivalBlock title={s.title} subtitle={s.subtitle} promotion={promotion} />;
      }
      case "bridal":
        return <BridalTeaser title={s.title} subtitle={s.subtitle} packages={packages.slice(0, Number(config.limit ?? 3))} />;
      case "promo_banners":
        return <PromoBanners banners={promo} />;
      case "brand_rail":
        return <BrandRail title={s.title} subtitle={s.subtitle} brands={brands.filter((b) => b.is_featured).concat(brands.filter((b) => !b.is_featured)).slice(0, 18)} />;
      case "trust":
        return <TrustStrip title={s.title} />;
      case "testimonials":
        return <Testimonials title={s.title} subtitle={s.subtitle} items={(config.items as { name: string; city?: string; text: string }[]) ?? []} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-10 pb-4 sm:space-y-14">
      <div className="container-page pt-3 sm:pt-5">
        <h1 className="sr-only">عاشور — اسمنا ضمان: أجهزة كهربائية وأدوات منزلية</h1>
        <HeroCarousel banners={hero} firstSvg={firstSvg} />
      </div>
      {sections.map((s, i) => (
        <div key={s.id} className={i > 0 ? "cv-auto" : undefined}>
          {render(s)}
        </div>
      ))}
      <section className="container-page cv-auto" aria-labelledby="about-heading">
        <div className="rounded-card bg-surface p-5 ring-1 ring-ink-200/60 sm:p-7">
          <h2 id="about-heading" className="text-xl font-bold text-ink-900 sm:text-[26px]">عن عاشور</h2>
          <p className="mt-3 text-[15px] leading-8 text-ink-700">
            عاشور (مؤسسة عاشور) متجر مصري متخصص في الأجهزة الكهربائية والأدوات المنزلية وتجهيز بيوت العرايس، بخبرة أكتر من 50 سنة وشعار «اسمنا ضمان».
            هتلاقي عندنا {pool.length} منتج في {tree.length} أقسام رئيسية من {brands.length} ماركة، وباقات جاهزة لجهاز العروسة، مع الدفع عند الاستلام وتأكيد السعر والتوفر قبل التوصيل.
          </p>
        </div>
      </section>
      <FaqSection className="container-page cv-auto" subtitle="إجابات سريعة عن الطلب والدفع والضمان" faqs={storeFaqs(settings, tree.map((d) => d.name_ar), packages.length)} />
      <Newsletter />
    </div>
  );
}
