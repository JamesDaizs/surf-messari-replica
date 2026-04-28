import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { getWalletHistory } from "@/lib/surf";
import {
  formatNumber,
  formatTimestamp,
  formatUSD,
  isEvmAddress,
  shortAddress,
} from "@/lib/utils";

export function HistoryTable({ address }: { address: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity (Ethereum)</CardTitle>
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
  if (!isEvmAddress(address)) {
    return (
      <div className="p-5">
        <Empty
          title="History requires 0x address"
          description="Wallet history endpoints don't accept ENS — pass the resolved hex address."
        />
      </div>
    );
  }
  const res = await getWalletHistory(address, "ethereum", 20);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty title="No recent activity" description={!res.ok ? res.error : undefined} />
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-2">Time</th>
            <th className="px-4 py-2">From</th>
            <th className="px-4 py-2">To</th>
            <th className="px-4 py-2">Method</th>
            <th className="px-4 py-2 text-right">Value</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((t, i) => (
            <tr key={`${t.tx_hash}-${i}`} className="border-b border-border/50 last:border-0">
              <td className="px-4 py-2 text-xs text-muted-foreground">
                {formatTimestamp(t.timestamp)}
              </td>
              <td className="px-4 py-2 font-mono text-xs">
                {shortAddress(t.from_address)}
              </td>
              <td className="px-4 py-2 font-mono text-xs">
                {shortAddress(t.to_address)}
              </td>
              <td className="px-4 py-2 text-xs">
                {t.method ?? <span className="text-muted-foreground">—</span>}
              </td>
              <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                {t.value_usd !== undefined
                  ? formatUSD(t.value_usd)
                  : t.value
                    ? `${formatNumber(Number(t.value), { compact: true, decimals: 4 })}${t.symbol ? ` ${t.symbol}` : ""}`
                    : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
