import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/lib/types";

export const ORDER_STATUS: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "قيد المراجعة", className: "bg-warning-100 text-warning-600" },
  confirmed: { label: "تم التأكيد", className: "bg-navy-100 text-navy-700" },
  processing: { label: "جاري التجهيز", className: "bg-navy-100 text-navy-700" },
  shipped: { label: "في الطريق", className: "bg-gold-100 text-gold-800" },
  delivered: { label: "تم التوصيل", className: "bg-success-100 text-success-600" },
  cancelled: { label: "ملغي", className: "bg-ink-100 text-ink-500" },
  returned: { label: "مرتجع", className: "bg-festival-100 text-festival-700" },
};

export const ORDER_FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export const PAYMENT_METHOD: Record<PaymentMethod, string> = {
  cod: "كاش عند الاستلام",
  card_on_delivery: "كارت عند الاستلام",
  online_card: "كارت أونلاين",
  instapay: "إنستاباي / محفظة",
};

export const PAYMENT_STATUS: Record<PaymentStatus, string> = {
  unpaid: "غير مدفوع",
  paid: "مدفوع",
  refunded: "مسترد",
};

export function addressLine(a: { governorate?: string; city?: string; street?: string; building?: string; floor?: string; notes?: string } | null | undefined) {
  if (!a) return "";
  return [a.street, a.building && `عمارة ${a.building}`, a.floor && `دور/شقة ${a.floor}`, a.city, a.governorate].filter(Boolean).join("، ");
}
