import { redirect } from "next/navigation";
import { OverviewDashboard, type MonitoredAccount } from "@/components/overview-dashboard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || !["admin", "user"].includes(profile.role)) {
    redirect("/login?access=pending");
  }

  const [accountsResult, compoundTokensResult, underlyingTokensResult] = await Promise.all([
    supabase
      .from("users")
      .select("id,address,liquidity,profitability,pairid,blockupdated", { count: "exact" })
      .order("profitability", { ascending: false })
      .limit(100),
    supabase.from("ctokens").select("id", { count: "exact", head: true }),
    supabase.from("utokens").select("id", { count: "exact", head: true }),
  ]);

  const accounts = (accountsResult.data ?? []) as MonitoredAccount[];
  const tokenCount = (compoundTokensResult.count ?? 0) + (underlyingTokensResult.count ?? 0);

  return (
    <OverviewDashboard
      email={user.email ?? "Approved account"}
      accounts={accounts}
      accountCount={accountsResult.count ?? 0}
      tokenCount={tokenCount}
      loadError={Boolean(accountsResult.error || compoundTokensResult.error || underlyingTokensResult.error)}
    />
  );
}
