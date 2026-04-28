import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { GithubIcon } from "@/components/icons/github";
import { TwitterIcon } from "@/components/icons/twitter";
import type { ProjectDetail } from "@/lib/surf-types";
import { formatPct, formatUSD } from "@/lib/utils";

export function AssetHeader({
  symbol,
  detail,
}: {
  symbol: string;
  detail: ProjectDetail | null;
}) {
  const overview = detail?.overview;
  const info = detail?.token_info;
  const social = detail?.social;
  const change = info?.price_change_24h ?? 0;
  const changePos = change >= 0;

  const displayName = overview?.name ?? info?.name ?? symbol;
  const displaySymbol = (overview?.token_symbol ?? info?.symbol ?? symbol).toUpperCase();
  const logo = info?.image ?? overview?.logo_url;

  return (
    <div className="space-y-5 border-b border-border/60 pb-6 pt-6 md:pt-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-4">
          {logo ? (
            <img
              src={logo}
              alt=""
              className="h-14 w-14 rounded-full bg-muted ring-1 ring-border"
            />
          ) : (
            <div className="h-14 w-14 rounded-full bg-muted ring-1 ring-border" />
          )}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                {displayName}
              </h1>
              <span className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-xs text-muted-foreground">
                {displaySymbol}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {overview?.tags?.slice(0, 3).map((t) => (
                <Badge key={t} variant="secondary" className="text-[10px]">
                  {t}
                </Badge>
              ))}
              {overview?.chains?.slice(0, 4).map((c) => (
                <Badge key={c} variant="outline" className="text-[10px]">
                  {c}
                </Badge>
              ))}
              {overview?.chains && overview.chains.length > 4 ? (
                <span className="text-[10px] text-muted-foreground">
                  +{overview.chains.length - 4} more
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
              {overview?.website ? (
                <a
                  href={overview.website}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  <Globe className="h-3.5 w-3.5" /> Website
                </a>
              ) : null}
              {social?.twitter?.handle ? (
                <a
                  href={`https://twitter.com/${social.twitter.handle}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  <TwitterIcon className="h-3 w-3" />@{social.twitter.handle}
                </a>
              ) : null}
              {social?.github?.url ? (
                <a
                  href={social.github.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  <GithubIcon className="h-3 w-3" /> GitHub
                </a>
              ) : null}
              <Link
                href={`/compare?a=${displaySymbol}&b=ETH`}
                className="ml-auto inline-flex items-center gap-1 hover:text-foreground"
              >
                Compare <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold tabular-nums md:text-4xl">
              {formatUSD(info?.price_usd)}
            </span>
            <span
              className={`text-sm font-semibold ${changePos ? "text-emerald-400" : "text-red-400"}`}
            >
              {formatPct(info?.price_change_24h ?? null)}
              <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                24h
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-muted-foreground">
            <span>
              7d{" "}
              <span
                className={
                  (info?.price_change_7d ?? 0) >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }
              >
                {formatPct(info?.price_change_7d ?? null)}
              </span>
            </span>
            <span>
              30d{" "}
              <span
                className={
                  (info?.price_change_30d ?? 0) >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }
              >
                {formatPct(info?.price_change_30d ?? null)}
              </span>
            </span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 md:grid-cols-6">
        <Stat
          label="Market Cap"
          value={formatUSD(info?.market_cap_usd, { compact: true })}
        />
        <Stat label="FDV" value={formatUSD(info?.fdv, { compact: true })} />
        <Stat
          label="24h Volume"
          value={formatUSD(info?.volume_24h, { compact: true })}
        />
        <Stat
          label="Circ. Supply"
          value={
            info?.circulating_supply !== undefined
              ? formatCompactSupply(info.circulating_supply, displaySymbol)
              : "—"
          }
        />
        <Stat
          label="ATH"
          value={formatUSD(info?.all_time_high)}
          sublabel={
            info?.all_time_high && info.price_usd
              ? `${formatPct((info.price_usd / info.all_time_high - 1) * 100)} from ATH`
              : undefined
          }
        />
        <Stat
          label="24h Range"
          value={
            info?.high_24h && info?.low_24h
              ? `${formatUSD(info.low_24h)} → ${formatUSD(info.high_24h)}`
              : "—"
          }
        />
      </div>
    </div>
  );
}

function formatCompactSupply(n: number, symbol: string): string {
  return `${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n)} ${symbol}`;
}
