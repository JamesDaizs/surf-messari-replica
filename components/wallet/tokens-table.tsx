import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import type { WalletEvmToken } from "@/lib/surf-types";
import { formatNumber, formatUSD } from "@/lib/utils";

export function TokensTable({ tokens }: { tokens?: WalletEvmToken[] }) {
  const sorted = (tokens ?? [])
    .slice()
    .sort((a, b) => (b.usd_value ?? 0) - (a.usd_value ?? 0));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Token holdings</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {sorted.length === 0 ? (
          <div className="p-5">
            <Empty title="No tokens" />
          </div>
        ) : (
          <div className="max-h-[480px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-2">Token</th>
                  <th className="px-4 py-2">Chain</th>
                  <th className="px-4 py-2 text-right">Balance</th>
                  <th className="px-4 py-2 text-right">Price</th>
                  <th className="px-4 py-2 text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {sorted.slice(0, 50).map((t, i) => (
                  <tr
                    key={`${t.token_address}-${t.chain}-${i}`}
                    className="border-b border-border/50 last:border-0"
                  >
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        {t.logo_url ? (
                          <img
                            src={t.logo_url}
                            alt=""
                            className="h-5 w-5 rounded-full bg-muted"
                          />
                        ) : (
                          <div className="h-5 w-5 rounded-full bg-muted" />
                        )}
                        <span className="font-medium">{t.symbol}</span>
                        {t.name ? (
                          <span className="hidden truncate text-[11px] text-muted-foreground sm:inline">
                            {t.name}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">
                      {t.chain ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                      {formatNumber(Number(t.balance), {
                        compact: Number(t.balance) > 1e6,
                        decimals: Number(t.balance) >= 1 ? 4 : 6,
                      })}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                      {t.price !== undefined ? formatUSD(t.price) : "—"}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-xs font-medium tabular-nums">
                      {t.usd_value !== undefined
                        ? formatUSD(t.usd_value, { compact: t.usd_value > 1e4 })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sorted.length > 50 ? (
              <div className="border-t border-border/50 px-4 py-2 text-[11px] text-muted-foreground">
                Showing top 50 of {sorted.length} tokens.
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
