import Link from "next/link";
import { Activity, ArrowDownRight, ArrowUpRight, Database, Layers3, LogOut, ShieldCheck, WalletCards } from "lucide-react";

export type MonitoredAccount = {
  id: number;
  address: string;
  liquidity: string | number;
  profitability: string | number;
  pairid: number | null;
  blockupdated: number | null;
};

type OverviewDashboardProps = {
  email: string;
  accounts: MonitoredAccount[];
  accountCount: number;
  tokenCount: number;
  loadError: boolean;
};

function numberValue(value: string | number) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDbValue(value: string | number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(numberValue(value));
}

export function OverviewDashboard({ email, accounts, accountCount, tokenCount, loadError }: OverviewDashboardProps) {
  const profitableCount = accounts.filter((account) => numberValue(account.profitability) > 0).length;
  const totalProfitability = accounts.reduce((total, account) => total + numberValue(account.profitability), 0);

  return (
    <main className="min-h-svh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-card px-5 py-5 lg:sticky lg:top-0 lg:h-svh lg:border-b-0 lg:border-r lg:px-4">
        <Link href="/overview" className="flex items-center gap-3 rounded-xl px-2 py-1">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">N</span>
          <span><span className="block font-semibold tracking-tight">Nantucket</span><span className="text-xs text-muted-foreground">Private operations</span></span>
        </Link>
        <nav aria-label="Main navigation" className="mt-7 flex gap-2 overflow-x-auto lg:flex-col">
          <a href="#overview" className="flex shrink-0 items-center gap-3 rounded-lg bg-secondary px-3 py-2.5 text-sm font-medium"><Activity aria-hidden="true" size={18} />Overview</a>
          <a href="#accounts" className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"><WalletCards aria-hidden="true" size={18} />Monitored accounts</a>
          <a href="#tokens" className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"><Layers3 aria-hidden="true" size={18} />Token registry</a>
          <a href="#security" className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"><ShieldCheck aria-hidden="true" size={18} />Access status</a>
        </nav>
        <div className="mt-8 hidden rounded-xl border border-border bg-background p-4 lg:block">
          <div className="flex items-center gap-2 text-sm font-medium"><Database size={16} className="text-primary" />Database connected</div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Live read-only data from Supabase. No sample metrics are shown.</p>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4 lg:absolute lg:inset-x-4 lg:bottom-4">
          <div className="min-w-0"><p className="truncate text-xs font-medium">{email}</p><p className="mt-1 text-xs text-muted-foreground">Approved profile</p></div>
          <form action="/auth/signout" method="post">
            <button aria-label="Sign out" title="Sign out" className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"><LogOut size={17} /></button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <section id="overview" aria-labelledby="overview-title" className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Operations</p><h1 id="overview-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Overview</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">A live read-only view of the Nantucket data currently available in Supabase.</p></div>
            <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-primary" aria-hidden="true" />Database session active</div>
          </div>

          {loadError && <div className="mt-6 rounded-xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground" role="status">Some Supabase queries could not be completed. The values below include only the results that loaded successfully.</div>}

          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Monitored accounts" value={accountCount.toLocaleString()} detail="Rows in the connected users table" icon={<WalletCards size={18} />} />
            <MetricCard label="Positive profitability" value={profitableCount.toLocaleString()} detail="Among the latest loaded accounts" icon={<ArrowUpRight size={18} />} />
            <MetricCard label="Profitability total" value={formatDbValue(totalProfitability)} detail="Database units; source does not specify a currency" icon={<ArrowDownRight size={18} />} />
            <MetricCard label="Registered tokens" value={tokenCount.toLocaleString()} detail="Compound and underlying token rows" icon={<Layers3 size={18} />} />
          </div>

          <section id="accounts" aria-labelledby="accounts-title" className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-5 sm:px-6">
              <div><h2 id="accounts-title" className="font-semibold tracking-tight">Monitored accounts</h2><p className="mt-1 text-sm text-muted-foreground">Sorted by reported profitability, directly from Supabase.</p></div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">{accounts.length} loaded</span>
            </div>
            {accounts.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-background/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-medium sm:px-6">Account</th><th className="px-5 py-3 font-medium">Profitability</th><th className="px-5 py-3 font-medium">Liquidity</th><th className="px-5 py-3 font-medium">Pair ID</th><th className="px-5 py-3 font-medium">Updated block</th></tr></thead>
                  <tbody className="divide-y divide-border">
                    {accounts.map((account) => <tr key={account.id} className="transition hover:bg-secondary/40"><td className="max-w-64 truncate px-5 py-4 font-mono text-xs sm:px-6" title={account.address}>{account.address.trim()}</td><td className="px-5 py-4 font-medium tabular-nums">{formatDbValue(account.profitability)}</td><td className="px-5 py-4 tabular-nums text-muted-foreground">{formatDbValue(account.liquidity)}</td><td className="px-5 py-4 tabular-nums text-muted-foreground">{account.pairid ?? "—"}</td><td className="px-5 py-4 tabular-nums text-muted-foreground">{account.blockupdated ?? "—"}</td></tr>)}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-6 py-12 text-center"><p className="font-medium">No monitored accounts available</p><p className="mt-2 text-sm text-muted-foreground">The connected table returned no rows for this approved profile.</p></div>
            )}
          </section>

          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <section id="tokens" className="rounded-2xl border border-border bg-card p-5 sm:p-6"><h2 className="font-semibold">Data coverage</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">The connected schema includes monitored account and token reference data. It does not currently provide a transaction history or worker-health feed to this dashboard.</p></section>
            <section id="security" className="rounded-2xl border border-border bg-card p-5 sm:p-6"><h2 className="font-semibold">Execution controls</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">This dashboard is read-only. It does not submit, retry, or sign blockchain transactions, and it never reads wallet secrets.</p></section>
          </div>
        </section>
      </div>
    </main>
  );
}

function MetricCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: React.ReactNode }) {
  return <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{label}</p><span className="text-primary" aria-hidden="true">{icon}</span></div><p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums">{value}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p></article>;
}
