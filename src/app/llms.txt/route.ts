import { getBrands, getBridalPackages, getCategoryTree, getContentPages, getProductPool, getPromotions, getSettings } from "@/lib/data/catalog";
import { SITE_URL } from "@/lib/supabase/env";

export const revalidate = 3600;

/** llms.txt — a concise, link-rich brief for AI answer engines (https://llmstxt.org). */
export async function GET() {
  const [tree, brands, pool, packages, promotions, pages, settings] = await Promise.all([
    getCategoryTree(),
    getBrands(),
    getProductPool(),
    getBridalPackages(),
    getPromotions(),
    getContentPages(),
    getSettings(),
  ]);
  const u = (p: string) => `${SITE_URL}${p}`;
  const contact = [settings.email && `- البريد: ${settings.email}`, settings.phone && `- التليفون: ${settings.phone}`, settings.whatsapp && `- واتساب: ${settings.whatsapp}`, settings.address && `- العنوان: ${settings.address}`, settings.working_hours && `- مواعيد العمل: ${settings.working_hours}`, ...Object.entries(settings.social ?? {}).filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`)]
    .filter(Boolean)
    .join("\n");

  const body = `# عاشور — اسمنا ضمان (Ashour)

> عاشور (مؤسسة عاشور) متجر مصري متخصص في الأجهزة الكهربائية والأدوات المنزلية وتجهيز بيوت العرايس، بخبرة أكثر من 50 سنة. الموقع باللغة العربية ويخدم عملاء في مصر، والأسعار بالجنيه المصري.

## حقائق أساسية
- الاسم: عاشور / مؤسسة عاشور (Ashour). الشعار: «اسمنا ضمان».
- النشاط: بيع الأجهزة الكهربائية والأدوات المنزلية، وباقات «جهاز العروسة».
- الكتالوج الحالي: ${pool.length} منتج في ${tree.length} أقسام رئيسية من ${brands.length} ماركة.
- الدفع: عند الاستلام (كاش أو كارت). الدفع الإلكتروني غير متاح حاليًا.
- الأسعار المعروضة استرشادية، ويتم تأكيد السعر النهائي والتوفر عند تأكيد الطلب.
- الضمان: ضمان الشركة المصنّعة حسب شروطها، والمدة تتأكد عند تأكيد الطلب.
- ظهور ماركة في المتجر لا يعني أن عاشور وكيل معتمد لها.

## الأقسام
${tree.map((d) => `- [${d.name_ar}](${u(`/category/${d.slug}`)})${d.children.length ? `: ${d.children.map((c) => `[${c.name_ar}](${u(`/category/${c.slug}`)})`).join("، ")}` : ""}`).join("\n")}

## جهاز العروسة
- [كل الباقات](${u("/bridal")})
${packages.map((p) => `- [${p.name}](${u(`/bridal/${p.slug}`)})${p.tagline ? ` — ${p.tagline}` : ""}`).join("\n")}

## العروض
- [كل العروض](${u("/offers")})
${promotions.map((p) => `- [${p.title}](${u(`/offers/${p.slug}`)})${p.subtitle ? ` — ${p.subtitle}` : ""}`).join("\n")}

## الماركات
- [كل الماركات](${u("/brands")}): ${brands.map((b) => b.name).join("، ")}

## صفحات المعلومات
${pages.map((p) => `- [${p.title}](${u(`/pages/${p.slug}`)})`).join("\n")}
- [تواصل معنا](${u("/contact")})

## التواصل
${contact || "- راجع صفحة التواصل"}

## للمطورين ومحركات البحث
- خريطة الموقع: ${u("/sitemap.xml")}
- البحث: ${u("/search?q=")}{كلمة البحث}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
