import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MindshareTable } from "@/components/signals/mindshare-table";
import { MindshareHeatmap } from "@/components/signals/mindshare-heatmap";
import { MarketOverviewRail } from "@/components/signals/market-overview-rail";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Signals",
  description:
    "Crypto mindshare tracker — top projects by social view count, sentiment, and market context. Powered by the Surf API.",
};

// Time range chips — mapped to API values in child components
const RANGES = ["1D", "1W", "1M", "3M", "6M"] as const;
type Range = (typeof RANGES)[number];

// Sector chips — mapped to API tag values in child components
const SECTORS = [
  "All",
  "Layer 1",
  "Layer 2",
  "DeFi",
  "Meme",
  "GameFi",
  "NFT",
  "AI",
  "DePIN",
  "Prediction",
  "RWA",
] as const;
type Sector = (typeof SECTORS)[number];

interface PageProps {
  searchParams: Promise<{ range?: string; sector?: string }>;
}

export default async function SignalsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const range: Range = (RANGES as readonly string[]).includes(sp.range ?? "")
    ? (sp.range as Range)
    : "1W";
  const sector: Sector = (SECTORS as readonly string[]).includes(sp.sector ?? "")
    ? (sp.sector as Sector)
    : "All";

  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      {/* Main column */}
      <div className="col-span-12 space-y-4 lg:col-span-9">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Signals Tracker</h1>
            <p className="text-sm text-muted-foreground">
              Top crypto projects by social mindshare
            </p>
          </div>
          <a
            href="https://docs.asksurf.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-primary hover:underline"
          >
            API docs →
          </a>
        </header>

        {/* Time range chips */}
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <a
              key={r}
              href={`?range=${r}&sector=${sector}`}
              className={[
                "rounded px-3 py-1 text-sm font-medium transition-colors",
                range === r
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              ].join(" ")}
            >
              {r}
            </a>
          ))}
        </div>

        {/* Sector chips */}
        <div className="flex flex-wrap gap-2">
          {SECTORS.map((s) => (
            <a
              key={s}
              href={`?range=${range}&sector=${s}`}
              className={[
                "rounded px-3 py-1 text-sm transition-colors",
                sector === s
                  ? "border border-primary bg-primary/10 font-medium text-primary"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              ].join(" ")}
            >
              {s}
            </a>
          ))}
        </div>

        {/* Table */}
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <MindshareTable range={range} sector={sector} />
        </Suspense>

        {/* Heatmap */}
        <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
          <MindshareHeatmap range={range} sector={sector} />
        </Suspense>
      </div>

      {/* Right rail */}
      <aside className="col-span-12 lg:col-span-3">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <MarketOverviewRail />
        </Suspense>
      </aside>
    </div>
  );
}
