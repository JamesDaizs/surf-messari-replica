import { Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { formatNumber, formatUSD, shortAddress } from "@/lib/utils";
import type { WalletDetail } from "@/lib/surf-types";

export function WalletHeader({
  query,
  detail,
}: {
  query: string;
  detail: WalletDetail | null;
}) {
  const totalEvm = detail?.evm_balance?.total_usd ?? 0;
  const chains = (detail?.active_chains ?? []).slice().sort((a, b) => b.usd_value - a.usd_value);
  const top3 = chains.slice(0, 3);
  const tokenCount = detail?.evm_tokens?.length ?? 0;
  const nftCount = detail?.nft?.length ?? 0;

  return (
    <div className="space-y-5 border-b border-border/60 pb-6 pt-6 md:pt-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted ring-1 ring-border">
            <Wallet className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight md:text-2xl">
                {detail?.labels?.entity_name ?? shortAddress(detail?.evm_balance?.address ?? query, 10, 8)}
              </h1>
              {detail?.labels?.entity_type ? (
                <Badge variant="default">{detail.labels.entity_type}</Badge>
              ) : null}
            </div>
            <div className="font-mono text-xs text-muted-foreground break-all">
              {detail?.evm_balance?.address ?? query}
            </div>
            {detail?.labels?.labels && detail.labels.labels.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {detail.labels.labels.slice(0, 4).map((l) => (
                  <Badge key={l.label} variant="outline" className="text-[10px]">
                    {l.label}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <div className="text-3xl font-bold tabular-nums md:text-4xl">
            {formatUSD(totalEvm, { compact: true })}
          </div>
          <div className="text-[11px] text-muted-foreground">
            EVM portfolio · {chains.length} active chain{chains.length === 1 ? "" : "s"}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        <Stat
          label="Tokens"
          value={formatNumber(tokenCount, { decimals: 0 })}
          sublabel="EVM holdings"
        />
        <Stat
          label="NFTs"
          value={formatNumber(nftCount, { decimals: 0 })}
        />
        {top3[0] ? (
          <Stat
            label={top3[0].chain}
            value={formatUSD(top3[0].usd_value, { compact: true })}
            sublabel={`${((top3[0].usd_value / Math.max(totalEvm, 1)) * 100).toFixed(1)}% of EVM`}
          />
        ) : (
          <Stat label="Top chain" value="—" />
        )}
        {top3[1] ? (
          <Stat
            label={top3[1].chain}
            value={formatUSD(top3[1].usd_value, { compact: true })}
            sublabel={`${((top3[1].usd_value / Math.max(totalEvm, 1)) * 100).toFixed(1)}% of EVM`}
          />
        ) : (
          <Stat label="" value="" />
        )}
      </div>
    </div>
  );
}
