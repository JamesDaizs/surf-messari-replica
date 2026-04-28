/**
 * Server-only Surf API wrapper.
 *
 * NEVER import this from a client component. It reads SURF_API_KEY from env
 * and proxies all requests to https://api.asksurf.ai/gateway/v1.
 *
 * Responses are cached for 60 seconds via Next.js `unstable_cache`.
 *
 * Local-dev fallback: when SURF_API_KEY is unset or equals the BYOK
 * placeholder, we shell out to the locally-installed `surf` CLI which has
 * its own auth in the system keychain. This lets contributors run the dev
 * server without copying a key into .env.local. In production
 * (Vercel / Docker / etc.) the env var is required.
 */
// Mark this module as server-only.  Importing `server-only` would also work,
// but it throws at import time which makes scripts harder to run.  Instead
// we rely on the fact that this file uses `node:child_process`,
// `next/cache`, and reads SURF_API_KEY from server env — all server-only.
// If you bundle this into a client component, you'll get a clear webpack
// error pointing at one of those imports.
import { unstable_cache } from "next/cache";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type {
  SurfEnvelope,
  ProjectDetail,
  MarketMetricPoint,
  MarketTopCoin,
  FearGreedPoint,
  TokenHolder,
  TokenTransfer,
  DexTrade,
  TokenUnlockPoint,
  MindsharePoint,
  SentimentItem,
  SmartFollowerPoint,
  NewsArticle,
  ETFFlowItem,
  DefiProtocol,
  MindshareTopProject,
  ProjectSearchItem,
  WalletSearchItem,
  WalletDetail,
  WalletProtocol,
  NetWorthPoint,
  WalletTxItem,
  ExchangePerpSnapshot,
  DefiMetricPoint,
  ExchangeMarket,
  ExchangePriceTick,
  FundRow,
  FundTopProject,
} from "./surf-types";

const BASE_URL =
  process.env.SURF_API_BASE_URL ?? "https://api.asksurf.ai/gateway/v1";
const PLACEHOLDER = "BYOK_PLACEHOLDER_REPLACE_ME";
const CACHE_TTL_SECONDS = 60;
const REQUEST_TIMEOUT_MS = 20_000;

function hasRealKey(): boolean {
  const key = process.env.SURF_API_KEY;
  return Boolean(key && key.trim() && key.trim() !== PLACEHOLDER);
}

export type SurfResult<T> =
  | { ok: true; data: T; meta?: unknown }
  | { ok: false; error: string; code?: string };

const execFileAsync = promisify(execFile);

/** Map endpoint paths to surf CLI command names. */
const CLI_COMMAND_MAP: Record<string, string> = {
  "/project/detail": "project-detail",
  "/market/price": "market-price",
  "/market/ranking": "market-ranking",
  "/market/fear-greed": "market-fear-greed",
  "/market/etf": "market-etf",
  "/market/onchain-indicator": "market-onchain-indicator",
  "/token/holders": "token-holders",
  "/token/transfers": "token-transfers",
  "/token/dex-trades": "token-dex-trades",
  "/token/tokenomics": "token-tokenomics",
  "/social/mindshare": "social-mindshare",
  "/social/sentiment": "social-sentiment",
  "/social/smart-followers/history": "social-smart-followers-history",
  "/news/feed": "news-feed",
  "/social/ranking": "social-ranking",
  "/project/defi-ranking": "project-defi-ranking",
  "/search/project": "search-project",
  "/search/wallet": "search-wallet",
  "/wallet/detail": "wallet-detail",
  "/wallet/protocols": "wallet-protocols",
  "/wallet/net-worth": "wallet-net-worth",
  "/wallet/history": "wallet-history",
  "/exchange/perp": "exchange-perp",
  "/project/defi/metrics": "project-defi-metrics",
  "/exchange/markets": "exchange-markets",
  "/exchange/price": "exchange-price",
  "/search/news": "search-news",
  "/fund/ranking": "fund-ranking",
  "/fund/portfolio": "fund-portfolio",
};

/** snake_case + dash conversion for CLI flags. */
function paramToFlag(key: string): string {
  return `--${key.replace(/_/g, "-")}`;
}

async function callViaCli<T>(
  endpoint: string,
  params: Record<string, string | number | undefined>,
): Promise<SurfResult<T>> {
  const cmd = CLI_COMMAND_MAP[endpoint];
  if (!cmd) {
    return {
      ok: false,
      error: `No SURF_API_KEY set and no CLI command for ${endpoint}`,
    };
  }
  const args: string[] = [cmd, "--json"];
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    args.push(paramToFlag(k), String(v));
  }
  try {
    const { stdout } = await execFileAsync("surf", args, {
      timeout: REQUEST_TIMEOUT_MS,
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, NO_COLOR: "1" },
    });
    const json = JSON.parse(stdout) as SurfEnvelope<T>;
    if (json.error) {
      return { ok: false, error: json.error.message, code: json.error.code };
    }
    return { ok: true, data: json.data, meta: json.meta };
  } catch (err) {
    const error = err as { stdout?: string; message?: string };
    if (error.stdout) {
      try {
        const parsed = JSON.parse(error.stdout) as SurfEnvelope<T>;
        if (parsed.error) {
          return { ok: false, error: parsed.error.message, code: parsed.error.code };
        }
      } catch {
        // fall through
      }
    }
    return {
      ok: false,
      error: error.message ?? "Surf CLI invocation failed",
    };
  }
}

async function callViaHttp<T>(
  endpoint: string,
  params: Record<string, string | number | undefined>,
): Promise<SurfResult<T>> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    url.searchParams.set(k, String(v));
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${process.env.SURF_API_KEY}`,
        "User-Agent": "open-surf-research/0.1",
      },
      signal: controller.signal,
      // We do our own caching via unstable_cache; tell fetch not to cache.
      cache: "no-store",
    });
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      return { ok: false, error: `Non-JSON response (${res.status})` };
    }
    const env = body as SurfEnvelope<T>;
    if (!res.ok || env?.error) {
      return {
        ok: false,
        error: env?.error?.message ?? `Surf API error ${res.status}`,
        code: env?.error?.code,
      };
    }
    return { ok: true, data: env.data, meta: env.meta };
  } catch (err) {
    const error = err as Error;
    return {
      ok: false,
      error:
        error.name === "AbortError"
          ? "Surf API request timed out"
          : (error.message ?? "Surf API request failed"),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function call<T>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {},
): Promise<SurfResult<T>> {
  return hasRealKey()
    ? callViaHttp<T>(endpoint, params)
    : callViaCli<T>(endpoint, params);
}

/** Wrap a call with Next.js cache. Cache key = endpoint + sorted params. */
function cached<T>(
  endpoint: string,
  params: Record<string, string | number | undefined>,
  fetcher: () => Promise<SurfResult<T>>,
): Promise<SurfResult<T>> {
  // Outside a Next.js request context (e.g. our smoke-test script) the
  // incremental cache isn't initialized — fall through to the raw fetcher.
  if (process.env.OSR_SMOKE_TEST) return fetcher();
  const cacheKey = [
    endpoint,
    ...Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`),
  ].join("|");
  return unstable_cache(fetcher, [cacheKey], {
    revalidate: CACHE_TTL_SECONDS,
    tags: ["surf"],
  })();
}

// ============================================================
// Public typed endpoints
// ============================================================

export type ProjectDetailFields =
  | "overview"
  | "token_info"
  | "tokenomics"
  | "funding"
  | "team"
  | "contracts"
  | "social"
  | "tge_status";

export async function getProjectDetail(
  q: string,
  fields: ProjectDetailFields[] = [
    "overview",
    "token_info",
    "tokenomics",
    "funding",
    "team",
    "contracts",
    "social",
    "tge_status",
  ],
): Promise<SurfResult<ProjectDetail>> {
  const params = { q, fields: fields.join(",") };
  return cached("/project/detail", params, () =>
    call<ProjectDetail>("/project/detail", params),
  );
}

export async function getMarketPrice(
  symbol: string,
  timeRange: "24h" | "7d" | "30d" | "90d" | "1y" = "30d",
): Promise<SurfResult<MarketMetricPoint[]>> {
  const params = { symbol, time_range: timeRange };
  return cached("/market/price", params, () =>
    call<MarketMetricPoint[]>("/market/price", params),
  );
}

export async function getMarketRanking(
  limit = 100,
  sortBy: "market_cap" | "change_24h" | "volume_24h" = "market_cap",
): Promise<SurfResult<MarketTopCoin[]>> {
  const params = { limit, sort_by: sortBy };
  return cached("/market/ranking", params, () =>
    call<MarketTopCoin[]>("/market/ranking", params),
  );
}

export async function getFearGreed(): Promise<SurfResult<FearGreedPoint[]>> {
  return cached("/market/fear-greed", {}, () =>
    call<FearGreedPoint[]>("/market/fear-greed", {}),
  );
}

export async function getETFFlows(
  symbol: "BTC" | "ETH" = "BTC",
): Promise<SurfResult<ETFFlowItem[]>> {
  const params = { symbol };
  return cached("/market/etf", params, () =>
    call<ETFFlowItem[]>("/market/etf", params),
  );
}

export async function getOnchainIndicator(
  symbol: string,
  metric: string,
): Promise<SurfResult<MarketMetricPoint[]>> {
  const params = { symbol, metric };
  return cached("/market/onchain-indicator", params, () =>
    call<MarketMetricPoint[]>("/market/onchain-indicator", params),
  );
}

export async function getTokenHolders(
  address: string,
  chain = "ethereum",
  limit = 20,
): Promise<SurfResult<TokenHolder[]>> {
  const params = { address, chain, limit, include: "labels" };
  return cached("/token/holders", params, () =>
    call<TokenHolder[]>("/token/holders", params),
  );
}

export async function getTokenTransfers(
  address: string,
  chain = "ethereum",
  limit = 20,
): Promise<SurfResult<TokenTransfer[]>> {
  const params = { address, chain, limit };
  return cached("/token/transfers", params, () =>
    call<TokenTransfer[]>("/token/transfers", params),
  );
}

export async function getTokenDexTrades(
  address: string,
  chain = "ethereum",
  limit = 20,
): Promise<SurfResult<DexTrade[]>> {
  const params = { address, chain, limit };
  return cached("/token/dex-trades", params, () =>
    call<DexTrade[]>("/token/dex-trades", params),
  );
}

export async function getTokenTokenomics(
  symbol: string,
): Promise<SurfResult<TokenUnlockPoint[]>> {
  const params = { symbol };
  return cached("/token/tokenomics", params, () =>
    call<TokenUnlockPoint[]>("/token/tokenomics", params),
  );
}

export async function getMindshare(
  q: string,
  interval: "5m" | "1h" | "1d" | "7d" = "1d",
  fromIso?: string,
): Promise<SurfResult<MindsharePoint[]>> {
  const params: Record<string, string | number | undefined> = { q, interval };
  if (fromIso) params.from = fromIso;
  return cached("/social/mindshare", params, () =>
    call<MindsharePoint[]>("/social/mindshare", params),
  );
}

export async function getSentiment(q: string): Promise<SurfResult<SentimentItem>> {
  const params = { q };
  return cached("/social/sentiment", params, () =>
    call<SentimentItem>("/social/sentiment", params),
  );
}

export async function getSmartFollowersHistory(
  q: string,
  limit = 30,
): Promise<SurfResult<SmartFollowerPoint[]>> {
  const params = { q, limit };
  return cached("/social/smart-followers/history", params, () =>
    call<SmartFollowerPoint[]>("/social/smart-followers/history", params),
  );
}

export async function getNewsFeed(
  project?: string,
  limit = 10,
): Promise<SurfResult<NewsArticle[]>> {
  const params: Record<string, string | number | undefined> = { limit };
  if (project) params.project = project;
  return cached("/news/feed", params, () =>
    call<NewsArticle[]>("/news/feed", params),
  );
}

export async function searchNews(
  q: string,
  limit = 50,
): Promise<SurfResult<NewsArticle[]>> {
  const params = { q, limit };
  return cached("/search/news", params, () =>
    call<NewsArticle[]>("/search/news", params),
  );
}

export async function getSocialRanking(
  limit = 10,
  timeRange: "24h" | "48h" | "7d" | "30d" = "7d",
  tag?: string,
): Promise<SurfResult<MindshareTopProject[]>> {
  const params: Record<string, string | number | undefined> = {
    limit,
    time_range: timeRange,
  };
  if (tag) params.tag = tag;
  return cached("/social/ranking", params, () =>
    call<MindshareTopProject[]>("/social/ranking", params),
  );
}

export async function getDefiRanking(
  metric: "tvl" | "fees" | "revenue" = "tvl",
  limit = 50,
): Promise<SurfResult<DefiProtocol[]>> {
  const params = { metric, limit };
  return cached("/project/defi-ranking", params, () =>
    call<DefiProtocol[]>("/project/defi-ranking", params),
  );
}

export async function searchProjects(
  q: string,
  limit = 10,
): Promise<SurfResult<ProjectSearchItem[]>> {
  const params = { q, limit };
  return cached("/search/project", params, () =>
    call<ProjectSearchItem[]>("/search/project", params),
  );
}

export async function searchWallets(
  q: string,
  limit = 10,
): Promise<SurfResult<WalletSearchItem[]>> {
  const params = { q, limit };
  return cached("/search/wallet", params, () =>
    call<WalletSearchItem[]>("/search/wallet", params),
  );
}

export async function getWalletDetail(
  address: string,
  fields: ("balance" | "tokens" | "labels" | "nft")[] = [
    "balance",
    "tokens",
    "labels",
    "nft",
  ],
): Promise<SurfResult<WalletDetail>> {
  const params = { address, fields: fields.join(",") };
  return cached("/wallet/detail", params, () =>
    call<WalletDetail>("/wallet/detail", params),
  );
}

export async function getWalletProtocols(
  address: string,
  limit = 50,
): Promise<SurfResult<WalletProtocol[]>> {
  const params = { address, limit };
  return cached("/wallet/protocols", params, () =>
    call<WalletProtocol[]>("/wallet/protocols", params),
  );
}

export async function getWalletNetWorth(
  address: string,
): Promise<SurfResult<NetWorthPoint[]>> {
  const params = { address };
  return cached("/wallet/net-worth", params, () =>
    call<NetWorthPoint[]>("/wallet/net-worth", params),
  );
}

export async function getWalletHistory(
  address: string,
  chain = "ethereum",
  limit = 20,
): Promise<SurfResult<WalletTxItem[]>> {
  const params = { address, chain, limit, include: "labels" };
  return cached("/wallet/history", params, () =>
    call<WalletTxItem[]>("/wallet/history", params),
  );
}

export async function getExchangePerp(
  pair: string,
  exchange: string = "binance",
): Promise<SurfResult<ExchangePerpSnapshot>> {
  // Normalise pair: accept both "BTCUSDT" and "BTC/USDT" forms.
  // The API expects "BTC/USDT" format.
  const normalisedPair = pair.includes("/")
    ? pair
    : pair.replace(/^([A-Z0-9]+)(USDT|USDC|USD|BTC|ETH)$/, "$1/$2");
  const params = { pair: normalisedPair, exchange, fields: "funding,oi" };
  return cached("/exchange/perp", params, () =>
    call<ExchangePerpSnapshot>("/exchange/perp", params),
  );
}

export async function getProjectDefiMetrics(
  q: string,
  metric: "tvl" | "fees" | "revenue" | "volume" | "users" = "fees",
  days = 30,
): Promise<SurfResult<DefiMetricPoint[]>> {
  const from = Math.floor(Date.now() / 1000) - days * 86400;
  const params = { q, metric, from };
  return cached("/project/defi/metrics", params, () =>
    call<DefiMetricPoint[]>("/project/defi/metrics", params),
  );
}

export async function getExchangeMarkets(
  base: string,
  limit = 100,
  type: "spot" | "swap" | "future" | "option" = "spot",
): Promise<SurfResult<ExchangeMarket[]>> {
  const params: Record<string, string | number | undefined> = { base, limit, type };
  return cached("/exchange/markets", params, () =>
    call<ExchangeMarket[]>("/exchange/markets", params),
  );
}

export async function getExchangePrice(
  pair: string,
  exchange: string,
): Promise<SurfResult<ExchangePriceTick[]>> {
  const params = { pair, exchange };
  return cached("/exchange/price", params, () =>
    call<ExchangePriceTick[]>("/exchange/price", params),
  );
}

export async function getFundRanking(
  metric: "tier" | "portfolio_count" = "portfolio_count",
  limit = 50,
): Promise<SurfResult<FundRow[]>> {
  const params = { metric, limit };
  return cached("/fund/ranking", params, () =>
    call<FundRow[]>("/fund/ranking", params),
  );
}

/**
 * Synthesises a recent-rounds feed by fetching fund-ranking (portfolio_count,
 * limit=50) and flattening all top_projects across funds, deduplicating by
 * project_id and sorting by invested_at desc.
 *
 * There is no dedicated /fund/recent-rounds endpoint; this is the canonical
 * way to surface cross-fund deal activity from the Surf API.
 */
export async function getRecentFundingRounds(
  limit = 50,
): Promise<SurfResult<FundTopProject[]>> {
  const res = await getFundRanking("portfolio_count", 50);
  if (!res.ok) return res;

  const seen = new Set<string>();
  const rounds: FundTopProject[] = [];
  for (const fund of res.data) {
    for (const proj of fund.top_projects ?? []) {
      if (!seen.has(proj.project_id)) {
        seen.add(proj.project_id);
        rounds.push(proj);
      }
    }
  }
  rounds.sort((a, b) => (b.invested_at ?? 0) - (a.invested_at ?? 0));
  return { ok: true, data: rounds.slice(0, limit), meta: res.meta };
}

export async function getVolatility30d(
  symbol: string,
): Promise<SurfResult<number | null>> {
  // Compute 30-day annualised volatility from daily price history.
  // We reuse the existing market-price endpoint rather than the technical
  // indicator endpoint (which does not expose a "volatility" indicator).
  const res = await getMarketPrice(symbol, "30d");
  if (!res.ok || res.data.length < 2) return { ok: true, data: null };
  const sorted = [...res.data].sort((a, b) => a.timestamp - b.timestamp);
  const logReturns: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1].value;
    const curr = sorted[i].value;
    if (prev > 0 && curr > 0) logReturns.push(Math.log(curr / prev));
  }
  if (logReturns.length < 2) return { ok: true, data: null };
  const mean = logReturns.reduce((a, v) => a + v, 0) / logReturns.length;
  const variance =
    logReturns.reduce((a, v) => a + (v - mean) ** 2, 0) /
    (logReturns.length - 1);
  // Annualise: multiply daily std dev by sqrt(365), express as percentage.
  const annualisedVol = Math.sqrt(variance * 365) * 100;
  return { ok: true, data: annualisedVol };
}

/** Settle a single SurfResult, returning data or null. */
export function unwrap<T>(r: SurfResult<T>): T | null {
  return r.ok ? r.data : null;
}

/** Batch helper: run several independent queries concurrently. */
export async function settleAll<T extends Record<string, Promise<SurfResult<unknown>>>>(
  promises: T,
): Promise<{
  [K in keyof T]: T[K] extends Promise<SurfResult<infer U>> ? SurfResult<U> : never;
}> {
  const keys = Object.keys(promises) as (keyof T)[];
  const values = await Promise.all(keys.map((k) => promises[k]));
  const out = {} as {
    [K in keyof T]: T[K] extends Promise<SurfResult<infer U>> ? SurfResult<U> : never;
  };
  keys.forEach((k, i) => {
    // @ts-expect-error - safe: we know the index/value alignment
    out[k] = values[i];
  });
  return out;
}
