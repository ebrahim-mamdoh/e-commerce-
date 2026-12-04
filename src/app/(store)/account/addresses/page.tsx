import type { Metadata } from "next";
import { AddressBook } from "@/components/account/address-book";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "عناويني", robots: { index: false } };

export default async function AddressesPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data } = await supabase.from("addresses").select("*").eq("user_id", auth.user!.id).order("is_default", { ascending: false }).order("created_at");
  return <AddressBook addresses={data ?? []} />;
}
