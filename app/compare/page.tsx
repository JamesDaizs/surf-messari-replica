import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Stat } from "@/components/ui/stat";
import { getProjectDetail, settleAll } from "@/lib/surf";
import type { ProjectDetail } from "@/lib/surf-types";
import {
  formatNumber,
  formatPct,
  formatUSD,
} from "@/lib/utils";

export const revalidate = 60;

type SearchParams = { a?: string; b?: string };

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const a = (sp.a ?? "BTC").toUpperCase();
  const b = (sp.b ?? "ETH").toUpperCase();
  return {
    title: `${a} vs ${b}`,
    description: `Side-by-side comparison of ${a} and ${b} — market cap, FDV, supply, price changes.`,
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const symA = (sp.a ?? "BTC").toUpperCase();
  const symB = (sp.b ?? "ETH").toUpperCase();

  const { a, b } = await settleAll({
    a: getProjectDetail(symA),
    b: getProjectDetail(symB),
  });

  const detailA = a.ok ? a.data : null;
  const detailB = b.ok ? b.data : null;

  return (
    <div className="space-y-6 pt-6 md:pt-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          {symA} <span className="text-muted-foreground">vs</span> {symB}
        </h1>
        <p className="text-sm text-muted-foreground">
          Side-by-side fundamentals. Edit the URL params <code className="rounded bg-muted/40 px-1 font-mono text-[11px]">?a=…&amp;b=…</code> to compare any two assets.
        </p>
        <div className="flex flex-wrap gap-2 pt-2 text-xs">
          {(["BTC vs ETH", "ETH vs SOL", "SOL vs ARB", "BTC vs USDC"] as const).map((q) => {
            const [x, y] = q.split(" vs ");
            return (
              <Link
                key={q}
                href={`/compare?a=${x}&b=${y}`}
                className="rounded-md border border-border bg-card px-2.5 py-1 font-mono hover:border-primary/40"
              >
                {q}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <CompareSummary symbol={symA} detail={detailA} />
        <CompareSummary symbol={symB} detail={detailB} />
      </div>

      <CompareTable a={detailA} b={detailB} symA={symA} symB={symB} />
    </div>
  );
}

function CompareSummary({
  symbol,
  detail,
}: {
  symbol: string;
  detail: ProjectDetail | null;
}) {
  if (!detail) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{symbol}</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty title="No data for this token" />
        </CardContent>
      </Card>
    );
  }
  const info = detail.token_info;
  const overview = detail.overview;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          {info?.image ? (
            <img
              src={info.image}
              alt=""
              className="h-9 w-9 rounded-full bg-muted"
            />
          ) : null}
          <CardTitle className="flex flex-col">
            <span>{overview?.name ?? info?.name ?? symbol}</span>
            <span className="font-mono text-xs font-normal text-muted-foreground">
              {symbol}
            </span>
          </CardTitle>
          <Link
            href={`/asset/${symbol}`}
            className="ml-auto text-xs text-muted-foreground hover:text-foreground"
          >
            Full page →
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-bold tabular-nums">
            {formatUSD(info?.price_usd)}
          </span>
          <span
            className={`text-sm font-medium ${(info?.price_change_24h ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}
          >
            {formatPct(info?.price_change_24h ?? null)}
          </span>
        </div>
        <p className="line-clamp-3 text-xs text-muted-foreground">
          {overview?.description ?? "—"}
        </p>
      </CardContent>
    </Card>
  );
}

function CompareTable({
  a,
  b,
  symA,
  symB,
}: {
  a: ProjectDetail | null;
  b: ProjectDetail | null;
  symA: string;
  symB: string;
}) {
  const ai = a?.token_info;
  const bi = b?.token_info;
  const rows: { label: string; a: React.ReactNode; b: React.ReactNode; better?: "higher" | "lower" | null; valA?: number | null; valB?: number | null }[] = [
    { label: "Price (USD)", a: formatUSD(ai?.price_usd), b: formatUSD(bi?.price_usd), valA: ai?.price_usd, valB: bi?.price_usd, better: null },
    { label: "24h change", a: <span className={(ai?.price_change_24h ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}>{formatPct(ai?.price_change_24h ?? null)}</span>, b: <span className={(bi?.price_change_24h ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}>{formatPct(bi?.price_change_24h ?? null)}</span>, valA: ai?.price_change_24h, valB: bi?.price_change_24h, better: "higher" },
    { label: "7d change", a: formatPct(ai?.price_change_7d ?? null), b: formatPct(bi?.price_change_7d ?? null), valA: ai?.price_change_7d, valB: bi?.price_change_7d, better: "higher" },
    { label: "30d change", a: formatPct(ai?.price_change_30d ?? null), b: formatPct(bi?.price_change_30d ?? null), valA: ai?.price_change_30d, valB: bi?.price_change_30d, better: "higher" },
    { label: "Market Cap", a: formatUSD(ai?.market_cap_usd, { compact: true }), b: formatUSD(bi?.market_cap_usd, { compact: true }), valA: ai?.market_cap_usd, valB: bi?.market_cap_usd, better: "higher" },
    { label: "FDV", a: formatUSD(ai?.fdv, { compact: true }), b: formatUSD(bi?.fdv, { compact: true }), valA: ai?.fdv, valB: bi?.fdv, better: "higher" },
    { label: "MC / FDV", a: ai?.market_cap_usd && ai?.fdv ? (ai.market_cap_usd / ai.fdv).toFixed(3) : "—", b: bi?.market_cap_usd && bi?.fdv ? (bi.market_cap_usd / bi.fdv).toFixed(3) : "—", valA: ai?.market_cap_usd && ai?.fdv ? ai.market_cap_usd / ai.fdv : null, valB: bi?.market_cap_usd && bi?.fdv ? bi.market_cap_usd / bi.fdv : null, better: "higher" },
    { label: "24h volume", a: formatUSD(ai?.volume_24h, { compact: true }), b: formatUSD(bi?.volume_24h, { compact: true }), valA: ai?.volume_24h, valB: bi?.volume_24h, better: "higher" },
    { label: "Circulating", a: ai?.circulating_supply !== undefined ? formatNumber(ai.circulating_supply, { compact: true, decimals: 2 }) : "—", b: bi?.circulating_supply !== undefined ? formatNumber(bi.circulating_supply, { compact: true, decimals: 2 }) : "—" },
    { label: "Total supply", a: ai?.total_supply !== undefined ? formatNumber(ai.total_supply, { compact: true, decimals: 2 }) : "—", b: bi?.total_supply !== undefined ? formatNumber(bi.total_supply, { compact: true, decimals: 2 }) : "—" },
    { label: "Max supply", a: ai?.max_supply ? formatNumber(ai.max_supply, { compact: true, decimals: 2 }) : "Uncapped", b: bi?.max_supply ? formatNumber(bi.max_supply, { compact: true, decimals: 2 }) : "Uncapped" },
    { label: "All-time high", a: formatUSD(ai?.all_time_high), b: formatUSD(bi?.all_time_high) },
    { label: "Chains", a: a?.overview?.chains?.length ?? 0, b: b?.overview?.chains?.length ?? 0, valA: a?.overview?.chains?.length, valB: b?.overview?.chains?.length, better: "higher" },
    { label: "X followers", a: a?.overview?.x_followers ? formatNumber(a.overview.x_followers, { compact: true, decimals: 1 }) : "—", b: b?.overview?.x_followers ? formatNumber(b.overview.x_followers, { compact: true, decimals: 1 }) : "—", valA: a?.overview?.x_followers, valB: b?.overview?.x_followers, better: "higher" },
    { label: "Total raised", a: formatUSD(a?.funding?.total_raise, { compact: true }), b: formatUSD(b?.funding?.total_raise, { compact: true }) },
    { label: "Team size (indexed)", a: a?.team?.members?.length ?? 0, b: b?.team?.members?.length ?? 0 },
  ];

  function highlightClass(row: typeof rows[number], side: "a" | "b"): string {
    if (!row.better) return "";
    const va = row.valA, vb = row.valB;
    if (va === undefined || vb === undefined || va === null || vb === null) return "";
    const aBetter = row.better === "higher" ? va > vb : va < vb;
    if (side === "a" && aBetter) return "text-foreground font-semibold";
    if (side === "b" && !aBetter && va !== vb) return "text-foreground font-semibold";
    return "text-muted-foreground";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Side-by-side metrics</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-2.5">Metric</th>
                <th className="px-5 py-2.5 text-right">{symA}</th>
                <th className="px-5 py-2.5 text-right">{symB}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border/50 last:border-0">
                  <td className="px-5 py-2.5 text-xs text-muted-foreground">
                    {row.label}
                  </td>
                  <td className={`px-5 py-2.5 text-right font-mono text-xs tabular-nums ${highlightClass(row, "a")}`}>
                    {row.a}
                  </td>
                  <td className={`px-5 py-2.5 text-right font-mono text-xs tabular-nums ${highlightClass(row, "b")}`}>
                    {row.b}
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
