/**
 * AssetTopMetrics — async server component.
 *
 * Renders Funding Rate, Open Interest, and Volatility 30D by fetching
 * from the Surf /exchange/perp and /market/price/indicator endpoints in
 * parallel. Falls back to "—" gracefully when the asset has no perp data
 * (e.g. small-caps not listed on Binance).
 */
import { Stat } from "@/components/ui/stat";
import { getExchangePerp, getVolatility30d } from "@/lib/surf";
import { formatUSD } from "@/lib/utils";

export async function AssetTopMetrics({ symbol }: { symbol: string }) {
  const [perp, vol30] = await Promise.all([
    getExchangePerp(`${symbol}/USDT`, "binance"),
    getVolatility30d(symbol),
  ]);

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 md:grid-cols-3">
      <Stat
        label="Open Interest"
        value={
          perp.ok && perp.data?.open_interest?.open_interest_usd != null
            ? formatUSD(perp.data.open_interest.open_interest_usd, { compact: true })
            : "—"
        }
      />
      <Stat
        label="Funding Rate"
        value={
          perp.ok && perp.data?.funding?.funding_rate != null
            ? `${(perp.data.funding.funding_rate * 100).toFixed(4)}%`
            : "—"
        }
      />
      <Stat
        label="Volatility (30D)"
        value={
          vol30.ok && vol30.data != null ? `${vol30.data.toFixed(2)}%` : "—"
        }
      />
    </div>
  );
}
