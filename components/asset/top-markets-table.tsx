import { getExchangeMarkets, getExchangePrice } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import type { ExchangeMarket, ExchangePriceTick } from "@/lib/surf-types";

interface Props {
  symbol: string;
}

/**
 * Quote currencies ranked by importance for displaying "top markets".
 * USD-denominated quotes first, then other majors.
 */
const QUOTE_PRIORITY: Record<string, number> = {
  USDT: 1,
  USDC: 2,
  USD: 3,
  FDUSD: 4,
  BUSD: 5,
  TUSD: 6,
  BTC: 7,
  ETH: 8,
};

/**
 * Exchange display labels (title-case, short).
 */
const EXCHANGE_LABELS: Record<string, string> = {
  binance: "Binance",
  okx: "OKX",
  bybit: "Bybit",
  bitget: "Bitget",
  coinbase: "Coinbase",
  kraken: "Kraken",
  gate: "Gate.io",
  htx: "HTX",
  kucoin: "KuCoin",
  mexc: "MEXC",
  upbit: "Upbit",
  bitfinex: "Bitfinex",
  bitstamp: "Bitstamp",
  deribit: "Deribit",
  bitmex: "BitMEX",
  bithumb: "Bithumb",
  hyperliquid: "Hyperliquid",
};

function labelFor(exchange: string): string {
  return EXCHANGE_LABELS[exchange] ?? exchange;
}

function formatVolumeUsd(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

interface MarketRow {
  pair: string;
  exchange: string;
  volumeUsd: number;
}

/**
 * Selects up to `maxMarkets` active spot pairs to fetch prices for.
 *
 * Strategy: prefer USD-quoted pairs; within each quote bucket, prefer
 * high-volume exchanges (binance first, etc.). Avoids exotic fiat-quoted
 * pairs (TRY, BRL, etc.) that skew total volume calculations.
 */
function selectMarketsToFetch(
  markets: ExchangeMarket[],
  maxMarkets: number,
): ExchangeMarket[] {
  const active = markets.filter((m) => m.active !== false);
  const withPriority = active
    .map((m) => ({
      market: m,
      quotePriority: QUOTE_PRIORITY[m.quote ?? ""] ?? 99,
    }))
    .filter(({ quotePriority }) => quotePriority <= 8);

  withPriority.sort((a, b) => a.quotePriority - b.quotePriority);
  return withPriority.slice(0, maxMarkets).map(({ market }) => market);
}

export async function TopMarketsTable({ symbol }: Props) {
  const marketsRes = await getExchangeMarkets(symbol.toUpperCase(), 100, "spot");

  if (!marketsRes.ok || !marketsRes.data?.length) {
    return (
      <Card className="p-4">
        <Empty title={`No market data for ${symbol}`} />
      </Card>
    );
  }

  // Pick up to 20 sensible markets to fetch prices for.
  const toFetch = selectMarketsToFetch(marketsRes.data, 20);

  if (toFetch.length === 0) {
    return (
      <Card className="p-4">
        <Empty title={`No active markets found for ${symbol}`} />
      </Card>
    );
  }

  // Fetch all prices in parallel — each call is cached independently.
  const priceResults = await Promise.all(
    toFetch.map((m) => getExchangePrice(m.pair, m.exchange)),
  );

  // Build rows: match each market with its price tick, compute USD volume.
  const rows: MarketRow[] = [];
  for (let i = 0; i < toFetch.length; i++) {
    const market = toFetch[i];
    const res = priceResults[i];
    if (!res.ok || !res.data?.length) continue;

    const tick: ExchangePriceTick = res.data[0];
    const volumeBase = tick.volume_24h_base;
    const price = tick.last;
    if (volumeBase == null || price == null || price <= 0) continue;

    rows.push({
      pair: market.pair,
      exchange: market.exchange,
      volumeUsd: volumeBase * price,
    });
  }

  if (rows.length === 0) {
    return (
      <Card className="p-4">
        <Empty
          title={`No volume data for ${symbol}`}
          description="Market data may be temporarily unavailable."
        />
      </Card>
    );
  }

  // Sort by volume descending and take top 10.
  rows.sort((a, b) => b.volumeUsd - a.volumeUsd);
  const top10 = rows.slice(0, 10);

  const totalVol = top10.reduce((sum, r) => sum + r.volumeUsd, 0);

  return (
    <Card>
      <header className="flex items-center justify-between border-b border-border p-4">
        <h3 className="text-sm font-semibold">{symbol.toUpperCase()} Top Markets</h3>
      </header>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <th className="p-3 text-left font-medium">Pair</th>
            <th className="p-3 text-left font-medium">Exchange</th>
            <th className="p-3 text-right font-medium">24h Volume</th>
            <th className="p-3 text-right font-medium">% of Total</th>
          </tr>
        </thead>
        <tbody>
          {top10.map((row) => {
            const pct = totalVol > 0 ? (row.volumeUsd / totalVol) * 100 : 0;
            return (
              <tr
                key={`${row.exchange}-${row.pair}`}
                className="border-b border-border/50 last:border-0"
              >
                <td className="p-3 font-mono text-xs">{row.pair}</td>
                <td className="p-3 text-muted-foreground">
                  {labelFor(row.exchange)}
                </td>
                <td className="p-3 text-right font-mono text-xs">
                  {formatVolumeUsd(row.volumeUsd)}
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-2">
                    <span className="font-mono text-xs tabular-nums">
                      {pct.toFixed(1)}%
                    </span>
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
