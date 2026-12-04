import { redirect } from "next/navigation";
import { AccountNav } from "@/components/account/account-nav";
import { Breadcrumbs } from "@/components/ui/section";
import { createClient } from "@/lib/supabase/server";

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?next=/account");
  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", data.user.id).maybeSingle();

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: "حسابي", href: "/account" }]} />
      <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <AccountNav name={profile?.full_name || data.user.email || ""} isStaff={profile?.role === "staff" || profile?.role === "admin"} />
        <div>{children}</div>
      </div>
    </div>
  );
}
