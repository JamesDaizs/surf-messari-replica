import { getMarketRanking, getFearGreed, getSocialRanking } from "@/lib/surf";
import type { MindshareTopProject } from "@/lib/surf-types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { formatUSD, formatDate } from "@/lib/utils";

export async function MarketOverviewRail() {
  const [rankingRes, fgRes, trendingRes] = await Promise.all([
    getMarketRanking(100, "market_cap"),
    getFearGreed(),
    getSocialRanking(10, "24h"),
  ]);

  // Total crypto market cap (sum of top 100)
  const totalMc =
    rankingRes.ok && rankingRes.data
      ? rankingRes.data.reduce((acc, c) => acc + (c.market_cap_usd ?? 0), 0)
      : 0;

  // Fear & Greed latest
  const fgSorted =
    fgRes.ok && fgRes.data?.length
      ? fgRes.data.slice().sort((a, b) => b.timestamp - a.timestamp)
      : [];
  const fgLatest = fgSorted[0];
  const fgPrev = fgSorted[1];

  // Fear & Greed bar colour
  function fgGradientStop(value: number): string {
    const pct = Math.max(0, Math.min(100, value));
    if (pct < 25) return "text-red-400";
    if (pct < 45) return "text-orange-400";
    if (pct < 55) return "text-yellow-400";
    if (pct < 75) return "text-lime-400";
    return "text-emerald-400";
  }

  // Trending now (top 10 over 24h)
  const trending =
    trendingRes.ok && trendingRes.data ? trendingRes.data : [];

  return (
    <div className="space-y-4">
      {/* Market Overview card */}
      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Total Mcap */}
          <div>
            <dt className="text-xs text-muted-foreground mb-1">
              Total Mkt Cap (top 100)
            </dt>
            <dd className="font-mono text-base font-semibold">
              {totalMc > 0 ? formatUSD(totalMc, { compact: true }) : "—"}
            </dd>
          </div>

          {/* Fear & Greed */}
          {fgLatest ? (
            <div>
              <dt className="text-xs text-muted-foreground mb-2">
                Crypto Sentiment
              </dt>
              <div className="flex items-baseline justify-between mb-1.5">
                <Stat
                  label={fgLatest.classification ?? "Index"}
                  value={fgLatest.value}
                  valueClassName={`text-2xl ${fgGradientStop(fgLatest.value)}`}
                  sublabel={formatDate(fgLatest.timestamp)}
                />
                {fgPrev && (
                  <Stat
                    label="Previous"
                    value={fgPrev.value}
                    sublabel={fgPrev.classification ?? ""}
                  />
                )}
              </div>
              {/* Gauge bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500"
                  style={{
                    width: `${Math.max(2, Math.min(100, fgLatest.value))}%`,
                  }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[9px] text-muted-foreground">
                <span>Extreme fear</span>
                <span>Neutral</span>
                <span>Extreme greed</span>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Trending Now card */}
      {trending.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Trending (24h)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border/50">
              {trending.map((row: MindshareTopProject) => {
                const isPos = row.sentiment === "positive";
                const isNeg = row.sentiment === "negative";
                return (
                  <li
                    key={row.project.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/30 transition-colors"
                  >
                    <span className="w-4 text-right font-mono text-[10px] text-muted-foreground tabular-nums flex-shrink-0">
                      {row.rank}
                    </span>
                    {row.token?.image ? (
                      <img
                        src={row.token.image}
                        alt=""
                        className="h-6 w-6 rounded-full bg-muted flex-shrink-0"
                      />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-muted flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-xs font-medium">
                        {row.project.name}
                      </div>
                      {row.token?.symbol && (
                        <div className="text-[9px] font-mono text-muted-foreground">
                          {row.token.symbol}
                        </div>
                      )}
                    </div>
                    {row.sentiment && (
                      <span
                        className={[
                          "text-[9px] font-medium flex-shrink-0",
                          isPos
                            ? "text-emerald-400"
                            : isNeg
                              ? "text-red-400"
                              : "text-muted-foreground",
                        ].join(" ")}
                      >
                        {isPos ? "▲" : isNeg ? "▼" : "—"}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
