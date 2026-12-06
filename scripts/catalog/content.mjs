// Marketing & editorial seed content. All customer-facing copy avoids promising
// specific gifts, delivery times or warranty terms that Ashour has not confirmed.

export const bridalPackages = [
  {
    slug: "bride-essential", name: "جهاز العروسة الأساسي", tier: "essential", sort_order: 1,
    tagline: "كل الأساسيات بميزانية ذكية",
    description: "باقة متكاملة بالأجهزة اللي أي بيت جديد محتاجها من أول يوم، باختيارات موثوقة وأسعار مدروسة. تقدري تشيلي أي جهاز اختياري وتشوفي الإجمالي يتغير فورًا.",
    highlights: ["9 أجهزة أساسية", "ماركات مصرية موثوقة", "مناسبة للشقق الصغيرة والمتوسطة"],
    package_price: 62900, image_url: "/catalog/banner-bridal.svg",
    items: [
      ["kiriazi-e500n-1", false], ["fresh-fwt1000na", false], ["fresh-forno-55", false], ["fresh-40mf435g", false],
      ["fresh-gwh-10n", false], ["tornado-tsf-18w", true], ["black-decker-x2050-b5", true], ["moulinex-lm2421eg", true], ["tornado-tke-1717", true],
    ],
  },
  {
    slug: "bride-complete", name: "جهاز العروسة الكامل", tier: "complete", sort_order: 2,
    tagline: "البيت كله جاهز من مكان واحد",
    description: "الباقة الأكثر طلبًا: ثلاجة وديب فريزر وغسالة أوتوماتيك وبوتاجاز وشاشة وتكييف، ومعاهم أجهزة المطبخ الصغيرة. كل جهاز ممكن تبدليه بموديل تاني يناسب ذوقك.",
    highlights: ["13 جهاز", "تكييف 1.5 حصان", "شاشة 55 بوصة 4K", "توفير على إجمالي الباقة"],
    package_price: 152900, image_url: "/catalog/banner-bridal.svg",
    items: [
      ["toshiba-gr-ef40p-r-s", false], ["fresh-fnu-l250bc", false], ["toshiba-tw-bl90a2e", false], ["universal-majesty-90", false],
      ["samsung-ua55du7000", false], ["midea-m1seft-12crn8f-q8", true], ["ariston-pro1-r-50", false], ["samsung-ms23k3513ak", true],
      ["tornado-tvc-1600r", true], ["philips-dst7030-26", true], ["moulinex-dj4791eg", true], ["kenwood-zjg112cl", true], ["black-decker-ts2080-b5", true],
    ],
  },
  {
    slug: "bride-premium", name: "جهاز العروسة بريميوم", tier: "premium", sort_order: 3,
    tagline: "اختيارات راقية لبيت أحلامك",
    description: "سايد باي سايد، غسالة أطباق، بوتاجاز 90 سم، شاشة OLED وتكييف إنفرتر — باقة بريميوم من ماركات عالمية لبيت عصري بكل التفاصيل.",
    highlights: ["12 جهاز من ماركات عالمية", "شاشة OLED 55 بوصة", "تكييف إنفرتر بارد/ساخن"],
    package_price: 319900, image_url: "/catalog/banner-bridal.svg",
    items: [
      ["lg-gc-l257slrl", false], ["bosch-wga144x0eg", false], ["bosch-sms2itw08e", false], ["la-germania-9h10gla1x4aww", false],
      ["lg-oled55b46la", false], ["sharp-ay-xp18bhe", false], ["bosch-dwb66bc50", true], ["lg-mh6535gis", true],
      ["philips-hd9270-91", true], ["kenwood-khc29-a0si", true], ["delonghi-ec685-m", true], ["bosch-bgs05a220", true],
    ],
  },
  {
    slug: "kitchen-package", name: "باقة المطبخ المتكامل", tier: "kitchen", sort_order: 4,
    tagline: "مطبخ مجهز من البوتاجاز للمعلقة",
    description: "بوتاجاز وشفاط وميكروويف وقلاية هوائية ومحضر طعام وطقم حلل — كل اللي المطبخ محتاجه في باقة واحدة.",
    highlights: ["9 قطع", "أجهزة كبيرة وصغيرة", "أدوات منزلية من مختارات عاشور"],
    package_price: 59900, image_url: "/catalog/cooker-inox.svg",
    items: [
      ["zanussi-zcg923a6xb", false], ["bosch-dwb66bc50", false], ["samsung-ms23k3513ak", false], ["philips-hd9270-91", false],
      ["kenwood-fdp65-400wh", true], ["braun-mq5235", true], ["kenwood-zjg112cl", true], ["tefal-l1599102", true], ["ashour-ash-sil-06", true],
    ],
  },
  {
    slug: "large-appliances-package", name: "باقة الأجهزة الكبيرة", tier: "large", sort_order: 5,
    tagline: "الخمسة الكبار في فاتورة واحدة",
    description: "ثلاجة وديب فريزر وغسالة وبوتاجاز وشاشة — الأجهزة الكبيرة اللي بتاخد أكبر جزء من الميزانية، بسعر باقة.",
    highlights: ["5 أجهزة كبيرة", "سامسونج وتوشيبا وزانوسي"],
    package_price: 123900, image_url: "/catalog/fridge-inox.svg",
    items: [
      ["samsung-rt38cg6421s9", false], ["toshiba-gr-ru312we-dmn", false], ["samsung-ww90t4040ce", false], ["zanussi-zcg923a6xb", false], ["samsung-ua55du7000", false],
    ],
  },
  {
    slug: "small-appliances-package", name: "باقة الأجهزة الصغيرة والضيافة", tier: "custom", sort_order: 6,
    tagline: "تفاصيل البيت اللي بتفرق",
    description: "خلاط وهاند بلندر وغلاية وصانعة سندوتش ومكواة وسشوار وقلاية هوائية، ومعاهم صواني التقديم وفناجين القهوة بلمسات ذهبية.",
    highlights: ["9 قطع", "مختارات ضيافة بلمسات ذهبية"],
    package_price: 20900, image_url: "/catalog/tray-wood.svg",
    items: [
      ["moulinex-lm2421eg", false], ["braun-mq5235", false], ["kenwood-zjg112cl", false], ["black-decker-ts2080-b5", true],
      ["philips-dst7030-26", false], ["philips-bhd350-13", true], ["tefal-ey801d27", false], ["ashour-ash-try-03", true], ["ashour-ash-cup-12", true],
    ],
  },
];

export const banners = [
  { placement: "hero", sort_order: 1, theme: "dark", eyebrow: "مؤسسة عاشور — اسمنا ضمان", title: "أكتر من 50 سنة بنجهّز بيوت مصر", subtitle: "أجهزة كهربائية وأدوات منزلية من أكبر الماركات، وخدمة تعرفها من زمان.", cta_label: "تسوق الأجهزة الكبيرة", cta_href: "/category/large-appliances", image_url: "/hero/ashour-team.jpg" },
  { placement: "hero", sort_order: 2, theme: "red", eyebrow: "يبدأ أول يناير", title: "مهرجان عاشور السنوي للخصومات", subtitle: "خصومات وهدايا على الأجهزة الكهربائية والأدوات المنزلية — جهّز قائمتك من دلوقتي وتابع التفاصيل أول بأول.", cta_label: "شوف العروض", cta_href: "/offers", image_url: "/catalog/banner-festival.svg" },
  { placement: "hero", sort_order: 3, theme: "gold", eyebrow: "جهاز العروسة", title: "جهاز العروسة كامل من مكان واحد", subtitle: "باقات جاهزة تقدري تعدّليها على ذوقك وميزانيتك، من الثلاجة لصواني التقديم.", cta_label: "اكتشفي الباقات", cta_href: "/bridal", image_url: "/catalog/banner-bridal.svg" },
  { placement: "hero", sort_order: 4, theme: "navy", eyebrow: "التكييف", title: "تكييفات لكل مساحة", subtitle: "سبليت عادي وإنفرتر، بارد فقط وبارد/ساخن — من كاريير وشارب وميديا ويونيون إير وغيرهم.", cta_label: "تسوق التكييفات", cta_href: "/category/split-ac", image_url: "https://emfndynrwsmhdjaacxsk.supabase.co/storage/v1/object/public/media/banners/1796557112373-k5s83x.webp" },
  { placement: "promo", sort_order: 1, theme: "gold", eyebrow: "مطبخك أسهل", title: "أجهزة المطبخ الصغيرة", subtitle: "قلايات هوائية وخلاطات وماكينات قهوة", cta_label: "تسوق الآن", cta_href: "/category/small-appliances", image_url: "/catalog/airfryer-black.svg" },
  { placement: "promo", sort_order: 2, theme: "navy", eyebrow: "سهرة في البيت", title: "شاشات سمارت 4K", subtitle: "من 40 لـ 65 بوصة — LED وQLED وOLED", cta_label: "اختار شاشتك", cta_href: "/category/smart-tvs", image_url: "/catalog/tv-black.svg" },
  { placement: "promo", sort_order: 3, theme: "red", eyebrow: "الشتا جه", title: "دفايات وسخانات", subtitle: "دفايات زيت وسخانات غاز وكهرباء", cta_label: "تسوق التدفئة", cta_href: "/offers/winter-warmth", image_url: "/catalog/heater-oil-white.svg" },
];

export const promotions = [
  { slug: "ashour-annual-festival", title: "مهرجان عاشور السنوي", subtitle: "مهرجان الخصومات يبدأ أول يناير", badge: "قريبًا", theme: "red", sort_order: 1,
    description: "كل سنة في أول يناير بنستقبلكم في مهرجان عاشور السنوي بخصومات على الأجهزة الكهربائية والأدوات المنزلية والمفروشات. تفاصيل الخصومات والهدايا بتتعلن على صفحتنا الرسمية — والمنتجات المختارة هنا عليها أسعار مميزة من دلوقتي.",
    starts_at: "2026-12-01T00:00:00+02:00", ends_at: "2027-01-31T23:59:59+02:00",
    products: "on_sale_large" },
  { slug: "winter-warmth", title: "عروض الشتا", subtitle: "دفايات وسخانات بأسعار مميزة", badge: "عرض الموسم", theme: "navy", sort_order: 2,
    description: "استعد للشتا بدفايات الزيت والسيراميك وسخانات الغاز والكهرباء من أريستون وأوليمبيك وفريش وديلونجي.",
    starts_at: "2026-11-15T00:00:00+02:00", ends_at: "2027-02-28T23:59:59+02:00",
    products: ["heaters", "water-heaters"] },
  { slug: "kitchen-week", title: "أسبوع المطبخ", subtitle: "خصومات على أجهزة المطبخ الصغيرة", badge: "لفترة محدودة", theme: "gold", sort_order: 3,
    description: "قلايات هوائية وخلاطات ومحضرات طعام وماكينات قهوة بخصومات على أسعار مختارة.",
    starts_at: "2026-12-01T00:00:00+02:00", ends_at: "2026-12-31T23:59:59+02:00",
    products: ["air-fryers", "blenders", "food-processors", "coffee-machines", "hand-blenders"] },
];

export const coupons = [
  { code: "ASHOUR5", description: "خصم 5% (بحد أقصى 2,000 ج.م) — كود تجريبي للعرض", discount_type: "percent", discount_value: 5, min_order_total: 3000, max_discount: 2000 },
  { code: "WELCOME500", description: "خصم 500 ج.م على الطلبات فوق 10,000 ج.م — كود تجريبي", discount_type: "fixed", discount_value: 500, min_order_total: 10000, max_discount: null },
  { code: "ARROSA7", description: "خصم 7% على باقات جهاز العروسة فوق 50,000 ج.م — كود تجريبي", discount_type: "percent", discount_value: 7, min_order_total: 50000, max_discount: 10000 },
];

export const homepageSections = [
  { key: "departments", title: "تسوق حسب القسم", subtitle: "كل أقسام عاشور في مكان واحد", section_type: "category_grid", config: {}, sort_order: 1 },
  { key: "best-sellers", title: "الأكثر مبيعًا", subtitle: "اختيارات عملاء عاشور", section_type: "product_rail", config: { source: "best_sellers", limit: 12 }, sort_order: 2 },
  { key: "festival", title: "مهرجان عاشور السنوي", subtitle: "يبدأ أول يناير", section_type: "festival", config: { promotion: "ashour-annual-festival" }, sort_order: 3 },
  { key: "offers", title: "عروض حصرية", subtitle: "أسعار مخفضة لفترة محدودة", section_type: "product_rail", config: { source: "on_sale", limit: 12, href: "/offers" }, sort_order: 4 },
  { key: "bridal", title: "جهاز العروسة", subtitle: "باقات جاهزة قابلة للتعديل", section_type: "bridal", config: { limit: 3 }, sort_order: 5 },
  { key: "promos", title: "اكتشف أكتر", subtitle: null, section_type: "promo_banners", config: {}, sort_order: 6 },
  { key: "kitchen", title: "عالم المطبخ", subtitle: "أجهزة صغيرة بتفرق في يومك", section_type: "product_rail", config: { source: "department", department: "small-appliances", limit: 12, href: "/category/small-appliances" }, sort_order: 7 },
  { key: "brands", title: "ماركات بنحبها", subtitle: "أشهر الماركات العالمية والمصرية", section_type: "brand_rail", config: {}, sort_order: 8 },
  { key: "tv", title: "شاشات وصوتيات", subtitle: null, section_type: "product_rail", config: { source: "department", department: "tv-audio", limit: 12, href: "/category/tv-audio" }, sort_order: 9 },
  { key: "new-arrivals", title: "وصل حديثًا", subtitle: "أحدث المنتجات في عاشور", section_type: "product_rail", config: { source: "new", limit: 12 }, sort_order: 10 },
  { key: "trust", title: "ليه عاشور؟", subtitle: null, section_type: "trust", config: {}, sort_order: 11 },
  { key: "testimonials", title: "عملاؤنا بيقولوا", subtitle: "نماذج توضيحية لآراء العملاء", section_type: "testimonials", config: {
    items: [
      { name: "أم مالك", city: "عميلة", text: "جهزت شقة بنتي كلها من عند عاشور، والتعامل محترم من أول زيارة لحد التركيب." },
      { name: "محمد عبد الرحمن", city: "عميل", text: "الأسعار واضحة وفريق المبيعات فهّمني الفرق بين الموديلات من غير ضغط." },
      { name: "منة الله", city: "عميلة", text: "باقة جهاز العروسة وفرت عليا لف كتير، وعدلت فيها على ميزانيتي." },
    ],
  }, sort_order: 12 },
];

const md = (s) => s.trim();
export const contentPages = [
  { slug: "about", title: "عن عاشور", body: md(`
## اسمنا ضمان
عاشور بيت تجاري عائلي متخصص في تجارة الأجهزة الكهربائية والأدوات المنزلية، بخبرة أكتر من 50 سنة في خدمة عملائنا. على مدار السنين جهزنا بيوت آلاف الأسر، ومن جيل لجيل فضل اسم عاشور مرتبط بالثقة والضمان.

## إحنا مين
- **50 سنة جودة**: بنختار المنتجات من ماركات موثوقة ونتابع معاك بعد البيع.
- **50 سنة ثقة**: أسعار واضحة ونصيحة صادقة تساعدك تختار الجهاز المناسب لبيتك.
- **50 سنة ثقة**: فريق يتابع معاك أي استفسار، والأجهزة بضمان الشركة المصنّعة حسب شروطها.

## مهرجان عاشور السنوي
كل سنة في أول يناير بننظم مهرجان عاشور السنوي للخصومات — موسم ينتظره عملاؤنا بخصومات وهدايا على الأجهزة الكهربائية والأدوات المنزلية.

## جهاز العروسة
من أهم الحاجات اللي بنحب نكون جزء منها: تجهيز بيت العروسة. عشان كده عملنا باقات جاهزة تقدري تعدليها على ذوقك وميزانيتك.
`) },
  { slug: "delivery", title: "التوصيل والتركيب", body: md(`
## التوصيل
- بعد تأكيد الطلب هيتواصل معاك فريق عاشور لتحديد موعد التوصيل المناسب.
- رسوم التوصيل وتغطية المناطق بتتأكد مع فريق المبيعات حسب العنوان وحجم الطلب.

## التركيب
- الأجهزة اللي محتاجة تركيب (زي التكييفات والسخانات والبوتاجازات البلت إن) بيتم تنسيق تركيبها حسب سياسة الشركة المصنّعة ومركز خدمتها.
- من فضلك راجع الجهاز وقت الاستلام وتأكد من سلامة الكرتونة والملحقات.
`) },
  { slug: "warranty", title: "الضمان", body: md(`
## ضمان الشركة المصنّعة
الأجهزة الكهربائية الجديدة عليها عادةً ضمان من الشركة المصنّعة أو وكيلها في مصر وفق شروط كل شركة. مدة الضمان الظاهرة في صفحة المنتج استرشادية، وبتتأكد مع فريق المبيعات وعلى كارت الضمان.

## إزاي تستفيد من الضمان
1. احتفظ بالفاتورة وكارت الضمان.
2. تواصل مع خدمة عملاء الشركة المصنّعة أو مع فريق عاشور وإحنا نساعدك.
`) },
  { slug: "returns", title: "الاستبدال والاسترجاع", body: md(`
## سياسة الاستبدال والاسترجاع
- يمكن طلب الاستبدال أو الاسترجاع للمنتجات غير المستخدمة وبحالتها الأصلية خلال 14 يومًا من الاستلام، وفقًا لقانون حماية المستهلك المصري.
- عيوب الصناعة يتم التعامل معها من خلال ضمان الشركة المصنّعة حسب شروطها.
- للتواصل بخصوص الاسترجاع استخدم بيانات التواصل في صفحة "تواصل معنا".
`) },
  { slug: "privacy", title: "سياسة الخصوصية", body: md(`
## خصوصيتك تهمنا
- بنستخدم بياناتك (الاسم، رقم الموبايل، العنوان) فقط لتنفيذ طلبك والتواصل معاك بخصوصه.
- مش بنبيع بياناتك أو نشاركها مع أي طرف تالت إلا لتوصيل الطلب أو تنفيذ الضمان.
- تقدر تطلب تعديل أو حذف بياناتك في أي وقت من خلال التواصل معانا.
`) },
  { slug: "terms", title: "الشروط والأحكام", body: md(`
## الشروط والأحكام
- الأسعار والمواصفات المعروضة على الموقع استرشادية وقد تتغير حسب التوفر وأسعار الموردين، ويتم تأكيد السعر النهائي عند تأكيد الطلب.
- الصور توضيحية وقد يختلف شكل المنتج الفعلي.
- الطلب لا يعتبر نهائيًا إلا بعد تأكيده من فريق عاشور.
- العروض والخصومات سارية لفترات محددة ووفق الشروط المعلنة لكل عرض.
`) },
];
