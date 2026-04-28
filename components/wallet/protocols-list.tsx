import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getWalletProtocols } from "@/lib/surf";
import { formatNumber, formatUSD } from "@/lib/utils";

export function ProtocolsList({ address }: { address: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>DeFi positions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Suspense fallback={<Skeleton className="m-5 h-48 rounded" />}>
          <Inner address={address} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function Inner({ address }: { address: string }) {
  const res = await getWalletProtocols(address, 20);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty
          title="No DeFi positions"
          description={!res.ok ? res.error : "No active protocol positions detected."}
        />
      </div>
    );
  }

  // Sort by total balance_usd across positions, descending.
  const protocols = res.data
    .map((p) => ({
      ...p,
      total_usd: (p.positions ?? []).reduce(
        (sum, pos) => sum + (pos.balance_usd ?? 0),
        0,
      ),
    }))
    .sort((a, b) => b.total_usd - a.total_usd);

  return (
    <ul className="divide-y divide-border/50">
      {protocols.slice(0, 12).map((p, i) => (
        <li key={`${p.name ?? p.chain}-${i}`} className="px-5 py-4">
          <div className="flex items-center gap-3">
            {p.logo_url ? (
              <img
                src={p.logo_url}
                alt=""
                className="h-8 w-8 rounded-md bg-muted"
              />
            ) : (
              <div className="h-8 w-8 rounded-md bg-muted" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {p.name ?? "Protocol"}
                </span>
                <span className="rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {p.chain}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground">
                {p.positions?.length ?? 0} position
                {p.positions?.length === 1 ? "" : "s"}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm font-semibold tabular-nums">
                {formatUSD(p.total_usd, { compact: p.total_usd > 1e4 })}
              </div>
            </div>
          </div>
          {p.positions && p.positions.length > 0 ? (
            <div className="mt-3 space-y-1.5 pl-11">
              {p.positions.slice(0, 3).map((pos, j) => (
                <div
                  key={`${pos.name}-${j}`}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted-foreground">
                    {pos.name}
                    {pos.supply_tokens && pos.supply_tokens.length > 0 ? (
                      <span className="ml-1 font-mono text-[10px]">
                        ({pos.supply_tokens.map((s) => s.symbol).join("/")})
                      </span>
                    ) : null}
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatUSD(pos.balance_usd, { compact: pos.balance_usd > 1e4 })}
                  </span>
                </div>
              ))}
              {p.positions.length > 3 ? (
                <div className="text-[10px] text-muted-foreground">
                  +{p.positions.length - 3} more position
                  {p.positions.length - 3 === 1 ? "" : "s"}
                </div>
              ) : null}
            </div>
          ) : null}
        </li>
      ))}
      {protocols.length > 12 ? (
        <li className="px-5 py-2 text-[11px] text-muted-foreground">
          Showing top 12 of {protocols.length} protocols.
        </li>
      ) : null}
      {(() => {
        const totalDefi = protocols.reduce((s, p) => s + p.total_usd, 0);
        if (totalDefi === 0) return null;
        return (
          <li className="border-t border-border/60 bg-muted/30 px-5 py-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider text-[10px]">
                Total DeFi
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {formatUSD(totalDefi, { compact: totalDefi > 1e4 })} ·{" "}
                {formatNumber(protocols.length, { decimals: 0 })} protocols
              </span>
            </div>
          </li>
        );
      })()}
    </ul>
  );
}
