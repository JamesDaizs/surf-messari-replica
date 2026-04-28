import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { Stat } from "@/components/ui/stat";
import {
  getMarketRanking,
  getFearGreed,
  getETFFlows,
  getDefiRanking,
} from "@/lib/surf";
import {
  formatNumber,
  formatPct,
  formatUSD,
  formatDate,
} from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Top crypto markets, fear & greed index, ETF flows, and DeFi protocol rankings — all powered by the Surf API.",
};

export default function MarketsPage() {
  return (
    <div className="space-y-6 pt-6 md:pt-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Markets</h1>
        <p className="text-sm text-muted-foreground">
          Top tokens by market cap, sentiment, ETF flows, and DeFi protocols.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Suspense fallback={<Skeleton className="h-40 rounded-xl" />}>
          <FearGreedCard />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-40 rounded-xl lg:col-span-2" />}>
          <EtfCard />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Suspense
          fallback={
            <Card className="lg:col-span-2">
              <Skeleton className="h-[640px] rounded-xl" />
            </Card>
          }
        >
          <RankingCard />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-[640px] rounded-xl" />}>
          <DefiCard />
        </Suspense>
      </div>
    </div>
  );
}

async function FearGreedCard() {
  const res = await getFearGreed();
  if (!res.ok || res.data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fear &amp; Greed</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty title="No data" description={!res.ok ? res.error : undefined} />
        </CardContent>
      </Card>
    );
  }
  const sorted = res.data.slice().sort((a, b) => b.timestamp - a.timestamp);
  const latest = sorted[0];
  const yesterday = sorted[1];
  const week = sorted.find((p) => latest.timestamp - p.timestamp >= 6 * 86400);
  const value = latest.value;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Fear &amp; Greed</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between">
          <Stat
            label={latest.classification ?? "Index"}
            value={value}
            valueClassName="text-4xl"
            sublabel={`as of ${formatDate(latest.timestamp)}`}
          />
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Extreme fear</span>
            <span>Neutral</span>
            <span>Extreme greed</span>
          </div>
        </div>
        <div className="flex gap-6 pt-1">
          <Stat
            label="Yesterday"
            value={yesterday?.value ?? "—"}
            sublabel={yesterday?.classification ?? ""}
          />
          <Stat
            label="7d ago"
            value={week?.value ?? "—"}
            sublabel={week?.classification ?? ""}
          />
        </div>
      </CardContent>
    </Card>
  );
}

async function EtfCard() {
  const [btcRes, ethRes] = await Promise.all([
    getETFFlows("BTC"),
    getETFFlows("ETH"),
  ]);
  function summarize(items: typeof btcRes) {
    if (!items.ok || items.data.length === 0) return null;
    const sorted = items.data.slice().sort((a, b) => b.timestamp - a.timestamp);
    const latest = sorted[0];
    const total =
      latest?.total_flow_usd ??
      latest?.etfs?.reduce((s, r) => s + (r.flow_usd ?? 0), 0) ??
      0;
    const top =
      latest?.etfs?.slice().sort((a, b) => Math.abs(b.flow_usd) - Math.abs(a.flow_usd)).slice(0, 3) ??
      [];
    return { ts: latest?.timestamp ?? 0, total, top };
  }
  const btc = summarize(btcRes);
  const eth = summarize(ethRes);
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>ETF flows</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {[
          { label: "BTC", data: btc },
          { label: "ETH", data: eth },
        ].map((row) => (
          <div key={row.label} className="space-y-3">
            <div className="flex items-baseline justify-between">
              <Stat
                label={`${row.label} net flow`}
                value={
                  row.data
                    ? formatUSD(row.data.total, { compact: true })
                    : "—"
                }
                valueClassName={
                  row.data && row.data.total >= 0
                    ? "text-emerald-400 text-2xl"
                    : "text-red-400 text-2xl"
                }
                sublabel={row.data?.ts ? formatDate(row.data.ts) : undefined}
              />
            </div>
            {row.data?.top.length ? (
              <ul className="space-y-1.5">
                {row.data.top.map((etf) => (
                  <li
                    key={etf.ticker}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-mono">{etf.ticker}</span>
                    <span
                      className={`font-mono tabular-nums ${etf.flow_usd >= 0 ? "text-emerald-400" : "text-red-400"}`}
                    >
                      {formatUSD(etf.flow_usd, { compact: true })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No flows" />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

async function RankingCard() {
  const res = await getMarketRanking(50);
  if (!res.ok || res.data.length === 0) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Top tokens</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty title="No ranking data" description={!res.ok ? res.error : undefined} />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Top {res.data.length} tokens</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[640px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-2">#</th>
                <th className="px-4 py-2">Token</th>
                <th className="px-4 py-2 text-right">Price</th>
                <th className="px-4 py-2 text-right">24h</th>
                <th className="px-4 py-2 text-right">Mkt Cap</th>
                <th className="px-4 py-2 text-right">Volume</th>
              </tr>
            </thead>
            <tbody>
              {res.data.map((c) => (
                <tr key={c.symbol + c.rank} className="border-b border-border/50 last:border-0">
                  <td className="px-4 py-2 text-xs text-muted-foreground tabular-nums">
                    {c.rank}
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/asset/${c.symbol}`}
                      className="flex items-center gap-2 hover:text-primary"
                    >
                      {c.image ? (
                        <img
                          src={c.image}
                          alt=""
                          className="h-5 w-5 rounded-full bg-muted"
                        />
                      ) : (
                        <div className="h-5 w-5 rounded-full bg-muted" />
                      )}
                      <div className="flex flex-col leading-tight">
                        <span className="text-sm font-medium">{c.symbol}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {c.name}
                        </span>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                    {formatUSD(c.price_usd)}
                  </td>
                  <td
                    className={`px-4 py-2 text-right font-mono text-xs tabular-nums ${c.change_24h_pct >= 0 ? "text-emerald-400" : "text-red-400"}`}
                  >
                    {formatPct(c.change_24h_pct)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                    {formatUSD(c.market_cap_usd, { compact: true })}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                    {c.volume_24h_usd
                      ? formatUSD(c.volume_24h_usd, { compact: true })
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

async function DefiCard() {
  const res = await getDefiRanking("tvl", 30);
  if (!res.ok || res.data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top DeFi protocols</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty title="No DeFi data" />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top DeFi protocols</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[640px] overflow-auto">
          <ul className="divide-y divide-border/50">
            {res.data.map((p, i) => (
              <li key={`${p.name}-${i}`} className="flex items-center gap-3 px-5 py-3">
                <span className="w-5 text-right font-mono text-[10px] text-muted-foreground tabular-nums">
                  {i + 1}
                </span>
                {p.logo_url ? (
                  <img
                    src={p.logo_url}
                    alt=""
                    className="h-7 w-7 rounded-md bg-muted"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-md bg-muted" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="truncate text-sm font-medium">{p.name}</div>
                  {p.users ? (
                    <div className="text-[10px] text-muted-foreground">
                      {formatNumber(p.users, { decimals: 0 })} users
                    </div>
                  ) : null}
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-semibold tabular-nums">
                    {formatUSD(p.tvl, { compact: true })}
                  </div>
                  {p.fees ? (
                    <div className="text-[10px] text-muted-foreground">
                      {formatUSD(p.fees, { compact: true })} fees
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
