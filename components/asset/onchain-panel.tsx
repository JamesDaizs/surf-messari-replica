import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { SurfAreaChart } from "@/components/charts/area-chart";
import {
  getTokenHolders,
  getTokenTransfers,
  getTokenDexTrades,
  getOnchainIndicator,
} from "@/lib/surf";
import type { ContractEntry } from "@/lib/surf-types";
import {
  formatNumber,
  formatPct,
  formatTimestamp,
  formatUSD,
  shortAddress,
} from "@/lib/utils";

function pickEthContract(contracts: ContractEntry[] | undefined): ContractEntry | null {
  if (!contracts || contracts.length === 0) return null;
  const ethCandidate =
    contracts.find((c) => /^ethereum$/i.test(c.chain)) ??
    contracts.find((c) => /^eth$/i.test(c.chain)) ??
    contracts.find((c) => /^0x[a-fA-F0-9]{40}$/.test(c.address));
  return ethCandidate ?? null;
}

export function OnChainPanel({
  symbol,
  contracts,
}: {
  symbol: string;
  contracts?: ContractEntry[];
}) {
  const eth = pickEthContract(contracts);
  const isBTC = symbol.toUpperCase() === "BTC";

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {isBTC ? (
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>NUPL — Net Unrealized Profit/Loss</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-4">
            <Suspense fallback={<Skeleton className="h-[240px] w-full rounded" />}>
              <NuplChart />
            </Suspense>
          </CardContent>
        </Card>
      ) : null}

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Top holders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!eth ? (
            <div className="p-5">
              <Empty
                title="No EVM contract indexed"
                description="Top-holders data requires an Ethereum-compatible contract address."
              />
            </div>
          ) : (
            <Suspense fallback={<Skeleton className="m-5 h-72 rounded" />}>
              <HoldersTable address={eth.address} />
            </Suspense>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent DEX trades</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!eth ? (
            <div className="p-5">
              <Empty title="No EVM contract" />
            </div>
          ) : (
            <Suspense fallback={<Skeleton className="m-5 h-72 rounded" />}>
              <DexTrades address={eth.address} />
            </Suspense>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Recent transfers</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!eth ? (
            <div className="p-5">
              <Empty title="No EVM contract" />
            </div>
          ) : (
            <Suspense fallback={<Skeleton className="m-5 h-64 rounded" />}>
              <TransfersTable address={eth.address} />
            </Suspense>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

async function NuplChart() {
  const res = await getOnchainIndicator("BTC", "nupl");
  if (!res.ok || res.data.length === 0) {
    return <Empty title="No NUPL data available" />;
  }
  const data = res.data
    .map((p) => ({ ts: p.timestamp, value: p.value }))
    .sort((a, b) => a.ts - b.ts);
  return <SurfAreaChart data={data} formatY="number" height={240} />;
}

async function HoldersTable({ address }: { address: string }) {
  const res = await getTokenHolders(address, "ethereum", 15);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty
          title="No holders data"
          description={!res.ok ? res.error : undefined}
        />
      </div>
    );
  }
  return (
    <div className="overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-2">#</th>
            <th className="px-4 py-2">Holder</th>
            <th className="px-4 py-2 text-right">Balance</th>
            <th className="px-4 py-2 text-right">Share</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((h, i) => (
            <tr key={h.address} className="border-b border-border/50 last:border-0">
              <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                {i + 1}
              </td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <span className="font-mono text-xs">
                    {shortAddress(h.address, 8, 6)}
                  </span>
                  {h.entity_name ? (
                    <span className="text-[11px] text-muted-foreground">
                      {h.entity_name}
                      {h.entity_type ? ` · ${h.entity_type}` : ""}
                    </span>
                  ) : null}
                </div>
              </td>
              <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                {formatNumber(Number(h.balance), { compact: true, decimals: 2 })}
              </td>
              <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                {formatPct(h.percentage, 3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function DexTrades({ address }: { address: string }) {
  const res = await getTokenDexTrades(address, "ethereum", 12);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty title="No DEX trades" description={!res.ok ? res.error : undefined} />
      </div>
    );
  }
  return (
    <div className="max-h-[480px] overflow-auto">
      <ul className="divide-y divide-border/50">
        {res.data.map((t) => (
          <li key={t.tx_hash} className="px-4 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-foreground">
                {t.token_pair ?? "—"}
              </span>
              <span className="font-mono tabular-nums">{formatUSD(t.amount_usd)}</span>
            </div>
            <div className="mt-0.5 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>{t.project} · {t.version ? `v${t.version}` : ""}</span>
              <span>{formatTimestamp(t.block_time)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function TransfersTable({ address }: { address: string }) {
  const res = await getTokenTransfers(address, "ethereum", 15);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty title="No transfers" description={!res.ok ? res.error : undefined} />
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
            <th className="px-4 py-2 text-right">Amount</th>
            <th className="px-4 py-2 text-right">Value</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((t) => (
            <tr key={t.tx_hash + t.from_address + t.to_address} className="border-b border-border/50 last:border-0">
              <td className="px-4 py-2 text-xs text-muted-foreground">
                {formatTimestamp(t.timestamp)}
              </td>
              <td className="px-4 py-2 font-mono text-xs">
                {shortAddress(t.from_address)}
              </td>
              <td className="px-4 py-2 font-mono text-xs">
                {shortAddress(t.to_address)}
              </td>
              <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                {formatNumber(Number(t.amount), { compact: true, decimals: 2 })}
                {t.symbol ? <span className="ml-1 text-muted-foreground">{t.symbol}</span> : null}
              </td>
              <td className="px-4 py-2 text-right font-mono text-xs tabular-nums">
                {formatUSD(t.amount_usd ?? 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
