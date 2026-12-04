// Ashour demo catalog — indicative December-2026 EGP prices calibrated against
// public Egyptian retail listings (see docs/ASHOUR_BRAND_RESEARCH.md §5).
// Model numbers follow each manufacturer's naming; every row MUST be verified
// against Ashour's real stock before going live. All rows are is_demo = true.
//
// p(subcategory, brand, model, nameAr, nameEn, price, compareAt, attrs, art, flags)
//   art   = "<illustration-kind>:<finish>"   (see scripts/generate-illustrations.mjs)
//   flags = f (featured) b (best seller) n (new arrival)

export const attributeLabels = {
  capacity_ft: "السعة (قدم)",
  capacity_l: "السعة (لتر)",
  capacity_kg: "سعة الغسيل (كجم)",
  dry_kg: "سعة التجفيف (كجم)",
  doors: "عدد الأبواب",
  cooling: "نظام التبريد",
  inverter: "تقنية الإنفرتر",
  type: "النوع",
  drawers: "عدد الأدراج",
  spin_rpm: "سرعة العصر (لفة/دقيقة)",
  programs: "عدد البرامج",
  place_settings: "عدد الأطقم",
  burners: "عدد الشعلات",
  width_cm: "العرض (سم)",
  oven_type: "نوع الفرن",
  hob_type: "نوع المسطح",
  fuel: "مصدر الطاقة",
  power_w: "القدرة (وات)",
  hp: "القدرة (حصان)",
  mode: "وضع التشغيل",
  screen_in: "حجم الشاشة (بوصة)",
  resolution: "الدقة",
  panel: "نوع الشاشة",
  channels: "القنوات",
  output_w: "قدرة الصوت (وات)",
  fins: "عدد الريش",
  fan_type: "نوع المروحة",
  heater_type: "نوع الدفاية",
  speeds: "عدد السرعات",
  pieces: "عدد القطع",
  material: "الخامة",
  color: "اللون",
  energy: "كفاءة الطاقة",
  suction_w: "قدرة الشفط (وات)",
  taps: "عدد الحنفيات",
  stitches: "عدد الغرز",
  bag: "نوع التجميع",
};

const P = [];
function p(sub, brand, model, name_ar, name_en, price, compare, attrs, art, flags = "") {
  P.push({ sub, brand, model, name_ar, name_en, price, compare, attrs, art, flags });
}

// ---------------------------------------------------------------- Refrigerators
p("refrigerators", "toshiba", "GR-EF40P-R-S", "ثلاجة توشيبا نوفروست 16 قدم بابين، فضي", "Toshiba No Frost Refrigerator 16 ft, 2 Doors, Silver", 32999, 35499, { capacity_ft: "16", capacity_l: "355", cooling: "نوفروست", doors: "2", inverter: "لا", color: "فضي" }, "fridge:silver", "fb");
p("refrigerators", "sharp", "SJ-GV58G-BK", "ثلاجة شارب نوفروست 18 قدم بابين، زجاج أسود، إنفرتر", "Sharp No Frost Inverter Refrigerator 18 ft, Black Glass", 41999, 44999, { capacity_ft: "18", capacity_l: "450", cooling: "نوفروست", doors: "2", inverter: "نعم", color: "زجاج أسود" }, "fridge:glass", "fn");
p("refrigerators", "samsung", "RT38CG6421S9", "ثلاجة سامسونج نوفروست 16 قدم بتقنية التبريد المزدوج، فضي", "Samsung Twin Cooling Plus Refrigerator 393L, Silver", 38999, 42999, { capacity_ft: "16", capacity_l: "393", cooling: "نوفروست", doors: "2", inverter: "نعم", color: "فضي" }, "fridge:inox", "b");
p("refrigerators", "lg", "GC-L257SLRL", "ثلاجة إل جي سايد باي سايد 22 قدم، استانلس، إنفرتر", "LG Side-by-Side Refrigerator 22 ft, Inverter, Stainless", 79999, 86999, { capacity_ft: "22", capacity_l: "600", cooling: "نوفروست", doors: "2 (سايد باي سايد)", inverter: "نعم", color: "استانلس" }, "fridge-sbs:inox", "f");
p("refrigerators", "fresh", "FNT-BR400BB", "ثلاجة فريش نوفروست 14 قدم بابين، أسود", "Fresh No Frost Refrigerator 14 ft, 2 Doors, Black", 25499, null, { capacity_ft: "14", capacity_l: "330", cooling: "نوفروست", doors: "2", inverter: "لا", color: "أسود" }, "fridge:black", "b");
p("refrigerators", "beko", "RDNE550K21XB", "ثلاجة بيكو نوفروست 22 قدم بابين، استانلس", "Beko No Frost Refrigerator 22 ft, Stainless", 46999, 49999, { capacity_ft: "22", capacity_l: "550", cooling: "نوفروست", doors: "2", inverter: "نعم", color: "استانلس" }, "fridge:inox", "");
p("refrigerators", "kiriazi", "E500N/1", "ثلاجة كريازي نوفروست 16 قدم بابين، فضي", "Kiriazi No Frost Refrigerator 16 ft, Silver", 26999, 28500, { capacity_ft: "16", capacity_l: "390", cooling: "نوفروست", doors: "2", inverter: "لا", color: "فضي" }, "fridge:silver", "");
p("refrigerators", "white-whale", "WR-3075HB", "ثلاجة وايت ويل ديفروست 12 قدم، أبيض", "White Whale Defrost Refrigerator 12 ft, White", 17999, null, { capacity_ft: "12", capacity_l: "290", cooling: "ديفروست", doors: "2", inverter: "لا", color: "أبيض" }, "fridge:white", "");

// ---------------------------------------------------------------- Deep freezers
p("deep-freezers", "fresh", "FNU-L250BC", "ديب فريزر فريش رأسي نوفروست 5 أدراج، أسود", "Fresh Upright No Frost Deep Freezer, 5 Drawers, Black", 21099, null, { type: "رأسي", cooling: "نوفروست", drawers: "5", capacity_l: "190", color: "أسود" }, "freezer:black", "b");
p("deep-freezers", "toshiba", "GR-RU312WE-DMN", "ديب فريزر توشيبا رأسي نوفروست 7 أدراج 238 لتر، رمادي", "Toshiba Upright No Frost Deep Freezer 238L, 7 Drawers, Grey", 28535, 29999, { type: "رأسي", cooling: "نوفروست", drawers: "7", capacity_l: "238", color: "رمادي" }, "freezer:silver", "f");
p("deep-freezers", "white-whale", "WCF-345XB", "ديب فريزر وايت ويل أفقي 273 لتر، أسود", "White Whale Chest Freezer 273L, Black", 19033, null, { type: "أفقي", cooling: "ديفروست", capacity_l: "273", color: "أسود" }, "freezer-chest:black", "");
p("deep-freezers", "fresh", "FDF-220", "ديب فريزر فريش أفقي ماتريكس 165 لتر، فضي", "Fresh Matrix Chest Freezer 165L, Silver", 11199, 11999, { type: "أفقي", cooling: "ديفروست", capacity_l: "165", color: "فضي" }, "freezer-chest:silver", "b");
p("deep-freezers", "midea", "MDRU333FEN46", "ديب فريزر ميديا رأسي إنفرتر 7 أدراج، استانلس", "Midea Upright Inverter Deep Freezer, 7 Drawers, Stainless", 25699, null, { type: "رأسي", cooling: "نوفروست", drawers: "7", capacity_l: "260", inverter: "نعم", color: "استانلس" }, "freezer:inox", "n");

// ---------------------------------------------------------------- Automatic washers
p("automatic-washers", "samsung", "WW90T4040CE", "غسالة سامسونج أوتوماتيك 9 كيلو فتحة أمامية، إنفرتر، أبيض", "Samsung Front Load Washer 9kg, Digital Inverter, White", 26999, 29999, { type: "فتحة أمامية", capacity_kg: "9", spin_rpm: "1400", programs: "15", inverter: "نعم", color: "أبيض" }, "washer:white", "fb");
p("automatic-washers", "lg", "F4R3TYG6P", "غسالة إل جي أوتوماتيك 8 كيلو بالبخار، AI DD، فضي", "LG Front Load Washer 8kg, AI DD, Steam, Silver", 28999, 31499, { type: "فتحة أمامية", capacity_kg: "8", spin_rpm: "1400", programs: "14", inverter: "نعم", color: "فضي" }, "washer:silver", "");
p("automatic-washers", "toshiba", "TW-BL90A2E", "غسالة توشيبا أوتوماتيك 8 كيلو فتحة أمامية، أبيض", "Toshiba Front Load Washer 8kg, White", 21999, 23499, { type: "فتحة أمامية", capacity_kg: "8", spin_rpm: "1200", programs: "16", inverter: "نعم", color: "أبيض" }, "washer:white", "b");
p("automatic-washers", "zanussi", "ZWF8240BX", "غسالة زانوسي أوتوماتيك 8 كيلو، استانلس", "Zanussi Front Load Washer 8kg, Silver", 19499, 20999, { type: "فتحة أمامية", capacity_kg: "8", spin_rpm: "1200", programs: "15", inverter: "لا", color: "فضي" }, "washer:silver", "");
p("automatic-washers", "beko", "WTV9612XS", "غسالة بيكو أوتوماتيك 9 كيلو، فضي", "Beko Front Load Washer 9kg, Silver", 24999, null, { type: "فتحة أمامية", capacity_kg: "9", spin_rpm: "1200", programs: "15", inverter: "نعم", color: "فضي" }, "washer:silver", "");
p("automatic-washers", "bosch", "WGA144X0EG", "غسالة بوش سيري 6 أوتوماتيك 9 كيلو، أبيض", "Bosch Series 6 Front Load Washer 9kg, White", 33999, 36999, { type: "فتحة أمامية", capacity_kg: "9", spin_rpm: "1400", programs: "14", inverter: "نعم", color: "أبيض" }, "washer:white", "f");
p("automatic-washers", "fresh", "FTL-10A", "غسالة فريش أوتوماتيك 10 كيلو فتحة علوية، فضي", "Fresh Top Load Automatic Washer 10kg, Silver", 15999, 16999, { type: "فتحة علوية", capacity_kg: "10", spin_rpm: "800", programs: "8", inverter: "لا", color: "فضي" }, "washer-top:silver", "");

// ---------------------------------------------------------------- Semi-automatic washers
p("semi-automatic-washers", "fresh", "FWT1000NA", "غسالة فريش نصف أوتوماتيك 10 كيلو حوضين، أبيض", "Fresh Twin Tub Washer 10kg, White", 8299, 8799, { type: "حوضين", capacity_kg: "10", color: "أبيض" }, "washer-twin:white", "b");
p("semi-automatic-washers", "kiriazi", "KWM-1200", "غسالة كريازي نصف أوتوماتيك 12 كيلو، أبيض", "Kiriazi Twin Tub Washer 12kg, White", 9499, null, { type: "حوضين", capacity_kg: "12", color: "أبيض" }, "washer-twin:white", "");
p("semi-automatic-washers", "midea", "MTE02W100/W", "غسالة ميديا نصف أوتوماتيك 10 كيلو حوضين، أبيض", "Midea Semi-automatic Twin Tub 10kg, White", 8311, null, { type: "حوضين", capacity_kg: "10", color: "أبيض" }, "washer-twin:white", "");
p("semi-automatic-washers", "toshiba", "VH-H140WB", "غسالة توشيبا نصف أوتوماتيك 12 كيلو، أبيض", "Toshiba Twin Tub Washer 12kg, White", 11999, 12999, { type: "حوضين", capacity_kg: "12", color: "أبيض" }, "washer-twin:white", "n");

// ---------------------------------------------------------------- Washer dryers & dryers
p("washer-dryers", "samsung", "WD90T4046CE", "غسالة سامسونج بمجفف 9/6 كيلو، إنفرتر، أبيض", "Samsung Washer Dryer 9/6kg, Inverter, White", 36999, 39999, { type: "غسالة بمجفف", capacity_kg: "9", dry_kg: "6", spin_rpm: "1400", inverter: "نعم", color: "أبيض" }, "washer:white", "");
p("washer-dryers", "lg", "F4V5RGP2T", "غسالة إل جي بمجفف 10/6 كيلو بالبخار، أسود", "LG Washer Dryer 10/6kg, Steam, Black", 41999, 44999, { type: "غسالة بمجفف", capacity_kg: "10", dry_kg: "6", spin_rpm: "1400", inverter: "نعم", color: "أسود" }, "washer:black", "n");
p("clothes-dryers", "bosch", "WTN85201ME", "مجفف ملابس بوش 8 كيلو بالتكثيف، أبيض", "Bosch Condenser Dryer 8kg, White", 31999, null, { type: "تكثيف", dry_kg: "8", programs: "15", color: "أبيض" }, "dryer:white", "");
p("clothes-dryers", "beko", "DS8512CX", "مجفف ملابس بيكو 8 كيلو بمضخة حرارية، فضي", "Beko Heat Pump Dryer 8kg, Silver", 33499, 35999, { type: "مضخة حرارية", dry_kg: "8", programs: "15", color: "فضي" }, "dryer:silver", "");

// ---------------------------------------------------------------- Dishwashers
p("dishwashers", "bosch", "SMS2ITW08E", "غسالة أطباق بوش سيري 2، 12 طقم، أبيض", "Bosch Series 2 Dishwasher, 12 Place Settings, White", 24999, 26999, { place_settings: "12", programs: "5", type: "قائمة", color: "أبيض" }, "dishwasher:white", "b");
p("dishwashers", "beko", "DVN05320W", "غسالة أطباق بيكو 13 طقم، أبيض", "Beko Dishwasher, 13 Place Settings, White", 19999, null, { place_settings: "13", programs: "5", type: "قائمة", color: "أبيض" }, "dishwasher:white", "");
p("dishwashers", "zanussi", "ZDF26004XA", "غسالة أطباق زانوسي 13 طقم، استانلس", "Zanussi Dishwasher, 13 Place Settings, Stainless", 17999, 18999, { place_settings: "13", programs: "6", type: "قائمة", color: "استانلس" }, "dishwasher:inox", "");
p("dishwashers", "toshiba", "DW-15F1ME-B", "غسالة أطباق توشيبا 15 طقم، أسود", "Toshiba Dishwasher, 15 Place Settings, Black", 22499, 24499, { place_settings: "15", programs: "8", type: "قائمة", color: "أسود" }, "dishwasher:black", "fn");

// ---------------------------------------------------------------- Gas cookers
p("gas-cookers", "fresh", "FORNO-55", "بوتاجاز فريش فورنو 4 شعلة 55 سم، استانلس", "Fresh Forno Gas Cooker 4 Burners 55cm, Stainless", 7799, 8299, { burners: "4", width_cm: "55", oven_type: "غاز", fuel: "غاز", color: "استانلس" }, "cooker:inox", "b");
p("gas-cookers", "zanussi", "ZCG923A6XB", "بوتاجاز زانوسي ستيل ماكس 5 شعلة 90 سم بفرن غاز، استانلس", "Zanussi Steel Max Gas Cooker 5 Burners 90cm", 14889, 15999, { burners: "5", width_cm: "90", oven_type: "غاز", fuel: "غاز", color: "استانلس" }, "cooker:inox", "f");
p("gas-cookers", "toshiba", "RLA2-90MG5GE", "بوتاجاز توشيبا 90 سم 5 شعلة، رمادي", "Toshiba Gas Cooker 90cm 5 Burners, Grey", 20999, null, { burners: "5", width_cm: "90", oven_type: "غاز", fuel: "غاز", color: "رمادي" }, "cooker:black", "");
p("gas-cookers", "la-germania", "9H10GLA1X4AWW", "بوتاجاز لاجيرمانيا 90 سم 5 شعلة أمان كامل، استانلس", "La Germania Gas Cooker 90cm 5 Burners, Full Safety", 27099, 28999, { burners: "5", width_cm: "90", oven_type: "غاز", fuel: "غاز", color: "استانلس" }, "cooker:inox", "n");
p("gas-cookers", "universal", "MAJESTY-90", "بوتاجاز يونيفرسال ماجستي 5 شعلة 90 سم، أسود", "Universal Majesty Gas Cooker 5 Burners 90cm, Black", 15499, 16499, { burners: "5", width_cm: "90", oven_type: "غاز", fuel: "غاز", color: "أسود" }, "cooker:black", "b");
p("gas-cookers", "fresh", "JUMBO-23825", "بوتاجاز فريش جامبو 5 شعلة 90 سم تاتش، فضي", "Fresh Jumbo Touch Gas Cooker 5 Burners 90cm", 14999, null, { burners: "5", width_cm: "90", oven_type: "غاز", fuel: "غاز", color: "فضي" }, "cooker:silver", "");
p("gas-cookers", "unionaire", "C6060SS-AC", "بوتاجاز يونيون إير 4 شعلة 60 سم أمان كامل، استانلس", "Unionaire Gas Cooker 4 Burners 60cm, Full Safety", 12499, 13299, { burners: "4", width_cm: "60", oven_type: "غاز", fuel: "غاز", color: "استانلس" }, "cooker:inox", "");

// ---------------------------------------------------------------- Built-in ovens
p("built-in-ovens", "bosch", "HBF133BR0", "فرن بلت إن بوش سيري 2 كهرباء 66 لتر، أسود", "Bosch Series 2 Built-in Electric Oven 66L, Black", 21999, 23999, { oven_type: "كهرباء", capacity_l: "66", width_cm: "60", programs: "5", color: "أسود" }, "oven-builtin:black", "f");
p("built-in-ovens", "la-germania", "F610GX", "فرن بلت إن لاجيرمانيا غاز 60 سم بشواية، استانلس", "La Germania Built-in Gas Oven 60cm with Grill", 12999, null, { oven_type: "غاز", capacity_l: "60", width_cm: "60", color: "استانلس" }, "oven-builtin:inox", "");
p("built-in-ovens", "beko", "BBIE12300XD", "فرن بلت إن بيكو كهرباء 72 لتر، استانلس", "Beko Built-in Electric Oven 72L, Stainless", 15499, 16999, { oven_type: "كهرباء", capacity_l: "72", width_cm: "60", programs: "6", color: "استانلس" }, "oven-builtin:inox", "");

// ---------------------------------------------------------------- Hobs
p("hobs", "bosch", "PGP6B5B90", "مسطح غاز بوش 4 شعلة زجاج أسود 60 سم", "Bosch Gas Hob 4 Burners, Black Glass 60cm", 9999, 10999, { hob_type: "غاز", burners: "4", width_cm: "60", material: "زجاج مقسّى" }, "hob-gas:black", "");
p("hobs", "beko", "HIGG64103SX", "مسطح غاز بيكو 4 شعلة 60 سم، استانلس", "Beko Gas Hob 4 Burners 60cm, Stainless", 7499, null, { hob_type: "غاز", burners: "4", width_cm: "60", material: "استانلس" }, "hob-gas:inox", "");
p("hobs", "midea", "MC-IN2234", "مسطح إنداكشن ميديا 2 شعلة باللمس", "Midea Induction Hob 2 Zones, Touch Control", 4999, 5499, { hob_type: "إنداكشن", burners: "2", power_w: "3500", material: "زجاج سيراميك" }, "hob-induction:black", "n");
p("hobs", "zanussi", "ZHRN640K", "مسطح كهرباء زانوسي سيراميك 4 شعلة 60 سم", "Zanussi Ceramic Electric Hob 4 Zones 60cm", 8499, null, { hob_type: "كهرباء", burners: "4", width_cm: "60", material: "زجاج سيراميك" }, "hob-induction:black", "");

// ---------------------------------------------------------------- Cooker hoods
p("cooker-hoods", "bosch", "DWB66BC50", "شفاط هرمي بوش 60 سم، استانلس", "Bosch Chimney Hood 60cm, Stainless", 12999, 13999, { type: "هرمي", width_cm: "60", speeds: "3", color: "استانلس" }, "hood:inox", "");
p("cooker-hoods", "zanussi", "ZHC92661XA", "شفاط هرمي زانوسي 90 سم، استانلس", "Zanussi Chimney Hood 90cm, Stainless", 10499, null, { type: "هرمي", width_cm: "90", speeds: "3", color: "استانلس" }, "hood:inox", "");
p("cooker-hoods", "beko", "CWB6441XG", "شفاط هرمي بيكو 60 سم، استانلس", "Beko Chimney Hood 60cm, Stainless", 7999, 8499, { type: "هرمي", width_cm: "60", speeds: "3", color: "استانلس" }, "hood:inox", "");

// ---------------------------------------------------------------- Microwaves
p("microwaves", "samsung", "MS23K3513AK", "ميكروويف سامسونج سولو 23 لتر، أسود", "Samsung Solo Microwave 23L, Black", 5299, 5799, { capacity_l: "23", type: "سولو", power_w: "800", color: "أسود" }, "microwave:black", "b");
p("microwaves", "sharp", "R-75MT(S)", "ميكروويف شارب بالشواية 25 لتر، فضي", "Sharp Grill Microwave 25L, Silver", 5999, null, { capacity_l: "25", type: "بالشواية", power_w: "900", color: "فضي" }, "microwave:silver", "");
p("microwaves", "lg", "MH6535GIS", "ميكروويف إل جي نيوشيف بالشواية 25 لتر، أسود", "LG NeoChef Grill Microwave 25L, Black", 6999, 7499, { capacity_l: "25", type: "بالشواية", power_w: "1000", inverter: "نعم", color: "أسود" }, "microwave:black", "f");
p("microwaves", "toshiba", "MM-EG25P", "ميكروويف توشيبا بالشواية 25 لتر، أبيض", "Toshiba Grill Microwave 25L, White", 5499, null, { capacity_l: "25", type: "بالشواية", power_w: "900", color: "أبيض" }, "microwave:white", "");
p("microwaves", "panasonic", "NN-ST34HM", "ميكروويف باناسونيك سولو 25 لتر، فضي", "Panasonic Solo Microwave 25L, Silver", 6299, null, { capacity_l: "25", type: "سولو", power_w: "800", color: "فضي" }, "microwave:silver", "");

// ---------------------------------------------------------------- Electric ovens
p("electric-ovens", "tornado", "TEO-48DGE", "فرن كهربائي تورنيدو 48 لتر بالشواية والمروحة، أسود", "Tornado Electric Oven 48L, Grill & Fan, Black", 4999, 5499, { capacity_l: "48", power_w: "2000", type: "مكتبي", color: "أسود" }, "oven-electric:black", "b");
p("electric-ovens", "black-decker", "TRO45RDG", "فرن كهربائي بلاك آند ديكر 45 لتر بالشواية الدوارة", "Black+Decker Toaster Oven 45L with Rotisserie", 4599, null, { capacity_l: "45", power_w: "1800", type: "مكتبي", color: "فضي" }, "oven-electric:silver", "");

// ---------------------------------------------------------------- Air fryers
p("air-fryers", "philips", "HD9270/91", "قلاية هوائية فيليبس XL سعة 6.2 لتر، أسود", "Philips Essential Airfryer XL 6.2L, Black", 7999, 8999, { capacity_l: "6.2", power_w: "2000", type: "ديجيتال", color: "أسود" }, "airfryer:black", "fb");
p("air-fryers", "tefal", "EY801D27", "قلاية هوائية تيفال إيزي فراي وجريل XXL سعة 6.5 لتر", "Tefal Easy Fry & Grill XXL 6.5L", 6499, 6999, { capacity_l: "6.5", power_w: "1830", type: "ديجيتال", color: "أسود" }, "airfryer:black", "b");
p("air-fryers", "kenwood", "HFP50.000BK", "قلاية هوائية كينوود 5.5 لتر، أسود", "Kenwood Air Fryer 5.5L, Black", 4799, null, { capacity_l: "5.5", power_w: "1700", type: "ديجيتال", color: "أسود" }, "airfryer:black", "");
p("air-fryers", "black-decker", "AF300-B5", "قلاية هوائية بلاك آند ديكر 4.5 لتر", "Black+Decker Air Fryer 4.5L", 3999, 4399, { capacity_l: "4.5", power_w: "1500", type: "يدوي", color: "أسود" }, "airfryer:black", "");
p("air-fryers", "mienta", "AF47522A", "قلاية هوائية مينتا 4.2 لتر، أبيض", "Mienta Air Fryer 4.2L, White", 2999, null, { capacity_l: "4.2", power_w: "1400", type: "يدوي", color: "أبيض" }, "airfryer:white", "n");

// ---------------------------------------------------------------- Blenders
p("blenders", "moulinex", "LM2421EG", "خلاط مولينكس بلندفورس 1.5 لتر 450 وات", "Moulinex Blendforce Blender 1.5L 450W", 2199, 2499, { capacity_l: "1.5", power_w: "450", material: "بلاستيك", speeds: "2" }, "blender:white", "b");
p("blenders", "kenwood", "BLP41.A0WH", "خلاط كينوود 650 وات بوعاء زجاج 2 لتر", "Kenwood Blender 650W, 2L Glass Jar", 2899, null, { capacity_l: "2", power_w: "650", material: "زجاج", speeds: "2" }, "blender:white", "");
p("blenders", "braun", "JB3060", "خلاط براون بيور ميكس 800 وات زجاج 1.75 لتر", "Braun PureMix Blender 800W, 1.75L Glass", 4499, 4999, { capacity_l: "1.75", power_w: "800", material: "زجاج", speeds: "5" }, "blender:black", "");
p("blenders", "black-decker", "BX520", "خلاط بلاك آند ديكر 600 وات 1.5 لتر مع مطحنة", "Black+Decker Blender 600W 1.5L with Mill", 1899, null, { capacity_l: "1.5", power_w: "600", material: "بلاستيك", speeds: "2" }, "blender:white", "");

// ---------------------------------------------------------------- Hand blenders
p("hand-blenders", "braun", "MQ5235", "هاند بلندر براون ملتي كويك 5 فيجن 1000 وات", "Braun MultiQuick 5 Vario Hand Blender 1000W", 3699, 3999, { power_w: "1000", speeds: "متغيرة", pieces: "3 ملحقات" }, "handblender:white", "b");
p("hand-blenders", "philips", "HR2543/91", "هاند بلندر فيليبس 700 وات مع خلاط ومضرب", "Philips Hand Blender 700W with Chopper & Whisk", 2499, null, { power_w: "700", speeds: "2", pieces: "3 ملحقات" }, "handblender:white", "");
p("hand-blenders", "kenwood", "HDP406WH", "هاند بلندر كينوود تري بليد 800 وات", "Kenwood Triblade Hand Blender 800W", 2999, 3299, { power_w: "800", speeds: "متغيرة", pieces: "4 ملحقات" }, "handblender:black", "");

// ---------------------------------------------------------------- Food processors
p("food-processors", "kenwood", "FDP65.400WH", "محضر طعام كينوود 1000 وات متعدد الوظائف، أبيض", "Kenwood Food Processor 1000W, White", 9999, null, { power_w: "1000", capacity_l: "3", pieces: "8 ملحقات" }, "foodprocessor:white", "f");
p("food-processors", "moulinex", "DJ4791EG", "كبة مولينكس ماستر شوب إكسترا 1000 وات 1.5 لتر", "Moulinex Mastershop Extra Chopper 1000W 1.5L", 2549, 2899, { power_w: "1000", capacity_l: "1.5", pieces: "6 شفرات" }, "foodprocessor:white", "b");
p("food-processors", "tornado", "TFP-1000CC", "محضر طعام تورنيدو 1000 وات", "Tornado Food Processor 1000W", 4419, null, { power_w: "1000", capacity_l: "2.5", pieces: "7 ملحقات" }, "foodprocessor:silver", "");
p("food-processors", "braun", "FP3131", "محضر طعام براون 800 وات 2 لتر", "Braun Food Processor 800W 2L", 6499, 6999, { power_w: "800", capacity_l: "2", pieces: "7 ملحقات" }, "foodprocessor:white", "");

// ---------------------------------------------------------------- Stand mixers
p("stand-mixers", "kenwood", "KHC29.A0SI", "عجان كينوود بروسبيرو+ 1000 وات وعاء 4.3 لتر", "Kenwood Prospero+ Stand Mixer 1000W 4.3L", 11999, 12999, { power_w: "1000", capacity_l: "4.3", speeds: "6", color: "فضي" }, "standmixer:silver", "f");
p("stand-mixers", "black-decker", "SM1000-B5", "عجان بلاك آند ديكر 1000 وات وعاء 5 لتر", "Black+Decker Stand Mixer 1000W 5L", 7499, null, { power_w: "1000", capacity_l: "5", speeds: "6", color: "أحمر" }, "standmixer:red", "");
p("stand-mixers", "moulinex", "QA150127", "عجان مولينكس ماستر شيف إيسنشيال 800 وات", "Moulinex Masterchef Essential Stand Mixer 800W", 5999, 6499, { power_w: "800", capacity_l: "4.8", speeds: "6", color: "أبيض" }, "standmixer:white", "");

// ---------------------------------------------------------------- Meat grinders
p("meat-grinders", "moulinex", "ME685832", "مفرمة لحمة مولينكس HV8 بقدرة 2000 وات", "Moulinex HV8 Meat Grinder 2000W", 6999, 7499, { power_w: "2000", type: "كهربائية", pieces: "3 أقراص" }, "grinder:black", "b");
p("meat-grinders", "kenwood", "MG510", "مفرمة لحمة كينوود 1600 وات", "Kenwood Meat Grinder 1600W", 7999, null, { power_w: "1600", type: "كهربائية", pieces: "3 أقراص" }, "grinder:white", "");
p("meat-grinders", "fresh", "MG-2000", "مفرمة لحمة فريش 2000 وات", "Fresh Meat Grinder 2000W", 3499, 3799, { power_w: "2000", type: "كهربائية", pieces: "3 أقراص" }, "grinder:black", "");

// ---------------------------------------------------------------- Coffee machines
p("coffee-machines", "delonghi", "EC685.M", "ماكينة إسبريسو ديلونجي ديديكا، استانلس", "De'Longhi Dedica Espresso Machine EC685, Metal", 13999, 15499, { type: "إسبريسو", power_w: "1300", capacity_l: "1.1", color: "استانلس" }, "espresso:inox", "fb");
p("coffee-machines", "delonghi", "ECAM22.110.B", "ماكينة قهوة ديلونجي ماجنيفيكا S أوتوماتيك بالكامل", "De'Longhi Magnifica S Bean-to-Cup Coffee Machine", 32999, 34999, { type: "أوتوماتيك بالكامل", power_w: "1450", capacity_l: "1.8", color: "أسود" }, "espresso:black", "f");
p("coffee-machines", "black-decker", "DCM85-B5", "ماكينة قهوة فلتر بلاك آند ديكر 12 كوب", "Black+Decker Drip Coffee Maker 12 Cups", 2299, null, { type: "قهوة فلتر", power_w: "900", capacity_l: "1.5", color: "أسود" }, "coffee-drip:black", "");
p("coffee-machines", "tornado", "TCME-100", "ماكينة قهوة تركي تورنيدو 4 فناجين", "Tornado Turkish Coffee Maker, 4 Cups", 1899, 2099, { type: "قهوة تركي", power_w: "735", capacity_l: "0.3", color: "أسود" }, "coffee-drip:black", "n");

// ---------------------------------------------------------------- Kettles
p("kettles", "kenwood", "ZJG112CL", "غلاية كينوود زجاج 1.7 لتر بإضاءة LED زرقاء", "Kenwood Glass Kettle 1.7L, Blue LED", 1899, 2099, { capacity_l: "1.7", power_w: "2200", material: "زجاج", color: "أسود" }, "kettle:black", "b");
p("kettles", "philips", "HD9350/90", "غلاية فيليبس استانلس 1.7 لتر", "Philips Stainless Steel Kettle 1.7L", 2199, null, { capacity_l: "1.7", power_w: "2200", material: "استانلس", color: "استانلس" }, "kettle:inox", "");
p("kettles", "tefal", "KO330830", "غلاية تيفال إكسبريس 1.7 لتر، أبيض", "Tefal Express Kettle 1.7L, White", 1499, null, { capacity_l: "1.7", power_w: "2400", material: "بلاستيك", color: "أبيض" }, "kettle:white", "");
p("kettles", "tornado", "TKE-1717", "غلاية تورنيدو استانلس 1.7 لتر", "Tornado Stainless Kettle 1.7L", 1199, 1349, { capacity_l: "1.7", power_w: "2200", material: "استانلس", color: "استانلس" }, "kettle:inox", "");

// ---------------------------------------------------------------- Toasters & sandwich
p("toasters-sandwich", "black-decker", "TS2080-B5", "صانعة سندوتش بلاك آند ديكر 750 وات", "Black+Decker Sandwich Maker 750W", 1299, 1449, { power_w: "750", type: "سندوتش", color: "أبيض" }, "sandwich:white", "b");
p("toasters-sandwich", "kenwood", "TTP210", "توستر كينوود شريحتين 900 وات", "Kenwood 2-Slice Toaster 900W", 1699, null, { power_w: "900", type: "توستر", color: "أبيض" }, "toaster:white", "");
p("toasters-sandwich", "tefal", "SM157236", "صانعة سندوتش تيفال 3 في 1 بألواح قابلة للتبديل", "Tefal 3-in-1 Snack Maker, Interchangeable Plates", 1899, 2099, { power_w: "700", type: "سندوتش ووافل", color: "أسود" }, "sandwich:black", "");

// ---------------------------------------------------------------- Electric cookers
p("electric-cookers", "moulinex", "CE620D27", "حلة ضغط كهربائية مولينكس تيربو كويزين 4.8 لتر", "Moulinex Turbo Cuisine Electric Pressure Cooker 4.8L", 7999, 8999, { capacity_l: "4.8", power_w: "915", programs: "10", type: "حلة ضغط" }, "ricecooker:black", "f");
p("electric-cookers", "black-decker", "RC1800-B5", "طباخ أرز بلاك آند ديكر 1.8 لتر", "Black+Decker Rice Cooker 1.8L", 1999, null, { capacity_l: "1.8", power_w: "700", programs: "2", type: "طباخ أرز" }, "ricecooker:white", "");
p("electric-cookers", "kenwood", "RCM45", "طباخ أرز كينوود 1.8 لتر مع سلة بخار", "Kenwood Rice Cooker 1.8L with Steamer", 2199, 2399, { capacity_l: "1.8", power_w: "700", programs: "2", type: "طباخ أرز" }, "ricecooker:white", "");

// ---------------------------------------------------------------- Juicers
p("juicers", "braun", "CJ3050", "عصارة موالح براون 60 وات", "Braun Citrus Juicer 60W", 1499, null, { power_w: "60", capacity_l: "1", type: "موالح" }, "juicer:white", "");
p("juicers", "kenwood", "JE680", "عصارة فواكه كينوود 700 وات", "Kenwood Centrifugal Juicer 700W", 3999, 4399, { power_w: "700", capacity_l: "1.5", type: "فواكه" }, "juicer:silver", "");
p("juicers", "philips", "HR1832/01", "عصارة فواكه فيليبس 400 وات", "Philips Juicer 400W", 2799, null, { power_w: "400", capacity_l: "1.5", type: "فواكه" }, "juicer:white", "");

// ---------------------------------------------------------------- Water dispensers
p("water-dispensers", "toshiba", "RWF-W1830TV", "مبرد مياه توشيبا 3 حنفيات بثلاجة سفلية، أبيض", "Toshiba Water Dispenser 3 Taps with Fridge, White", 9499, 9999, { taps: "3", type: "تحميل علوي", color: "أبيض" }, "dispenser:white", "");
p("water-dispensers", "fresh", "WD-100F", "مبرد مياه فريش ساخن وبارد بثلاجة، فضي", "Fresh Hot & Cold Water Dispenser with Fridge, Silver", 6999, null, { taps: "2", type: "تحميل علوي", color: "فضي" }, "dispenser:silver", "");
p("water-dispensers", "midea", "YL1036S-B", "مبرد مياه ميديا ساخن وبارد، أسود", "Midea Hot & Cold Water Dispenser, Black", 7499, 7999, { taps: "2", type: "تحميل علوي", color: "أسود" }, "dispenser:black", "n");

// ---------------------------------------------------------------- Split AC
p("split-ac", "midea", "M1SEFT-12CRN8F-Q8", "تكييف ميديا إكستريم برو سبليت 1.5 حصان بارد فقط", "Midea Xtreme Pro Split AC 1.5HP, Cooling Only", 22999, 23439, { hp: "1.5", mode: "بارد فقط", inverter: "لا", type: "سبليت" }, "ac-split:white", "fb");
p("split-ac", "carrier", "53KHCT-12", "تكييف كاريير أوبتيماكس سبليت 1.5 حصان بارد فقط", "Carrier Optimax Split AC 1.5HP, Cooling Only", 26419, null, { hp: "1.5", mode: "بارد فقط", inverter: "لا", type: "سبليت" }, "ac-split:white", "b");
p("split-ac", "carrier", "53QHEFT24DN8-708F", "تكييف كاريير إكس كول سبليت 3 حصان إنفرتر بارد/ساخن", "Carrier XCool Split AC 3HP Inverter, Cool/Heat", 54000, 55000, { hp: "3", mode: "بارد/ساخن", inverter: "نعم", type: "سبليت" }, "ac-split:white", "");
p("split-ac", "sharp", "AY-XP18BHE", "تكييف شارب سبليت 2.25 حصان إنفرتر بارد/ساخن", "Sharp Split AC 2.25HP Inverter, Cool/Heat", 51050, null, { hp: "2.25", mode: "بارد/ساخن", inverter: "نعم", type: "سبليت" }, "ac-split:white", "f");
p("split-ac", "unionaire", "ARTIFY-12CR", "تكييف يونيون إير أرتيفاي سبليت 1.5 حصان إنفرتر", "Unionaire Artify Split AC 1.5HP Inverter", 18500, 19000, { hp: "1.5", mode: "بارد فقط", inverter: "نعم", type: "سبليت" }, "ac-split:white", "b");
p("split-ac", "tornado", "TH-H12BEE", "تكييف تورنيدو سبليت 1.5 حصان بارد فقط", "Tornado Split AC 1.5HP, Cooling Only", 23965, null, { hp: "1.5", mode: "بارد فقط", inverter: "لا", type: "سبليت" }, "ac-split:white", "");
p("split-ac", "fresh", "SIFW20CIP-INV", "تكييف فريش سبليت 2.25 حصان إنفرتر بارد فقط", "Fresh Split AC 2.25HP Inverter, Cooling Only", 42449, null, { hp: "2.25", mode: "بارد فقط", inverter: "نعم", type: "سبليت" }, "ac-split:white", "n");

// ---------------------------------------------------------------- Window & portable AC
p("window-portable-ac", "carrier", "51KMCT18N", "تكييف شباك كاريير 2.25 حصان بارد فقط", "Carrier Window AC 2.25HP, Cooling Only", 27999, null, { hp: "2.25", mode: "بارد فقط", type: "شباك" }, "ac-window:white", "");
p("window-portable-ac", "midea", "MPPF-12CRN7", "تكييف متنقل ميديا 1.5 حصان بارد فقط", "Midea Portable AC 1.5HP, Cooling Only", 18999, 19999, { hp: "1.5", mode: "بارد فقط", type: "متنقل" }, "ac-window:white", "");

// ---------------------------------------------------------------- Fans
p("fans", "tornado", "TSF-18W", "مروحة استاند تورنيدو 18 بوصة بالريموت، أبيض", "Tornado Stand Fan 18\" with Remote, White", 1999, 2199, { fan_type: "استاند", speeds: "3", power_w: "65" }, "fan-stand:white", "b");
p("fans", "fresh", "CF-56", "مروحة سقف فريش 56 بوصة، أبيض", "Fresh Ceiling Fan 56\", White", 1599, null, { fan_type: "سقف", speeds: "5", power_w: "75" }, "fan-ceiling:white", "");
p("fans", "black-decker", "BXEFT47-B5", "مروحة برج بلاك آند ديكر بالريموت 46 بوصة", "Black+Decker Tower Fan 46\" with Remote", 2999, 3299, { fan_type: "برج", speeds: "3", power_w: "45" }, "fan-tower:black", "");
p("fans", "tornado", "TCF-56W", "مروحة سقف تورنيدو 56 بوصة 5 سرعات", "Tornado Ceiling Fan 56\", 5 Speeds", 1899, null, { fan_type: "سقف", speeds: "5", power_w: "75" }, "fan-ceiling:white", "");
p("fans", "kiriazi", "KSF-18B", "مروحة استاند كريازي 18 بوصة، أسود", "Kiriazi Stand Fan 18\", Black", 1799, null, { fan_type: "استاند", speeds: "3", power_w: "60" }, "fan-stand:black", "");

// ---------------------------------------------------------------- Heaters
p("heaters", "delonghi", "TRRS0920", "دفاية زيت ديلونجي 9 ريشة 2000 وات", "De'Longhi Oil Radiator 9 Fins 2000W", 7499, 7999, { heater_type: "زيت", fins: "9", power_w: "2000" }, "heater-oil:white", "fb");
p("heaters", "fresh", "OH-11F", "دفاية زيت فريش 11 ريشة 2500 وات", "Fresh Oil Heater 11 Fins 2500W", 3999, 4399, { heater_type: "زيت", fins: "11", power_w: "2500" }, "heater-oil:cream", "b");
p("heaters", "tornado", "TFH-2000", "دفاية مروحة تورنيدو 2000 وات", "Tornado Fan Heater 2000W", 1499, null, { heater_type: "مروحة", power_w: "2000" }, "heater-fan:white", "");
p("heaters", "black-decker", "HX325-B5", "دفاية سيراميك بلاك آند ديكر 2000 وات", "Black+Decker Ceramic Heater 2000W", 2199, null, { heater_type: "سيراميك", power_w: "2000" }, "heater-fan:black", "n");

// ---------------------------------------------------------------- Water heaters
p("water-heaters", "ariston", "PRO1-R-50", "سخان كهرباء أريستون برو 1 ار 50 لتر", "Ariston Pro1 R Electric Water Heater 50L", 7999, 8599, { fuel: "كهرباء", capacity_l: "50", power_w: "1500" }, "waterheater:white", "b");
p("water-heaters", "olympic-electric", "HERO-80", "سخان كهرباء أوليمبيك إلكتريك هيرو 80 لتر", "Olympic Electric Hero Electric Water Heater 80L", 8999, null, { fuel: "كهرباء", capacity_l: "80", power_w: "1500" }, "waterheater:white", "");
p("water-heaters", "fresh", "GWH-10N", "سخان غاز فريش 10 لتر غاز طبيعي، فضي", "Fresh Gas Water Heater 10L, Natural Gas", 4999, 5299, { fuel: "غاز طبيعي", capacity_l: "10" }, "waterheater-gas:silver", "f");
p("water-heaters", "unionaire", "GWH-6N", "سخان غاز يونيون إير 6 لتر غاز طبيعي، أبيض", "Unionaire Gas Water Heater 6L, Natural Gas", 4299, null, { fuel: "غاز طبيعي", capacity_l: "6" }, "waterheater-gas:white", "");
p("water-heaters", "olympic-electric", "OMEGA-50", "سخان كهرباء أوليمبيك إلكتريك أوميجا 50 لتر ديجيتال", "Olympic Electric Omega Digital Water Heater 50L", 7499, 7999, { fuel: "كهرباء", capacity_l: "50", power_w: "1500" }, "waterheater:white", "");
p("water-heaters", "ariston", "FAST-R-11", "سخان غاز أريستون فاست 11 لتر غاز طبيعي", "Ariston Fast R Gas Water Heater 11L", 6499, null, { fuel: "غاز طبيعي", capacity_l: "11" }, "waterheater-gas:white", "");

// ---------------------------------------------------------------- Smart TVs
p("smart-tvs", "samsung", "UA55DU7000", "شاشة سامسونج 55 بوصة كريستال UHD 4K سمارت", "Samsung 55\" Crystal UHD 4K Smart TV", 21999, 24999, { screen_in: "55", resolution: "4K UHD", panel: "LED" }, "tv:black", "fb");
p("smart-tvs", "lg", "65QNED80T6A", "شاشة إل جي 65 بوصة QNED 4K سمارت", "LG 65\" QNED 4K Smart TV", 49999, 54999, { screen_in: "65", resolution: "4K UHD", panel: "QNED" }, "tv:black", "f");
p("smart-tvs", "lg", "OLED55B46LA", "شاشة إل جي 55 بوصة OLED B4 4K سمارت", "LG 55\" OLED B4 4K Smart TV", 59999, 64999, { screen_in: "55", resolution: "4K UHD", panel: "OLED" }, "tv:black", "fn");
p("smart-tvs", "samsung", "QA65Q60DAU", "شاشة سامسونج 65 بوصة QLED Q60D 4K سمارت", "Samsung 65\" QLED Q60D 4K Smart TV", 44999, 47999, { screen_in: "65", resolution: "4K UHD", panel: "QLED" }, "tv:black", "b");
p("smart-tvs", "toshiba", "50C350MP", "شاشة توشيبا 50 بوصة 4K سمارت", "Toshiba 50\" 4K Smart TV", 15999, 16999, { screen_in: "50", resolution: "4K UHD", panel: "LED" }, "tv:black", "b");
p("smart-tvs", "sharp", "2T-C43EG1X", "شاشة شارب 43 بوصة فل HD سمارت", "Sharp 43\" Full HD Smart TV", 11499, null, { screen_in: "43", resolution: "Full HD", panel: "LED" }, "tv:black", "");
p("smart-tvs", "fresh", "40MF435G", "شاشة فريش 40 بوصة فل HD سمارت", "Fresh 40\" Full HD Smart TV", 11099, null, { screen_in: "40", resolution: "Full HD", panel: "LED" }, "tv:black", "");
p("smart-tvs", "haier", "H50K75GUX", "شاشة هاير 50 بوصة 4K سمارت جوجل تي في", "Haier 50\" 4K Google TV", 17499, 21999, { screen_in: "50", resolution: "4K UHD", panel: "LED" }, "tv:black", "");

// ---------------------------------------------------------------- Soundbars
p("soundbars", "samsung", "HW-B450", "ساوند بار سامسونج 2.1 قناة 300 وات مع سب ووفر", "Samsung 2.1ch Soundbar 300W with Subwoofer", 7999, 8999, { channels: "2.1", output_w: "300" }, "soundbar:black", "b");
p("soundbars", "lg", "S65Q", "ساوند بار إل جي 3.1 قناة 420 وات", "LG 3.1ch Soundbar 420W", 11999, null, { channels: "3.1", output_w: "420" }, "soundbar:black", "");
p("soundbars", "sony", "HT-S100F", "ساوند بار سوني 2 قناة بلوتوث", "Sony 2ch Soundbar with Bluetooth", 4999, 5499, { channels: "2.0", output_w: "120" }, "soundbar:black", "");

// ---------------------------------------------------------------- Speakers & home theater
p("home-theater", "lg", "XL7S", "سماعة حفلات إل جي XBOOM XL7S بإضاءة", "LG XBOOM XL7S Party Speaker", 15999, 17499, { output_w: "250", type: "سماعة حفلات" }, "speaker:black", "f");
p("home-theater", "sony", "MHC-V13", "نظام صوت سوني MHC-V13 بإضاءة وبلوتوث", "Sony MHC-V13 High Power Audio System", 9999, null, { output_w: "200", type: "نظام صوت" }, "speaker:black", "");
p("home-theater", "samsung", "MX-ST40B", "سماعة سامسونج ساوند تاور MX-ST40B", "Samsung Sound Tower MX-ST40B", 10999, 11999, { output_w: "160", type: "سماعة حفلات" }, "speaker:black", "n");

// ---------------------------------------------------------------- Streaming devices
p("streaming-devices", "xiaomi", "TV-BOX-S-2ND", "شاومي تي في بوكس S الجيل الثاني 4K", "Xiaomi TV Box S (2nd Gen) 4K", 2999, 3299, { resolution: "4K UHD", type: "تي في بوكس" }, "tvbox:black", "b");
p("streaming-devices", "xiaomi", "TV-STICK-4K", "شاومي تي في ستيك 4K", "Xiaomi TV Stick 4K", 1999, null, { resolution: "4K UHD", type: "ستيك" }, "tvbox:black", "");

// ---------------------------------------------------------------- Vacuum cleaners
p("vacuum-cleaners", "bosch", "BGS05A220", "مكنسة بوش سيري 2 بدون كيس 700 وات", "Bosch Series 2 Bagless Vacuum 700W", 5999, 6499, { power_w: "700", bag: "بدون كيس", capacity_l: "1.5" }, "vacuum:navy", "f");
p("vacuum-cleaners", "philips", "XB2140/01", "مكنسة فيليبس 2000 بدون كيس 850 وات", "Philips 2000 Series Bagless Vacuum 850W", 4499, null, { power_w: "850", bag: "بدون كيس", capacity_l: "1.3" }, "vacuum:black", "");
p("vacuum-cleaners", "samsung", "VC20M2510WB", "مكنسة سامسونج 2000 وات بكيس", "Samsung Bagged Vacuum 2000W", 4999, 5499, { power_w: "2000", bag: "بكيس", capacity_l: "2.5" }, "vacuum:black", "b");
p("vacuum-cleaners", "black-decker", "VM1880-B5", "مكنسة بلاك آند ديكر 1800 وات بكيس", "Black+Decker Bagged Vacuum 1800W", 3299, null, { power_w: "1800", bag: "بكيس", capacity_l: "2" }, "vacuum:red", "");
p("vacuum-cleaners", "tornado", "TVC-1600R", "مكنسة تورنيدو 1600 وات بكيس، أحمر", "Tornado Vacuum Cleaner 1600W, Red", 2999, 3299, { power_w: "1600", bag: "بكيس", capacity_l: "2" }, "vacuum:red", "b");

// ---------------------------------------------------------------- Robot vacuums
p("robot-vacuums", "xiaomi", "ROBOT-S10", "مكنسة روبوت شاومي S10 كنس ومسح", "Xiaomi Robot Vacuum S10, Sweep & Mop", 9999, 11499, { type: "كنس ومسح", suction_w: "4000 باسكال" }, "robot:white", "fn");
p("robot-vacuums", "xiaomi", "ROBOT-X20", "مكنسة روبوت شاومي X20 بمحطة تفريغ ذاتي", "Xiaomi Robot Vacuum X20 with Self-empty Station", 18999, null, { type: "كنس ومسح", suction_w: "6000 باسكال" }, "robot:black", "");

// ---------------------------------------------------------------- Irons
p("irons", "philips", "DST7030/26", "مكواة بخار فيليبس سيري 7000 قدرة 2800 وات", "Philips 7000 Series Steam Iron 2800W", 2799, 2999, { power_w: "2800", type: "بخار" }, "iron:navy", "b");
p("irons", "tefal", "FV2845E0", "مكواة بخار تيفال إكسبريس 2400 وات", "Tefal Express Steam Iron 2400W", 1999, null, { power_w: "2400", type: "بخار" }, "iron:red", "");
p("irons", "braun", "SI7062BL", "مكواة بخار براون تكس ستايل 7، 2600 وات", "Braun TexStyle 7 Steam Iron 2600W", 3999, 4299, { power_w: "2600", type: "بخار" }, "iron:navy", "");
p("irons", "black-decker", "X2050-B5", "مكواة بخار بلاك آند ديكر 2200 وات", "Black+Decker Steam Iron 2200W", 1199, null, { power_w: "2200", type: "بخار" }, "iron:white", "");

// ---------------------------------------------------------------- Steam care
p("steam-care", "philips", "PSG3000/20", "مولد بخار فيليبس بيرفكت كير 3000", "Philips PerfectCare 3000 Steam Generator", 7499, 7999, { power_w: "2400", type: "مولد بخار" }, "steamgen:white", "");
p("steam-care", "tefal", "DT2026E0", "مكواة رأسية تيفال 1300 وات", "Tefal Handheld Garment Steamer 1300W", 2499, null, { power_w: "1300", type: "مكواة رأسية" }, "iron:white", "");

// ---------------------------------------------------------------- Sewing machines
p("sewing-machines", "singer", "4423", "ماكينة خياطة سنجر هيفي ديوتي 4423", "Singer Heavy Duty 4423 Sewing Machine", 10999, 11999, { stitches: "23" }, "sewing:white", "");
p("sewing-machines", "singer", "M1505", "ماكينة خياطة سنجر M1505 منزلية", "Singer M1505 Home Sewing Machine", 5499, null, { stitches: "6" }, "sewing:white", "");

// ---------------------------------------------------------------- Hair care
p("hair-care", "philips", "BHD350/13", "سشوار فيليبس 2100 وات بالأيونات", "Philips Hair Dryer 2100W with Ionic Care", 2199, 2399, { power_w: "2100", type: "سشوار" }, "hairdryer:navy", "b");
p("hair-care", "braun", "HD785", "سشوار براون ساتن هير 7 بالأيونات 2000 وات", "Braun Satin Hair 7 Ionic Hair Dryer 2000W", 3499, null, { power_w: "2000", type: "سشوار" }, "hairdryer:black", "");
p("hair-care", "philips", "BHS376/03", "مكواة شعر فيليبس سيري 3000 بالسيراميك", "Philips 3000 Series Ceramic Straightener", 1999, 2199, { type: "مكواة شعر" }, "straightener:black", "");
p("hair-care", "braun", "ST780", "مكواة شعر براون ساتن هير 7 بالبخار", "Braun Satin Hair 7 SensoCare Straightener", 3299, null, { type: "مكواة شعر" }, "straightener:black", "n");

// ---------------------------------------------------------------- Shavers & trimmers
p("shavers-trimmers", "philips", "QP2724/20", "ماكينة فيليبس ون بليد للحلاقة والتشذيب", "Philips OneBlade Trimmer & Shaver QP2724", 1999, 2199, { type: "تشذيب وحلاقة" }, "grooming:black", "b");
p("shavers-trimmers", "braun", "51-B1000S", "ماكينة حلاقة براون سيري 5 مقاومة للماء", "Braun Series 5 Wet & Dry Shaver", 4999, 5499, { type: "ماكينة حلاقة" }, "grooming:navy", "");
p("shavers-trimmers", "philips", "HC3505/15", "ماكينة قص شعر فيليبس سيري 3000", "Philips Series 3000 Hair Clipper", 1499, null, { type: "قص شعر" }, "grooming:black", "");
p("shavers-trimmers", "panasonic", "ER-GB80", "ماكينة تشذيب باناسونيك ER-GB80 للذقن والجسم", "Panasonic ER-GB80 Beard & Body Trimmer", 2799, null, { type: "تشذيب" }, "grooming:black", "");
p("shavers-trimmers", "braun", "MGK3220", "طقم تشذيب براون 6 في 1", "Braun 6-in-1 All-in-One Trimmer MGK3220", 1899, 2099, { type: "تشذيب متعدد" }, "grooming:black", "");

// ---------------------------------------------------------------- Epilators
p("epilators", "braun", "SES9-010", "جهاز إزالة الشعر براون سيلك إيبيل 9", "Braun Silk-épil 9 Epilator", 6999, 7499, { type: "مبلل وجاف" }, "grooming:white", "f");
p("epilators", "philips", "BRE225/00", "جهاز إزالة الشعر فيليبس ساتينيل إيسنشيال", "Philips Satinelle Essential Epilator", 1999, null, { type: "جاف" }, "grooming:white", "");

// ---------------------------------------------------------------- Serving sets (Ashour selection — no brand)
p("serving-sets", null, "ASH-TRY-03", "طقم صواني تقديم خشب بإطار ذهبي، 3 قطع", "Wooden Serving Trays with Gold Frame, 3 pcs", 1450, 1690, { pieces: "3", material: "خشب ومعدن ذهبي" }, "tray:wood", "fb");
p("serving-sets", null, "ASH-NUT-04", "طبق مكسرات خشب 4 أقسام بمقبض كريستال", "Wooden Nut Server, 4 Sections, Crystal Knob", 650, null, { pieces: "1", material: "خشب طبيعي" }, "nutbowl:wood", "b");
p("serving-sets", null, "ASH-CUP-12", "طقم فناجين قهوة تركي بحواف ذهبية، 12 قطعة", "Turkish Coffee Cup Set with Gold Rims, 12 pcs", 890, 990, { pieces: "12", material: "بورسلين" }, "cups:gold", "");
p("serving-sets", null, "ASH-BEE-01", "علبة عسل وسكر ذهبي على شكل نحلة", "Gold Bee Honey & Sugar Jar", 450, null, { pieces: "1", material: "زجاج ومعدن ذهبي" }, "beejar:gold", "n");

// ---------------------------------------------------------------- Cookware
p("cookware", "tefal", "L1599102", "طقم حلل تيفال إنجينيو 10 قطع بمقبض قابل للفك", "Tefal Ingenio Cookware Set, 10 pcs", 7499, 7999, { pieces: "10", material: "ألومنيوم تيفلون" }, "cookware:black", "f");
p("cookware", "zahran", "ZG-10", "طقم حلل زهران جرانيت 10 قطع", "Zahran Granite Cookware Set, 10 pcs", 4999, 5499, { pieces: "10", material: "جرانيت" }, "cookware:cream", "b");
p("cookware", "tefal", "C6200652", "طاسة تيفال إكسبيرتيز 28 سم", "Tefal Expertise Frying Pan 28cm", 1499, null, { pieces: "1", material: "تيتانيوم" }, "pan:black", "");

// ---------------------------------------------------------------- Kitchen tools
p("kitchen-tools", null, "ASH-SIL-06", "طقم أدوات سيليكون 6 قطع مع حامل", "Silicone Kitchen Utensil Set, 6 pcs with Holder", 520, 590, { pieces: "6", material: "سيليكون وخشب" }, "utensils:gray", "b");
p("kitchen-tools", null, "ASH-WSK-04", "طقم مضارب بيض استانلس بمقابض خشب، 4 قطع", "Stainless Whisk Set with Wooden Handles, 4 pcs", 290, null, { pieces: "4", material: "استانلس وخشب" }, "whisks:wood", "");
p("kitchen-tools", "tefal", "K232S574", "طقم سكاكين تيفال آيس فورس 5 قطع", "Tefal Ice Force Knife Set, 5 pcs", 1899, 2099, { pieces: "5", material: "استانلس" }, "knives:black", "");

export const products = P;
