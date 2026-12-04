import { describe, expect, it } from "vitest";
import { addressSchema, checkoutSchema, normalizePhone, orderErrorMessage, phoneSchema } from "@/lib/validation";

describe("phone validation", () => {
  it("normalises Arabic-Indic digits and separators", () => {
    expect(normalizePhone("٠١٠ ١٢٣٤ ٥٦٧٨")).toBe("01012345678");
    expect(normalizePhone("+20 100-123-4567")).toBe("+201001234567");
  });

  it.each(["01012345678", "01112345678", "01212345678", "01512345678", "+201012345678", "٠١٢٣٤٥٦٧٨٩٠"])("accepts %s", (v) => {
    expect(phoneSchema.safeParse(v).success).toBe(true);
  });

  it.each(["0101234567", "01312345678", "02123456789", "abc", ""])("rejects %s", (v) => {
    expect(phoneSchema.safeParse(v).success).toBe(false);
  });
});

describe("checkout schema", () => {
  const valid = { full_name: "أحمد محمد", phone: "01012345678", email: "", governorate: "القاهرة", city: "مدينة نصر", street: "شارع عباس العقاد", payment_method: "cod" };

  it("accepts a complete COD order", () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an unknown governorate and a bad email", () => {
    expect(checkoutSchema.safeParse({ ...valid, governorate: "باريس" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("requires a name and street", () => {
    const r = checkoutSchema.safeParse({ ...valid, full_name: "أ", street: "" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(["full_name", "street"]);
  });

  it("validates saved addresses the same way", () => {
    expect(addressSchema.safeParse({ label: "المنزل", full_name: "منى علي", phone: "01112345678", governorate: "الجيزة", city: "الدقي", street: "شارع التحرير" }).success).toBe(true);
  });
});

describe("orderErrorMessage", () => {
  it("maps database error codes to Arabic messages", () => {
    expect(orderErrorMessage("ERROR: OUT_OF_STOCK")).toContain("غير متوفرة");
    expect(orderErrorMessage("PAYMENT_METHOD_UNAVAILABLE")).toContain("مش متاحة");
    expect(orderErrorMessage(undefined)).toContain("حاول تاني");
    expect(orderErrorMessage("something else")).toContain("حاول تاني");
  });
});
