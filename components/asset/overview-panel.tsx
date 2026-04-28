import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Stat } from "@/components/ui/stat";
import { GithubIcon } from "@/components/icons/github";
import { TwitterIcon } from "@/components/icons/twitter";
import type { ProjectDetail } from "@/lib/surf-types";
import { formatDate, formatUSD, formatNumber } from "@/lib/utils";

export function OverviewPanel({
  symbol,
  detail,
}: {
  symbol: string;
  detail: ProjectDetail | null;
}) {
  if (!detail) {
    return (
      <Empty
        title={`No project data for ${symbol}`}
        description="Try a different ticker or check spelling."
      />
    );
  }

  const overview = detail.overview;
  const info = detail.token_info;
  const funding = detail.funding;
  const team = detail.team?.members ?? [];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent>
          {overview?.description ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {overview.description}
            </p>
          ) : (
            <Empty title="No description" />
          )}
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            <Stat
              label="Status"
              value={overview?.tge_status ? overview.tge_status.toUpperCase() : "—"}
            />
            <Stat
              label="Chains"
              value={overview?.chains?.length ?? 0}
              sublabel={overview?.chains?.slice(0, 2).join(", ")}
            />
            <Stat
              label="Exchanges"
              value={overview?.exchanges?.length ?? 0}
              sublabel={overview?.exchanges?.slice(0, 2).join(", ")}
            />
            <Stat
              label="X Followers"
              value={
                overview?.x_followers
                  ? formatNumber(overview.x_followers, { compact: true, decimals: 1 })
                  : "—"
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Supply</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Stat
            label="Circulating"
            value={
              info?.circulating_supply !== undefined
                ? formatNumber(info.circulating_supply, { compact: true, decimals: 1 })
                : "—"
            }
            sublabel={
              info?.total_supply
                ? `of ${formatNumber(info.total_supply, { compact: true, decimals: 1 })} total`
                : undefined
            }
          />
          <Stat
            label="Max Supply"
            value={
              info?.max_supply
                ? formatNumber(info.max_supply, { compact: true, decimals: 1 })
                : "Uncapped"
            }
          />
          <Stat
            label="Market Cap"
            value={formatUSD(info?.market_cap_usd, { compact: true })}
          />
          <Stat label="FDV" value={formatUSD(info?.fdv, { compact: true })} />
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Funding</CardTitle>
        </CardHeader>
        <CardContent>
          {!funding || (funding.rounds?.length ?? 0) === 0 ? (
            <Empty title="No funding data" />
          ) : (
            <div className="space-y-3">
              <Stat
                label="Total raised"
                value={formatUSD(funding.total_raise, { compact: true })}
                valueClassName="text-2xl"
              />
              <div className="overflow-hidden rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2">Round</th>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funding.rounds?.map((r, i) => (
                      <tr
                        key={`${r.round_name}-${i}`}
                        className="border-b border-border/50 last:border-0"
                      >
                        <td className="px-3 py-2">{r.round_name ?? "—"}</td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {r.date ?? "—"}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {formatUSD(r.amount, { compact: true })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
        </CardHeader>
        <CardContent>
          {team.length === 0 ? (
            <Empty title="No team data" />
          ) : (
            <ul className="space-y-3">
              {team.slice(0, 6).map((m) => (
                <li key={m.name} className="flex items-center gap-3">
                  {m.image ? (
                    <img
                      src={m.image}
                      alt=""
                      className="h-9 w-9 rounded-full bg-muted object-cover"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-muted" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{m.name}</div>
                    {m.role ? (
                      <div className="truncate text-xs text-muted-foreground">
                        {m.role}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {m.social_links?.twitter ? (
                      <a
                        href={m.social_links.twitter}
                        target="_blank"
                        rel="noopener"
                        className="hover:text-foreground"
                        aria-label="Twitter"
                      >
                        <TwitterIcon className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                    {m.social_links?.github ? (
                      <a
                        href={m.social_links.github}
                        target="_blank"
                        rel="noopener"
                        className="hover:text-foreground"
                        aria-label="GitHub"
                      >
                        <GithubIcon className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Cross-chain contracts</CardTitle>
        </CardHeader>
        <CardContent>
          {(detail.contracts?.contracts?.length ?? 0) === 0 ? (
            <Empty title="No contract addresses indexed" />
          ) : (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
              {detail.contracts?.contracts?.slice(0, 12).map((c) => (
                <div
                  key={`${c.chain}-${c.address}`}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-card/40 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {c.chain}
                    </div>
                    <div className="truncate font-mono">{c.address}</div>
                  </div>
                  {c.label ? (
                    <span className="rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      {c.label}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          )}
          {(detail.contracts?.contracts?.length ?? 0) > 12 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Showing 12 of {detail.contracts?.contracts?.length}.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Comparable analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Compare {symbol} with:</span>
            {(["BTC", "ETH", "SOL", "AAVE", "ARB", "OP"] as const)
              .filter((s) => s !== symbol.toUpperCase())
              .map((s) => (
                <Link
                  key={s}
                  href={`/compare?a=${symbol}&b=${s}`}
                  className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs hover:border-primary/40"
                >
                  {symbol} vs {s}
                </Link>
              ))}
          </div>
        </CardContent>
      </Card>

      {(funding?.rounds?.length ?? 0) > 0 ? (
        <p className="lg:col-span-3 px-1 text-[10px] text-muted-foreground">
          Last funding round:{" "}
          {funding?.rounds?.[funding.rounds.length - 1]?.date
            ? formatDate(
                new Date(
                  funding.rounds[funding.rounds.length - 1].date as string,
                ).getTime() / 1000,
              )
            : "—"}
        </p>
      ) : null}
    </div>
  );
}
