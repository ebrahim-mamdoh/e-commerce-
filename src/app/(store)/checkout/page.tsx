import type { Metadata } from "next";
import { CheckoutForm, type CheckoutDefaults } from "@/components/cart/checkout-form";
import { Breadcrumbs } from "@/components/ui/section";
import { getSettings } from "@/lib/data/catalog";
import { createClient } from "@/lib/supabase/server";
import { GOVERNORATES } from "@/lib/validation";

export const metadata: Metadata = { title: "إتمام الطلب", robots: { index: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  let defaults: CheckoutDefaults = {};

  if (auth.user) {
    const [{ data: profile }, { data: address }] = await Promise.all([
      supabase.from("profiles").select("full_name, phone, email").eq("id", auth.user.id).maybeSingle(),
      supabase.from("addresses").select("*").eq("user_id", auth.user.id).order("is_default", { ascending: false }).limit(1).maybeSingle(),
    ]);
    const gov = address?.governorate as (typeof GOVERNORATES)[number] | undefined;
    defaults = {
      full_name: address?.full_name ?? profile?.full_name ?? "",
      phone: address?.phone ?? profile?.phone ?? "",
      email: profile?.email ?? auth.user.email ?? "",
      governorate: gov && GOVERNORATES.includes(gov) ? gov : undefined,
      city: address?.city ?? "",
      street: address?.street ?? "",
      building: address?.building ?? "",
      floor: address?.floor ?? "",
    };
  }

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "سلة التسوق", href: "/cart" }, { label: "إتمام الطلب" }]} />
      <h1 className="mb-5 text-2xl font-bold sm:text-[28px]">إتمام الطلب</h1>
      <CheckoutForm
        paymentMethods={settings.payment_methods}
        shippingFee={settings.default_shipping_fee}
        freeThreshold={settings.free_shipping_threshold}
        demoMode={settings.demo_mode}
        defaults={defaults}
        signedIn={Boolean(auth.user)}
      />
    </div>
  );
}
