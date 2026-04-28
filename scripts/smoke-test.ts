/**
 * Smoke test for the Surf wrapper. Run with:
 *   bun run scripts/smoke-test.ts
 *
 * Verifies that every endpoint we use returns shape-correct data.
 * Output goes to /tmp/surf-test-output.json.
 */
import { writeFileSync } from "node:fs";

// Tell lib/surf.ts to skip the `server-only` guard for this script.
process.env.OSR_SMOKE_TEST = "1";
process.env.SURF_API_KEY = process.env.SURF_API_KEY ?? "";

import {
  getProjectDetail,
  getMarketPrice,
  getMarketRanking,
  getFearGreed,
  getETFFlows,
  getOnchainIndicator,
  getTokenHolders,
  getTokenTransfers,
  getTokenDexTrades,
  getTokenTokenomics,
  getMindshare,
  getSentiment,
  getSmartFollowersHistory,
  getNewsFeed,
  searchNews,
  getDefiRanking,
  searchProjects,
  searchWallets,
  getWalletDetail,
  getWalletProtocols,
  getWalletNetWorth,
  getWalletHistory,
  getExchangePerp,
  getVolatility30d,
  getProjectDefiMetrics,
  getExchangeMarkets,
  getExchangePrice,
  getFundRanking,
  getRecentFundingRounds,
} from "../lib/surf";

const USDC_ETH = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const VITALIK = "0xd8da6bf26964af9d7eed9e03e53415d37aa96045";

async function run() {
  const t0 = Date.now();
  const probes = {
    projectDetail: getProjectDetail("ETH"),
    marketPrice: getMarketPrice("ETH", "30d"),
    marketRanking: getMarketRanking(10),
    fearGreed: getFearGreed(),
    etfBtc: getETFFlows("BTC"),
    nuplBtc: getOnchainIndicator("BTC", "nupl"),
    holders: getTokenHolders(USDC_ETH, "ethereum", 5),
    transfers: getTokenTransfers(USDC_ETH, "ethereum", 5),
    dexTrades: getTokenDexTrades(USDC_ETH, "ethereum", 5),
    tokenomics: getTokenTokenomics("ARB"),
    mindshare: getMindshare("ETH", "1d"),
    sentiment: getSentiment("ETH"),
    smartFollowers: getSmartFollowersHistory("ETH", 10),
    news: getNewsFeed("ETH", 5),
    searchNews: searchNews("bitcoin", 5),
    defi: getDefiRanking("tvl", 10),
    searchProj: searchProjects("ethereum", 3),
    searchWal: searchWallets("vitalik", 3),
    walletDetail: getWalletDetail("vitalik.eth"),
    walletProtocols: getWalletProtocols(VITALIK, 5),
    walletNetWorth: getWalletNetWorth(VITALIK),
    walletHistory: getWalletHistory(VITALIK, "ethereum", 5),
    exchangePerpBtc: getExchangePerp("BTC/USDT", "binance"),
    volatility30dBtc: getVolatility30d("BTC"),
    defiMetricsUniswap: getProjectDefiMetrics("uniswap", "fees", 30),
    exchangeMarketsBtc: getExchangeMarkets("BTC", 20, "spot"),
    exchangePriceBtcUsdt: getExchangePrice("BTC/USDT", "binance"),
    fundRankingPortfolio: getFundRanking("portfolio_count", 5),
    recentFundingRounds: getRecentFundingRounds(10),
  } as const;

  const results = await Promise.all(
    Object.entries(probes).map(async ([name, p]) => {
      const r = await p;
      return [name, r] as const;
    }),
  );

  const summary: Record<
    string,
    { ok: boolean; length?: number; error?: string; sample?: unknown }
  > = {};
  let okCount = 0;
  for (const [name, r] of results) {
    if (r.ok) {
      okCount += 1;
      const data = r.data;
      const length = Array.isArray(data) ? data.length : undefined;
      const sample = Array.isArray(data) ? data.slice(0, 1) : data;
      summary[name] = { ok: true, length, sample };
      console.log(
        `✓ ${name.padEnd(20)} ${length !== undefined ? `(${length} items)` : "(object)"}`,
      );
    } else {
      summary[name] = { ok: false, error: r.error };
      console.log(`✗ ${name.padEnd(20)} ${r.error}`);
    }
  }

  const duration = Date.now() - t0;
  console.log(
    `\n${okCount}/${results.length} passed in ${(duration / 1000).toFixed(1)}s`,
  );

  writeFileSync(
    "/tmp/surf-test-output.json",
    JSON.stringify(summary, null, 2),
  );
  console.log("→ /tmp/surf-test-output.json");
  if (okCount < results.length) process.exitCode = 1;
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
