import { getProjectDetail } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { CopyId } from "./copy-id";
import type { ContractEntry, SocialLinks } from "@/lib/surf-types";

interface Props {
  symbol: string;
}

/**
 * Block-explorer base URLs keyed by chain label (lower-cased).
 * Covers the most common chains returned by the contracts field.
 */
const EXPLORER_BASE: Record<string, string> = {
  ethereum: "https://etherscan.io/token/",
  "binance smart chain": "https://bscscan.com/token/",
  bsc: "https://bscscan.com/token/",
  polygon: "https://polygonscan.com/token/",
  "polygon pos": "https://polygonscan.com/token/",
  avalanche: "https://snowtrace.io/token/",
  arbitrum: "https://arbiscan.io/token/",
  "arbitrum one": "https://arbiscan.io/token/",
  optimism: "https://optimistic.etherscan.io/token/",
  "optimistic ethereum": "https://optimistic.etherscan.io/token/",
  base: "https://basescan.org/token/",
  solana: "https://solscan.io/token/",
  fantom: "https://ftmscan.com/token/",
  tron: "https://tronscan.org/#/token20/",
  "zksync era": "https://explorer.zksync.io/address/",
  scroll: "https://scrollscan.com/token/",
  linea: "https://lineascan.build/token/",
  sui: "https://suiscan.xyz/mainnet/coin/",
  aptos: "https://aptoscan.com/account/",
  near: "https://nearblocks.io/address/",
  "near protocol": "https://nearblocks.io/address/",
};

function explorerUrl(contracts: ContractEntry[] | undefined): string | null {
  if (!contracts?.length) return null;
  for (const c of contracts) {
    const base = EXPLORER_BASE[c.chain.toLowerCase()];
    if (base) return `${base}${c.address}`;
  }
  return null;
}

function twitterUrl(social: SocialLinks | undefined): string | null {
  const handle = social?.twitter?.handle;
  return handle ? `https://x.com/${handle}` : null;
}

export async function AboutAndLinks({ symbol }: Props) {
  const res = await getProjectDetail(symbol, ["overview", "contracts", "social"]);
  if (!res.ok || !res.data) return null;

  const { contracts: contractsWrapper, social, overview } = res.data;
  const contracts = contractsWrapper?.contracts;

  const apiId = overview?.id ?? null;
  const website = overview?.website ?? null;
  const explorer = explorerUrl(contracts);
  const twitterLink = twitterUrl(social);
  const githubUrl = social?.github?.url ?? null;
  const telegramUrl = social?.telegram?.url ?? null;
  const discordUrl = social?.discord?.url ?? null;

  // Nothing to render — skip the card entirely
  const hasAnyLink =
    apiId ||
    website ||
    explorer ||
    twitterLink ||
    githubUrl ||
    telegramUrl ||
    discordUrl;

  if (!hasAnyLink) return null;

  return (
    <Card className="p-4">
      <h3 className="mb-4 text-sm font-semibold">About &amp; Links</h3>
      <dl className="space-y-3 text-sm">
        {apiId && (
          <Row label="API ID">
            <CopyId id={apiId} />
          </Row>
        )}
        {website && (
          <Row label="Website">
            <LinkPill href={website} label="Website" />
          </Row>
        )}
        {explorer && (
          <Row label="Block Explorer">
            <LinkPill href={explorer} label="Explorer" />
          </Row>
        )}
        {twitterLink && (
          <Row label="X (Twitter)">
            <LinkPill
              href={twitterLink}
              label={`@${social?.twitter?.handle ?? ""}`}
            />
          </Row>
        )}
        {githubUrl && (
          <Row label="GitHub">
            <LinkPill href={githubUrl} label="GitHub" />
          </Row>
        )}
        {telegramUrl && (
          <Row label="Telegram">
            <LinkPill href={telegramUrl} label="Telegram" />
          </Row>
        )}
        {discordUrl && (
          <Row label="Discord">
            <LinkPill href={discordUrl} label="Discord" />
          </Row>
        )}
      </dl>
    </Card>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function LinkPill({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-[160px] items-center gap-1 truncate rounded border border-border bg-muted px-2.5 py-1 text-sm transition hover:border-primary/50"
    >
      <span className="truncate">{label}</span>
      <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
    </a>
  );
}
