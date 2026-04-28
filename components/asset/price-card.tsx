import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AssetChartTabs } from "@/components/asset/asset-chart-tabs";
import { getMarketPrice, getMindshare, getProjectDefiMetrics } from "@/lib/surf";

export function PriceCard({ symbol }: { symbol: string }) {
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Chart
          </div>
          <div className="text-sm font-semibold">30-day history</div>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          via Surf API
        </span>
      </div>
      <div className="p-2 sm:p-4">
        <Suspense fallback={<Skeleton className="h-[322px] w-full rounded-md" />}>
          <ChartData symbol={symbol} />
        </Suspense>
      </div>
    </Card>
  );
}

async function ChartData({ symbol }: { symbol: string }) {
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [price, mindshare, fees] = await Promise.all([
    getMarketPrice(symbol, "30d"),
    getMindshare(symbol.toLowerCase(), "1d", from),
    getProjectDefiMetrics(symbol.toLowerCase(), "fees", 30),
  ]);

  return (
    <AssetChartTabs
      symbol={symbol}
      price={price}
      mindshare={mindshare}
      fees={fees}
    />
  );
}
