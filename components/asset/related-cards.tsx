import Link from "next/link";
import { Card } from "@/components/ui/card";
import { SparkLine } from "@/components/charts/spark-line";
import { getMarketRanking, getMarketPrice } from "@/lib/surf";
import { formatUSD, formatPct } from "@/lib/utils";

interface Props {
  symbol: string;
}

export async function RelatedCards({ symbol }: Props) {
  const sym = symbol.toUpperCase();

  const rankingRes = await getMarketRanking(10);
  if (!rankingRes.ok || !rankingRes.data?.length) return null;

  const peers = rankingRes.data
    .filter((c) => c.symbol?.toUpperCase() !== sym)
    .slice(0, 4);

  if (!peers.length) return null;

  const sparkResults = await Promise.all(
    peers.map((p) => getMarketPrice(p.symbol, "30d")),
  );

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold">Related to {sym}</h3>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {peers.map((peer, i) => {
          const spark = sparkResults[i];
          const points =
            spark.ok && spark.data?.length
              ? spark.data.map((p) => ({ value: p.value }))
              : [];
          const delta = peer.change_24h_pct;
          const positive = delta >= 0;

          return (
            <Link key={peer.symbol} href={`/asset/${peer.symbol}`}>
              <Card className="cursor-pointer p-3 transition hover:border-primary">
                <div className="mb-2 flex items-center justify-between gap-1">
                  <span className="truncate text-sm font-medium">{peer.name}</span>
                  <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    #{peer.rank}
                  </span>
                </div>
                <div className="mb-2 flex items-baseline gap-2">
                  <span className="font-mono text-sm tabular-nums">
                    {formatUSD(peer.price_usd)}
                  </span>
                  <span
                    className={`text-xs tabular-nums ${positive ? "text-green-400" : "text-red-400"}`}
                  >
                    {formatPct(delta)}
                  </span>
                </div>
                <div className="h-9">
                  {points.length > 1 ? (
                    <SparkLine data={points} positive={positive} height={36} width={undefined} />
                  ) : (
                    <div className="h-full w-full rounded bg-muted/40" />
                  )}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
