import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat } from "@/components/ui/stat";
import { Empty } from "@/components/ui/empty";
import { Badge } from "@/components/ui/badge";
import { SurfAreaChart } from "@/components/charts/area-chart";
import {
  getMindshare,
  getSentiment,
  getSmartFollowersHistory,
} from "@/lib/surf";
import { formatNumber } from "@/lib/utils";

export function SocialPanel({ q }: { q: string }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Mindshare (1d buckets)</CardTitle>
        </CardHeader>
        <CardContent className="p-2 sm:p-4">
          <Suspense fallback={<Skeleton className="h-[240px] w-full rounded" />}>
            <Mindshare q={q} />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sentiment</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-[120px] w-full rounded" />}>
            <Sentiment q={q} />
          </Suspense>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Smart-follower trend</CardTitle>
        </CardHeader>
        <CardContent className="p-2 sm:p-4">
          <Suspense fallback={<Skeleton className="h-[240px] w-full rounded" />}>
            <SmartFollowers q={q} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

async function Mindshare({ q }: { q: string }) {
  // Pull last 30 days at 1d granularity.
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const res = await getMindshare(q, "1d", from);
  if (!res.ok || res.data.length === 0) {
    return <Empty title="No mindshare data" description={!res.ok ? res.error : undefined} />;
  }
  const data = res.data
    .map((p) => ({ ts: p.timestamp, value: p.value }))
    .sort((a, b) => a.ts - b.ts);
  return <SurfAreaChart data={data} formatY="compact" height={240} color="hsl(var(--chart-2))" />;
}

async function Sentiment({ q }: { q: string }) {
  const res = await getSentiment(q);
  if (!res.ok) {
    return <Empty title="No sentiment data" description={res.error} />;
  }
  const score = res.data.sentiment_score;
  const pct = ((score + 1) / 2) * 100; // map [-1, 1] to [0, 100]
  const variant = score > 0.05 ? "success" : score < -0.05 ? "danger" : "warning";
  const label = score > 0.05 ? "Positive" : score < -0.05 ? "Negative" : "Neutral";
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Stat label="Score" value={score.toFixed(3)} valueClassName="text-2xl" />
        <Badge variant={variant}>{label}</Badge>
      </div>
      <div className="space-y-1.5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500"
            style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Bearish</span>
          <span>Neutral</span>
          <span>Bullish</span>
        </div>
      </div>
    </div>
  );
}

async function SmartFollowers({ q }: { q: string }) {
  const res = await getSmartFollowersHistory(q, 30);
  if (!res.ok || res.data.length === 0) {
    return (
      <Empty
        title="No smart-follower data"
        description={
          !res.ok
            ? res.error
            : "Smart-follower history is only available for projects with a linked X account."
        }
      />
    );
  }
  // Sort by date asc, convert date to unix timestamp for chart.
  const data = res.data
    .map((p) => ({
      ts: Math.floor(new Date(p.date).getTime() / 1000),
      value: p.count,
    }))
    .sort((a, b) => a.ts - b.ts);
  const latest = data[data.length - 1];
  const earliest = data[0];
  const delta = latest && earliest ? latest.value - earliest.value : 0;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-6">
        <Stat
          label="Smart followers"
          value={latest ? formatNumber(latest.value, { decimals: 0 }) : "—"}
          valueClassName="text-2xl"
        />
        <Stat
          label={`${data.length}d change`}
          value={delta >= 0 ? `+${formatNumber(delta, { decimals: 0 })}` : formatNumber(delta, { decimals: 0 })}
          valueClassName={delta >= 0 ? "text-emerald-400" : "text-red-400"}
        />
      </div>
      <SurfAreaChart data={data} formatY="number" height={220} color="hsl(var(--chart-3))" />
    </div>
  );
}
