import { z } from "zod";

export const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة",
  "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط",
  "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء",
] as const;

/** Egyptian mobile: 010/011/012/015 + 8 digits, optional +20 / 20 prefix. Mirrors place_order(). */
export const EG_PHONE = /^(\+?20)?0?1[0125][0-9]{8}$/;

export const normalizePhone = (v: string) =>
  v
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^0-9+]/g, "");

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine((v) => EG_PHONE.test(v), "رقم الموبايل لازم يكون رقم مصري صحيح (مثال: 01012345678)");

export const checkoutSchema = z.object({
  full_name: z.string().trim().min(3, "اكتب الاسم بالكامل").max(80),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("البريد الإلكتروني غير صحيح")]).optional(),
  governorate: z.enum(GOVERNORATES, { message: "اختار المحافظة" }),
  city: z.string().trim().min(2, "اكتب المدينة أو المنطقة").max(60),
  street: z.string().trim().min(3, "اكتب العنوان بالتفصيل").max(160),
  building: z.string().trim().max(40).optional(),
  floor: z.string().trim().max(20).optional(),
  address_notes: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(500).optional(),
  payment_method: z.enum(["cod", "card_on_delivery", "online_card", "instapay"]),
  coupon_code: z.string().trim().max(30).optional(),
  save_address: z.boolean().optional(),
});
export type CheckoutInput = z.input<typeof checkoutSchema>;

export const addressSchema = z.object({
  label: z.string().trim().min(2, "اسم العنوان قصير").max(30),
  full_name: z.string().trim().min(3, "اكتب الاسم بالكامل").max(80),
  phone: phoneSchema,
  governorate: z.enum(GOVERNORATES, { message: "اختار المحافظة" }),
  city: z.string().trim().min(2, "اكتب المدينة").max(60),
  street: z.string().trim().min(3, "اكتب العنوان").max(160),
  building: z.string().trim().max(40).optional(),
  floor: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(200).optional(),
  is_default: z.boolean().optional(),
});
export type AddressInput = z.input<typeof addressSchema>;

export const ORDER_ERRORS: Record<string, string> = {
  INVALID_NAME: "اكتب الاسم بالكامل",
  INVALID_PHONE: "رقم الموبايل غير صحيح",
  INVALID_ADDRESS: "من فضلك اكتب العنوان والمحافظة",
  PAYMENT_METHOD_UNAVAILABLE: "طريقة الدفع دي مش متاحة حاليًا",
  EMPTY_CART: "السلة فاضية",
  TOO_MANY_ITEMS: "عدد المنتجات كبير — تواصل معنا لطلبات الجملة",
  PRODUCT_UNAVAILABLE: "منتج في السلة لم يعد متاحًا — راجع السلة",
  OUT_OF_STOCK: "الكمية المطلوبة من أحد المنتجات غير متوفرة حاليًا — قلل الكمية أو احذف المنتج",
};

export function orderErrorMessage(raw: string | undefined) {
  if (!raw) return "حصلت مشكلة أثناء تسجيل الطلب، حاول تاني";
  const key = Object.keys(ORDER_ERRORS).find((k) => raw.includes(k));
  return key ? ORDER_ERRORS[key] : "حصلت مشكلة أثناء تسجيل الطلب، حاول تاني";
}
