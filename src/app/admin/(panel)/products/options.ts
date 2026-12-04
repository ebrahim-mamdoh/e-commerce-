import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Category (grouped by department) and brand options for admin pickers. */
export async function getCatalogOptions(supabase: SupabaseClient) {
  const [{ data: cats }, { data: brands }] = await Promise.all([
    supabase.from("categories").select("id, name_ar, parent_id, sort_order").order("sort_order"),
    supabase.from("brands").select("id, name, name_ar").order("name"),
  ]);
  const all = cats ?? [];
  const byId = new Map(all.map((c) => [c.id, c]));
  const categories = all
    .map((c) => ({ id: c.id as string, label: c.name_ar as string, group: c.parent_id ? (byId.get(c.parent_id)?.name_ar as string) : "" }))
    .sort((a, b) => a.group.localeCompare(b.group, "ar"));
  return {
    categories,
    brands: (brands ?? []).map((b) => ({ id: b.id as string, label: b.name_ar ? `${b.name} — ${b.name_ar}` : (b.name as string) })),
  };
}
