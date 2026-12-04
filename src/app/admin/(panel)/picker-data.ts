import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PickerProduct } from "@/components/admin/pickers";

export async function getPickerProducts(supabase: SupabaseClient): Promise<PickerProduct[]> {
  const { data } = await supabase.from("products").select("id, name_ar, sku, category:categories(name_ar)").neq("status", "archived").order("name_ar").limit(1000);
  return (data ?? []).map((p) => ({ id: p.id, name_ar: p.name_ar, sku: p.sku, category: (p.category as unknown as { name_ar: string } | null)?.name_ar ?? "" }));
}
