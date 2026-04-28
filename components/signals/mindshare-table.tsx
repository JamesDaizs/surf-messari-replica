import Link from "next/link";
import { getSocialRanking, getMarketRanking } from "@/lib/surf";
import type { MindshareTopProject, MarketTopCoin } from "@/lib/surf-types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { formatUSD, formatPct } from "@/lib/utils";

// Valid API time ranges
const RANGE_TO_API: Record<string, "24h" | "48h" | "7d" | "30d"> = {
  "1D": "24h",
  "1W": "7d",
  "1M": "30d",
  "3M": "30d",
  "6M": "30d",
};

// Sector label → API tag param
const SECTOR_TO_TAG: Record<string, string | undefined> = {
  All: undefined,
  "Layer 1": "l1",
  "Layer 2": "l2",
  DeFi: "dex",
  Meme: "meme",
  GameFi: "gamefi",
  NFT: "nft",
  AI: "data",
  DePIN: "data",
  Prediction: "prediction",
  RWA: "rwa",
};

function SentimentBadge({ sentiment, score }: { sentiment?: string; score?: number }) {
  if (!sentiment) return <span className="text-muted-foreground">—</span>;
  const isPos = sentiment === "positive";
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
        isPos
          ? "bg-emerald-500/10 text-emerald-400"
          : "bg-red-500/10 text-red-400",
      ].join(" ")}
    >
      {isPos ? "▲" : "▼"} {sentiment}
      {score !== undefined && (
        <span className="opacity-60">({score >= 0 ? "+" : ""}{score.toFixed(2)})</span>
      )}
    </span>
  );
}

interface Props {
  range: string;
  sector: string;
}

export async function MindshareTable({ range, sector }: Props) {
  const apiRange = RANGE_TO_API[range] ?? "7d";
  const tag = SECTOR_TO_TAG[sector];

  const [socialRes, marketRes] = await Promise.all([
    getSocialRanking(50, apiRange, tag),
    getMarketRanking(100, "market_cap"),
  ]);

  if (!socialRes.ok || !socialRes.data?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Assets by Mindshare</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty
            title="No signal data"
            description={!socialRes.ok ? socialRes.error : "No data for this filter."}
          />
        </CardContent>
      </Card>
    );
  }

  // Build a symbol→MarketTopCoin lookup from market ranking
  const marketBySymbol = new Map<string, MarketTopCoin>();
  if (marketRes.ok && marketRes.data) {
    for (const coin of marketRes.data) {
      marketBySymbol.set(coin.symbol.toUpperCase(), coin);
    }
  }

  const rows = socialRes.data;
  const total = rows.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assets by Mindshare</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-2 w-8">#</th>
                <th className="px-4 py-2">Asset</th>
                <th className="px-4 py-2">Mindshare</th>
                <th className="px-4 py-2 text-right">Mkt Cap</th>
                <th className="px-4 py-2 text-right">24h %</th>
                <th className="px-4 py-2 text-right">Sentiment</th>
                <th className="px-4 py-2">Tags</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row: MindshareTopProject, i: number) => {
                const symbol = row.token?.symbol?.toUpperCase() ?? "";
                const market = symbol ? marketBySymbol.get(symbol) : undefined;
                // Relative mindshare bar: top rank gets widest bar (linear from rank)
                const barPct = Math.max(5, Math.round(((total - i) / total) * 100));

                return (
                  <tr
                    key={row.project.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground tabular-nums">
                      {row.rank}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {row.token?.image ? (
                          <img
                            src={row.token.image}
                            alt=""
                            className="h-6 w-6 rounded-full bg-muted flex-shrink-0"
                          />
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-muted flex-shrink-0" />
                        )}
                        <div className="flex flex-col leading-tight min-w-0">
                          <Link
                            href={symbol ? `/asset/${symbol}` : `/asset/${row.project.slug ?? row.project.id}`}
                            className="font-medium hover:text-primary truncate"
                          >
                            {row.project.name}
                          </Link>
                          {symbol && (
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {symbol}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 w-32">
                      {/* Rank-relative mindshare bar */}
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 rounded-full bg-muted overflow-hidden flex-shrink-0">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                          #{row.rank}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">
                      {market?.market_cap_usd
                        ? formatUSD(market.market_cap_usd, { compact: true })
                        : "—"}
                    </td>
                    <td
                      className={[
                        "px-4 py-2.5 text-right font-mono text-xs tabular-nums",
                        market
                          ? market.change_24h_pct >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                          : "text-muted-foreground",
                      ].join(" ")}
                    >
                      {market ? formatPct(market.change_24h_pct) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <SentimentBadge
                        sentiment={row.sentiment}
                        score={row.sentiment_score}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      {row.tags?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {row.tags.slice(0, 2).map((tag: string) => (
                            <span
                              key={tag}
                              className="rounded bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
