import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { Stat } from "@/components/ui/stat";
import { SurfAreaChart } from "@/components/charts/area-chart";
import { getTokenTokenomics } from "@/lib/surf";
import type { ProjectDetail } from "@/lib/surf-types";
import { formatDate, formatNumber, formatUSD } from "@/lib/utils";

export function TokenomicsPanel({
  symbol,
  detail,
}: {
  symbol: string;
  detail: ProjectDetail | null;
}) {
  const tk = detail?.tokenomics;
  const info = detail?.token_info;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Supply snapshot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Stat
            label="Circulating"
            value={
              tk?.circulating_supply !== undefined
                ? formatNumber(tk.circulating_supply, { compact: true, decimals: 1 })
                : "—"
            }
          />
          <Stat
            label="Total"
            value={
              tk?.total_supply !== undefined
                ? formatNumber(tk.total_supply, { compact: true, decimals: 1 })
                : "—"
            }
          />
          <Stat
            label="Max"
            value={
              info?.max_supply
                ? formatNumber(info.max_supply, { compact: true, decimals: 1 })
                : "Uncapped"
            }
          />
          <Stat label="Market Cap" value={formatUSD(tk?.market_cap_usd, { compact: true })} />
          <Stat label="FDV" value={formatUSD(tk?.fdv, { compact: true })} />
          {tk?.fdv && tk?.market_cap_usd ? (
            <Stat
              label="MC / FDV"
              value={(tk.market_cap_usd / tk.fdv).toFixed(3)}
              sublabel="Higher = more supply already in circulation"
            />
          ) : null}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Unlock schedule</CardTitle>
        </CardHeader>
        <CardContent className="p-2 sm:p-4">
          <Suspense fallback={<Skeleton className="h-[260px] w-full rounded" />}>
            <UnlockChart symbol={symbol} />
          </Suspense>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Allocation breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-32 rounded" />}>
            <AllocationBreakdown symbol={symbol} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

async function UnlockChart({ symbol }: { symbol: string }) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || res.data.length === 0) {
    return (
      <Empty
        title="No unlock schedule"
        description={
          !res.ok
            ? res.error
            : "This token may have no scheduled unlocks (e.g. fixed supply already circulating)."
        }
      />
    );
  }
  const data = res.data
    .map((p) => ({ ts: p.timestamp, value: p.unlock_amount }))
    .sort((a, b) => a.ts - b.ts);
  return <SurfAreaChart data={data} formatY="compact" height={260} color="hsl(var(--chart-4))" />;
}

async function AllocationBreakdown({ symbol }: { symbol: string }) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || res.data.length === 0) {
    return <Empty title="No allocation data" />;
  }
  const latest = res.data[res.data.length - 1];
  if (!latest?.allocations || latest.allocations.length === 0) {
    return <Empty title="No allocation data" />;
  }
  const total = latest.allocations.reduce((sum, a) => sum + a.amount, 0);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-muted-foreground">
          Latest snapshot · {formatDate(latest.timestamp)}
        </span>
        <span className="font-mono text-xs tabular-nums">
          Total {formatNumber(total, { compact: true, decimals: 2 })}
        </span>
      </div>
      <div className="space-y-2">
        {latest.allocations.map((a) => {
          const pct = (a.amount / total) * 100;
          return (
            <div key={a.name}>
              <div className="flex items-center justify-between text-xs">
                <span>{a.name}</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {formatNumber(a.amount, { compact: true, decimals: 2 })} · {pct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-gradient-to-r from-primary to-cyan-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
