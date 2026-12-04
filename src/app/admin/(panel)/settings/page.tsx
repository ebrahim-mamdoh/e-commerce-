import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageHeader } from "@/components/admin/ui";
import { AdminOnly } from "@/components/admin/admin-only";
import { getStaffContext } from "@/lib/admin";

export const metadata: Metadata = { title: "الإعدادات" };
export const dynamic = "force-dynamic";

export default async function AdminSettings() {
  const ctx = await getStaffContext();
  if (ctx?.role !== "admin") return <AdminOnly />;
  const { supabase } = ctx;
  const { data: s } = await supabase.from("store_settings").select("*").eq("id", 1).single();
  const str = (x: unknown) => (x == null ? "" : String(x));
  const social = (s?.social ?? {}) as Record<string, string>;
  const pm = (s?.payment_methods ?? {}) as Record<string, boolean>;
  return (
    <div>
      <PageHeader title="إعدادات المتجر" description="متاحة للمدير فقط." />
      <SettingsForm
        initial={{
          store_name: str(s?.store_name),
          legal_name: str(s?.legal_name),
          tagline: str(s?.tagline),
          email: str(s?.email),
          phone: str(s?.phone),
          whatsapp: str(s?.whatsapp),
          address: str(s?.address),
          map_url: str(s?.map_url),
          working_hours: str(s?.working_hours),
          social: { facebook: str(social.facebook), instagram: str(social.instagram), tiktok: str(social.tiktok), youtube: str(social.youtube) },
          default_shipping_fee: Number(s?.default_shipping_fee ?? 0),
          free_shipping_threshold: s?.free_shipping_threshold == null ? null : Number(s.free_shipping_threshold),
          delivery_note: str(s?.delivery_note),
          announcement: str(s?.announcement),
          footer_about: str(s?.footer_about),
          payment_methods: { cod: pm.cod ?? true, card_on_delivery: pm.card_on_delivery ?? false },
          demo_mode: Boolean(s?.demo_mode),
        }}
      />
    </div>
  );
}
