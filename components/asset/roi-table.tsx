import { getMarketPrice } from "@/lib/surf";
import type { MarketMetricPoint } from "@/lib/surf-types";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props {
  symbol: string;
}

const PERIODS = [
  { label: "1H", seconds: 3_600 },
  { label: "24H", seconds: 86_400 },
  { label: "7D", seconds: 7 * 86_400 },
  { label: "30D", seconds: 30 * 86_400 },
  { label: "90D", seconds: 90 * 86_400 },
  { label: "1Y", seconds: 365 * 86_400 },
] as const;

/**
 * Returns the closest point to `targetTs` in a sorted ascending array.
 * Returns null if the target is before the earliest point (out of history range).
 */
function findValueAt(
  points: MarketMetricPoint[],
  targetTs: number,
): number | null {
  if (!points.length || targetTs < points[0].timestamp) return null;
  let best = points[0];
  for (const p of points) {
    if (
      Math.abs(p.timestamp - targetTs) < Math.abs(best.timestamp - targetTs)
    ) {
      best = p;
    }
  }
  return best.value;
}

function fmtRoi(v: number | null): string {
  if (v == null) return "—";
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

function roiColor(v: number | null): string {
  if (v == null) return "text-muted-foreground";
  return v >= 0 ? "text-green-400" : "text-red-400";
}

/**
 * ROI Table — shows 6-period returns (1H → 1Y) for a token vs USD and vs BTC.
 *
 * Sub-Sectors column is intentionally left as "—" in Phase 1. Sector-level
 * aggregation requires an index endpoint that is not yet available.
 */
export async function RoiTable({ symbol }: Props) {
  const sym = symbol.toUpperCase();
  const isBtc = sym === "BTC";

  const [usdRes, btcRes] = await Promise.all([
    getMarketPrice(sym, "1y"),
    // Skip a second fetch for BTC itself — we already have the data above.
    isBtc
      ? Promise.resolve<Awaited<ReturnType<typeof getMarketPrice>>>({
          ok: true,
          data: [],
        })
      : getMarketPrice("BTC", "1y"),
  ]);

  if (!usdRes.ok || !usdRes.data?.length) {
    return (
      <Card className="p-4">
        <Empty title={`No price history for ${sym}`} />
      </Card>
    );
  }

  const usdPoints = usdRes.data;
  // When viewing BTC itself, reuse usdPoints so BTC-vs-BTC always resolves to 0%.
  const btcPoints: MarketMetricPoint[] = isBtc
    ? usdPoints
    : (btcRes.ok && btcRes.data?.length ? btcRes.data : []);

  const now = Math.floor(Date.now() / 1000);
  const latestUsd = usdPoints[usdPoints.length - 1].value;
  const latestBtc = btcPoints.length ? btcPoints[btcPoints.length - 1].value : null;

  return (
    <Card>
      <header className="flex items-center justify-between border-b border-border p-4">
        <h3 className="text-sm font-semibold">{sym} ROI</h3>
      </header>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <th className="p-3 text-left font-medium">Period</th>
            <th className="p-3 text-right font-medium">vs USD</th>
            <th className="p-3 text-right font-medium">vs BTC</th>
            {/* Sub-Sectors: Phase 2 — sector index endpoint not yet available */}
            <th className="p-3 text-right font-medium">vs Sub-Sectors</th>
          </tr>
        </thead>
        <tbody>
          {PERIODS.map((period) => {
            const targetTs = now - period.seconds;

            const usdAgo = findValueAt(usdPoints, targetTs);
            const usdRoi =
              usdAgo != null && usdAgo !== 0
                ? ((latestUsd - usdAgo) / usdAgo) * 100
                : null;

            // BTC-relative ROI: (asset/BTC ratio now) / (asset/BTC ratio then) - 1
            const btcAgo = btcPoints.length ? findValueAt(btcPoints, targetTs) : null;
            const btcRoi =
              latestBtc != null &&
              latestBtc !== 0 &&
              btcAgo != null &&
              btcAgo !== 0 &&
              usdAgo != null
                ? ((latestUsd / latestBtc) / (usdAgo / btcAgo) - 1) * 100
                : null;

            return (
              <tr
                key={period.label}
                className="border-b border-border/50 last:border-0"
              >
                <td className="p-3 text-muted-foreground">{period.label}</td>
                <td
                  className={`p-3 text-right font-mono text-xs tabular-nums ${roiColor(usdRoi)}`}
                >
                  {fmtRoi(usdRoi)}
                </td>
                <td
                  className={`p-3 text-right font-mono text-xs tabular-nums ${roiColor(btcRoi)}`}
                >
                  {fmtRoi(btcRoi)}
                </td>
                <td className="p-3 text-right text-muted-foreground">—</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
