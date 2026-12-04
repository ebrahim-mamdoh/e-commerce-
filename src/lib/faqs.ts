import type { Faq } from "@/lib/seo";
import type { StoreSettings } from "@/lib/types";

const PAY_LABEL = { cod: "الدفع كاش عند الاستلام", card_on_delivery: "الدفع بالكارت عند الاستلام", online_card: "الدفع أونلاين بالكارت", instapay: "إنستاباي" } as const;

function paymentAnswer(settings: StoreSettings) {
  const methods = (Object.keys(PAY_LABEL) as (keyof typeof PAY_LABEL)[]).filter((k) => settings.payment_methods?.[k]);
  const list = methods.length ? methods.map((m) => PAY_LABEL[m]).join("، ") : "الدفع عند الاستلام";
  const online = settings.payment_methods?.online_card ? "" : " الدفع الإلكتروني غير متاح حاليًا على الموقع.";
  return `طرق الدفع المتاحة: ${list}.${online}`;
}

const DELIVERY_DEFAULT = "يتم تأكيد موعد التوصيل والتركيب ورسومهم هاتفيًا بعد تأكيد الطلب.";

/** Store-level FAQs, written answer-first and derived from the live settings (nothing invented). */
export function storeFaqs(settings: StoreSettings, departments: string[], bridalCount: number): Faq[] {
  return [
    {
      q: "إيه هو عاشور؟",
      a: "عاشور (مؤسسة عاشور) متجر مصري متخصص في الأجهزة الكهربائية والأدوات المنزلية وتجهيز بيوت العرايس، بخبرة أكتر من 50 سنة، وشعاره «اسمنا ضمان».",
    },
    {
      q: "إيه الأقسام اللي بيبيعها عاشور؟",
      a: departments.length ? `أقسام المتجر: ${departments.join("، ")}.` : "أجهزة كبيرة، أجهزة مطبخ، تكييفات، شاشات، أجهزة عناية وأدوات منزلية.",
    },
    { q: "إزاي أدفع تمن الطلب؟", a: paymentAnswer(settings) },
    {
      q: "هل الأسعار المعروضة على الموقع نهائية؟",
      a: "الأسعار المعروضة استرشادية، ويتم تأكيد السعر النهائي والتوفر مع العميل عند تأكيد الطلب قبل التوصيل.",
    },
    {
      q: "هل الأجهزة عليها ضمان؟",
      a: "الأجهزة عليها ضمان الشركة المصنّعة حسب شروطها، ومدة الضمان لكل منتج بتتأكد مع العميل عند تأكيد الطلب.",
    },
    { q: "التوصيل والتركيب بيتم إزاي؟", a: settings.delivery_note ?? DELIVERY_DEFAULT },
    {
      q: "إيه هي باقات جهاز العروسة؟",
      a: `باقات جاهزة بتجمع الأجهزة الأساسية لبيت جديد في مكان واحد${bridalCount ? ` (${bridalCount} باقات)` : ""}، وتقدر تضيف الباقة كاملة للسلة أو تعدّل فيها وتشيل القطع الاختيارية حسب ميزانيتك.`,
    },
  ];
}

export function productFaqs(settings: StoreSettings, p: { name_ar: string; warranty_text: string | null }): Faq[] {
  return [
    { q: `هل سعر ${p.name_ar} نهائي؟`, a: "السعر المعروض استرشادي، ويتم تأكيد السعر النهائي والتوفر عند تأكيد الطلب." },
    { q: "إيه طرق الدفع المتاحة؟", a: paymentAnswer(settings) },
    { q: "هل المنتج عليه ضمان؟", a: p.warranty_text ?? "ضمان الشركة المصنّعة حسب شروطها، والمدة بتتأكد عند تأكيد الطلب." },
    { q: "التوصيل بيتم إزاي؟", a: settings.delivery_note ?? DELIVERY_DEFAULT },
  ];
}
