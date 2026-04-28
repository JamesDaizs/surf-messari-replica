import { getSocialRanking } from "@/lib/surf";
import type { MindshareTopProject } from "@/lib/surf-types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

const RANGE_TO_API: Record<string, "24h" | "48h" | "7d" | "30d"> = {
  "1D": "24h",
  "1W": "7d",
  "1M": "30d",
  "3M": "30d",
  "6M": "30d",
};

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

/**
 * Returns Tailwind bg/text classes based on sentiment_score.
 * sentiment_score ranges from -1 (very negative) to +1 (very positive).
 */
function tileClasses(score: number | undefined): string {
  if (score === undefined) return "bg-muted/60 text-muted-foreground";
  if (score >= 0.3) return "bg-emerald-900/50 text-emerald-300 hover:bg-emerald-900/70";
  if (score >= 0.05) return "bg-emerald-900/25 text-emerald-400 hover:bg-emerald-900/40";
  if (score <= -0.3) return "bg-red-900/50 text-red-300 hover:bg-red-900/70";
  if (score <= -0.05) return "bg-red-900/25 text-red-400 hover:bg-red-900/40";
  return "bg-muted/60 text-muted-foreground hover:bg-muted/80";
}

interface Props {
  range: string;
  sector: string;
}

export async function MindshareHeatmap({ range, sector }: Props) {
  const apiRange = RANGE_TO_API[range] ?? "7d";
  const tag = SECTOR_TO_TAG[sector];

  const res = await getSocialRanking(20, apiRange, tag);

  if (!res.ok || !res.data?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mindshare Heatmap</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty
            title="No heatmap data"
            description={!res.ok ? res.error : undefined}
          />
        </CardContent>
      </Card>
    );
  }

  const rows = res.data;
  const total = rows.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mindshare Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-3 text-xs text-muted-foreground">
          Tile size reflects rank (top = largest). Color reflects sentiment score.
        </p>
        {/* Responsive treemap-style grid using CSS grid with varying column spans */}
        <div className="grid grid-cols-6 gap-1.5" style={{ minHeight: "240px" }}>
          {rows.map((row: MindshareTopProject, i: number) => {
            // Tiles shrink as rank increases: top 3 get span-2, rest get span-1
            // We also give top-1 a slightly taller appearance via padding
            const colSpan =
              i === 0 ? 3 : i <= 2 ? 2 : i <= 8 ? 2 : 1;

            return (
              <div
                key={row.project.id}
                className={[
                  "rounded-lg p-2.5 flex flex-col justify-between transition-colors cursor-pointer overflow-hidden",
                  tileClasses(row.sentiment_score),
                ].join(" ")}
                style={{ gridColumn: `span ${colSpan}` }}
                title={`${row.project.name} — ${row.sentiment ?? "neutral"} (score: ${row.sentiment_score?.toFixed(2) ?? "n/a"})`}
              >
                <div className="flex items-start justify-between gap-1">
                  {row.token?.image && (
                    <img
                      src={row.token.image}
                      alt=""
                      className="h-5 w-5 rounded-full bg-black/20 flex-shrink-0"
                    />
                  )}
                  <span className="ml-auto text-[9px] opacity-60 tabular-nums">
                    #{row.rank}
                  </span>
                </div>
                <div>
                  <div className="font-mono text-sm font-semibold leading-none">
                    {row.token?.symbol ?? row.project.slug ?? "—"}
                  </div>
                  <div className="mt-0.5 text-[10px] opacity-70 truncate">
                    {row.project.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3 flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-sm bg-emerald-900/50" />
            Positive
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-sm bg-muted/60" />
            Neutral
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-sm bg-red-900/50" />
            Negative
          </span>
          <span className="ml-auto opacity-60">
            Showing top {Math.min(total, 20)} by mindshare rank
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
