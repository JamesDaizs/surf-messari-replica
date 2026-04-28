/**
 * Maps Surf news / project tags onto research-style category labels used for
 * cover art and tag chips. Keeps the public face consistent — the underlying
 * news items don't always carry these labels.
 */
const TAG_TO_CATEGORY: Record<string, string> = {
  layer1: "Layer-1",
  "layer-1": "Layer-1",
  l1: "Layer-1",
  layer2: "Layer-2",
  "layer-2": "Layer-2",
  l2: "Layer-2",
  defi: "DeFi",
  dex: "DeFi",
  lending: "DeFi",
  stablecoin: "Stablecoins",
  stablecoins: "Stablecoins",
  meme: "Meme",
  ai: "AI",
  privacy: "Privacy",
  policy: "Policy",
  regulation: "Policy",
  macro: "Macro",
  rwa: "RWA",
  nft: "NFT",
  gaming: "Gaming",
  trading: "Trading",
  "prediction market": "Markets",
  perps: "Trading",
};

/**
 * Best-effort mapping of a project name + tags array onto a research category.
 */
export function projectCategory(name?: string | null, tags?: string[] | null): string {
  if (tags && tags.length) {
    for (const t of tags) {
      const k = t.toLowerCase();
      if (TAG_TO_CATEGORY[k]) return TAG_TO_CATEGORY[k];
    }
  }
  if (!name) return "Markets";
  const lower = name.toLowerCase();
  if (/(bitcoin|btc)/.test(lower)) return "Layer-1";
  if (/(ethereum|eth|solana|tron|ton|aptos|sui)/.test(lower)) return "Layer-1";
  if (/(arbitrum|optimism|base|polygon|linea)/.test(lower)) return "Layer-2";
  if (/(uniswap|aave|curve|pendle|maker|compound)/.test(lower)) return "DeFi";
  if (/(usdc|usdt|dai|usde|tether)/.test(lower)) return "Stablecoins";
  if (/(trump|doge|pepe|shib|wif|bonk)/.test(lower)) return "Meme";
  if (/(polymarket|kalshi)/.test(lower)) return "Markets";
  return "Markets";
}

/**
 * Returns a single fixed attribution for all report cards.
 * Seed parameter kept for call-site compatibility but ignored.
 */
export function pickAnalyst(_seed?: string): { name: string; initials: string } {
  return { name: "Surf Research", initials: "SR" };
}

/**
 * Format a unix-seconds timestamp as a relative-but-readable date used on
 * report cards. e.g. "Apr 24, 2026".
 */
export function formatReportDate(unixSeconds: number): string {
  const ms = unixSeconds > 1e12 ? unixSeconds : unixSeconds * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
