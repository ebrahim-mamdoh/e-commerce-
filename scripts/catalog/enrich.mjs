import { existsSync } from "node:fs";
import { departments, brands } from "./taxonomy.mjs";
import { products as rawProducts, attributeLabels } from "./products.mjs";

export const slugify = (s) =>
  s.toLowerCase().replace(/\+/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const subToDept = {};
const subInfo = {};
for (const d of departments) {
  for (const [slug, name_ar] of d.children) {
    subToDept[slug] = d.slug;
    subInfo[slug] = { name_ar, dept: d };
  }
}
const brandBySlug = Object.fromEntries(brands.map((b) => [b[0], { slug: b[0], name: b[1], name_ar: b[2] }]));

// Departments whose products carry the 220V electrical spec row
const nonElectric = new Set(["serving-sets", "cookware", "kitchen-tools"]);
const gasOnly = (p) => p.sub === "gas-cookers" || (p.sub === "hobs" && p.attrs.hob_type === "غاز") || (p.sub === "water-heaters" && p.attrs.fuel?.includes("غاز"));

function warrantyMonths(sub) {
  const dept = subToDept[sub];
  if (["serving-sets", "kitchen-tools"].includes(sub)) return null;
  if (sub === "cookware") return 12;
  if (["large-appliances", "cooling-heating", "tv-audio"].includes(dept) || ["gas-cookers", "built-in-ovens", "hobs", "cooker-hoods"].includes(sub)) return 24;
  return 12;
}

// ---- Feature bullets (only claims derivable from the row's own attributes) --
function features(p) {
  const a = p.attrs;
  const f = [];
  const push = (cond, text) => cond && f.push(text);
  push(a.capacity_ft, `سعة ${a.capacity_ft} قدم${a.capacity_l ? ` (${a.capacity_l} لتر)` : ""} تناسب احتياجات الأسرة`);
  push(!a.capacity_ft && a.capacity_l && !["air-fryers", "blenders", "kettles", "food-processors", "stand-mixers", "electric-cookers", "juicers", "coffee-machines"].includes(p.sub), `سعة ${a.capacity_l} لتر`);
  push(a.cooling === "نوفروست", "نظام نوفروست: تبريد متساوٍ بدون تكوّن ثلج");
  push(a.inverter === "نعم", "تقنية إنفرتر لتوفير استهلاك الكهرباء وتشغيل أهدأ");
  push(a.drawers, `${a.drawers} أدراج لتنظيم التخزين`);
  push(a.capacity_kg, `سعة غسيل ${a.capacity_kg} كجم${a.dry_kg ? ` وتجفيف ${a.dry_kg} كجم` : ""}`);
  push(!a.capacity_kg && a.dry_kg, `سعة تجفيف ${a.dry_kg} كجم`);
  push(a.spin_rpm, `سرعة عصر حتى ${a.spin_rpm} لفة في الدقيقة`);
  push(a.programs, `${a.programs} برنامج تشغيل`);
  push(a.place_settings, `تستوعب ${a.place_settings} طقم أطباق`);
  push(a.burners && p.sub !== "hobs", `${a.burners} شعلات بعرض ${a.width_cm} سم`);
  push(p.sub === "hobs", `مسطح ${a.hob_type} — ${a.burners} مناطق طهي`);
  push(a.oven_type && p.sub !== "gas-cookers", `فرن ${a.oven_type}${a.capacity_l ? ` بسعة ${a.capacity_l} لتر` : ""}`);
  push(p.sub === "gas-cookers", `فرن ${a.oven_type} بباب زجاج مزدوج`);
  push(a.hp, `قدرة ${a.hp} حصان — ${a.mode}`);
  push(a.screen_in, `شاشة ${a.screen_in} بوصة بدقة ${a.resolution}`);
  push(a.panel && a.panel !== "LED", `تقنية عرض ${a.panel} لألوان أدق وتباين أعلى`);
  push(p.sub === "smart-tvs", "نظام سمارت لتطبيقات البث والإنترنت");
  push(a.channels, `صوت ${a.channels} قناة${a.output_w ? ` بقدرة ${a.output_w} وات` : ""}`);
  push(!a.channels && a.output_w, `قدرة صوت ${a.output_w} وات`);
  push(a.power_w && !a.hp, `قدرة ${a.power_w} وات`);
  push(p.sub === "air-fryers", `قلي صحي بدون زيت تقريبًا — سعة ${a.capacity_l} لتر`);
  push(["blenders", "kettles", "juicers", "food-processors", "stand-mixers", "electric-cookers", "coffee-machines"].includes(p.sub) && a.capacity_l, `سعة ${a.capacity_l} لتر`);
  push(a.speeds, `${a.speeds} سرعات`);
  push(a.fins, `${a.fins} ريشة لتوزيع حرارة متجانس`);
  push(a.fan_type, `مروحة ${a.fan_type}`);
  push(a.fuel, `تعمل بـ${a.fuel}`);
  push(a.taps, `${a.taps} حنفيات مياه`);
  push(a.bag, `مكنسة ${a.bag}`);
  push(a.suction_w, `قوة شفط ${a.suction_w}`);
  push(a.stitches, `${a.stitches} غرزة مدمجة`);
  push(a.pieces && ["serving-sets", "cookware", "kitchen-tools"].includes(p.sub), `${a.pieces} قطع — ${a.material}`);
  push(a.material && !["serving-sets", "cookware", "kitchen-tools"].includes(p.sub) && p.sub !== "hobs", `خامة ${a.material}`);
  push(a.color && f.length < 5, `اللون: ${a.color}`);
  push(warrantyMonths(p.sub), `ضمان ${warrantyMonths(p.sub) === 24 ? "سنتين" : "سنة"} (استرشادي)`);
  return [...new Set(f)].slice(0, 6);
}

// ---- Descriptions ------------------------------------------------------------
const intros = {
  "large-appliances": "جهاز أساسي في كل بيت، واختياره الصح بيفرق في راحة الأسرة لسنين.",
  cooking: "مطبخك يستاهل أجهزة طهي تعتمد عليها كل يوم وتكمّل شكله.",
  "small-appliances": "أجهزة المطبخ الصغيرة بتوفر وقتك ومجهودك وتخلي التحضير أسهل.",
  "cooling-heating": "راحة البيت في الصيف والشتاء تبدأ من اختيار الجهاز المناسب للمساحة.",
  "tv-audio": "تجربة مشاهدة واستماع تخلي السهرة في البيت أحلى.",
  "home-care": "بيت نظيف ومرتب بأقل مجهود.",
  "personal-care": "عناية يومية بنتائج احترافية في البيت.",
  houseware: "تفاصيل صغيرة بتفرق في شكل البيت وضيافته — من مختارات عاشور.",
};

function describe(p, brand) {
  const dept = subInfo[p.sub].dept;
  const f = features(p);
  const brandText = brand ? `من ${brand.name_ar} (${brand.name})` : "من مختارات عاشور";
  const short = f.length ? f.slice(0, 3).join(" • ") : `${p.name_ar} ${brandText}`;
  const body = [
    `${intros[dept.slug]} ${p.name_ar}${brand ? ` (${brand.name})` : " — من مختارات عاشور"}${f.length ? ` بيجمع بين ${f.slice(0, 2).join(" و")}.` : "."}`,
    f.length > 2 ? `من أهم مميزاته: ${f.slice(2).join("، ")}.` : "",
    "اسأل فريق عاشور عن أحدث سعر، والتوفر، ومواعيد التوصيل والتركيب في منطقتك.",
  ].filter(Boolean).join("\n\n");
  return { short, body, features: f };
}

// ---- Specification rows ---------------------------------------------------------
function specs(p, brand, warranty) {
  const rows = [];
  let order = 0;
  const add = (group, label, value, isKey = false) => value && rows.push({ group_name: group, label, value: String(value), is_key: isKey, sort_order: order++ });
  add("معلومات أساسية", "الماركة", brand ? `${brand.name_ar} — ${brand.name}` : "مختارات عاشور", true);
  add("معلومات أساسية", "الموديل", p.model);
  add("معلومات أساسية", "القسم", subInfo[p.sub].name_ar);
  if (p.attrs.color) add("معلومات أساسية", "اللون", p.attrs.color);
  for (const [k, v] of Object.entries(p.attrs)) {
    if (k === "color") continue;
    add("المواصفات الفنية", attributeLabels[k] ?? k, v, ["capacity_ft", "capacity_kg", "screen_in", "hp", "burners", "capacity_l", "place_settings", "power_w", "type", "panel"].includes(k));
  }
  if (!nonElectric.has(p.sub) && !gasOnly(p)) add("الكهرباء", "الجهد الكهربائي", "220 فولت / 50 هرتز");
  if (gasOnly(p)) add("الكهرباء", "مصدر التشغيل", p.attrs.fuel ?? "غاز");
  add("الضمان", "الضمان", warranty ? `${warranty === 24 ? "سنتين" : "سنة"} (استرشادي) — حسب شروط الشركة المصنّعة ويتأكد عند الطلب` : "استبدال خلال 14 يوم في حالة عيوب الصناعة");
  return rows;
}

// Deterministic pseudo-random stock levels (demo data, not real inventory)
function stockFor(i) {
  const r = (i * 7919) % 97;
  if (r < 4) return 0;
  if (r < 14) return 2;
  return 6 + (r % 18);
}

export function buildProducts() {
  const now = Date.now();
  return rawProducts.map((p, i) => {
    const brand = p.brand ? brandBySlug[p.brand] : null;
    if (p.brand && !brand) throw new Error(`Unknown brand ${p.brand}`);
    if (!subInfo[p.sub]) throw new Error(`Unknown subcategory ${p.sub}`);
    const warranty = warrantyMonths(p.sub);
    const d = describe(p, brand);
    const [kind, finish] = p.art.split(":");
    const slug = slugify(`${brand ? brand.slug : "ashour"}-${p.model}`);
    return {
      slug,
      sku: `ASH-${10001 + i}`,
      name_ar: p.name_ar,
      name_en: p.name_en,
      model: p.model,
      brand_slug: brand?.slug ?? null,
      category_slug: p.sub,
      short_description: d.short,
      description: d.body,
      key_features: d.features,
      price: p.price,
      compare_at_price: p.compare ?? null,
      warranty_months: warranty,
      warranty_text: warranty ? "ضمان الشركة المصنّعة حسب شروطها — المدة تتأكد عند تأكيد الطلب" : null,
      color: p.attrs.color ?? null,
      tags: [subInfo[p.sub].name_ar, subInfo[p.sub].dept.name_ar, brand?.name ?? "عاشور"].filter(Boolean),
      status: "published",
      is_featured: p.flags.includes("f"),
      is_best_seller: p.flags.includes("b"),
      is_new: p.flags.includes("n"),
      sort_order: i,
      // Official manufacturer photo (public/products/<slug>.webp) when we have one; otherwise the drawn illustration.
      images: existsSync(new URL(`../../public/products/${slug}.webp`, import.meta.url))
        ? [{ url: `/products/${slug}.webp`, alt: p.name_ar, sort_order: 0 }]
        : [
            { url: `/catalog/${kind}-${finish}.svg`, alt: p.name_ar, sort_order: 0 },
            { url: `/catalog/${kind}-${finish}-scene.svg`, alt: `${p.name_ar} — في المكان`, sort_order: 1 },
          ],
      specs: specs(p, brand, warranty),
      attributes: Object.entries(p.attrs).map(([key, value]) => ({
        key,
        label: attributeLabels[key] ?? key,
        value: String(value),
        numeric_value: Number.isFinite(Number(value)) ? Number(value) : null,
      })),
      stock: stockFor(i),
      created_offset_days: p.flags.includes("n") ? i % 10 : 20 + (i % 60),
      art: { kind, finish },
      _now: now,
    };
  });
}
