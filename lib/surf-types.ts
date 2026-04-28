/**
 * Typed shapes for the Surf API endpoints we use.
 *
 * These were derived by running the actual `surf <command> --help` schema dumps
 * and by hitting each endpoint with --json. Fields marked `?` are optional in
 * the upstream response. Unknown extra fields are tolerated — we keep types
 * narrow to what we actually render.
 */

export type SurfMeta = {
  cached?: boolean;
  credits_used?: number;
  limit?: number;
  offset?: number;
  total?: number;
  empty_reason?: string;
};

export type SurfEnvelope<T> = {
  data: T;
  meta?: SurfMeta;
  error?: { code: string; message: string };
};

// ---------- project-detail ----------

export type ProjectOverview = {
  id?: string;
  name: string;
  slug?: string;
  token_symbol?: string;
  description?: string;
  website?: string;
  logo_url?: string;
  chains?: string[];
  tags?: string[];
  exchanges?: string[];
  tge_status?: string;
  x_handle?: string;
  x_followers?: number;
  x_id?: string;
};

export type TokenInfo = {
  symbol: string;
  name?: string;
  image?: string;
  price_usd?: number;
  market_cap_usd?: number;
  fdv?: number;
  volume_24h?: number;
  high_24h?: number;
  low_24h?: number;
  all_time_high?: number;
  all_time_low?: number;
  circulating_supply?: number;
  total_supply?: number;
  max_supply?: number;
  price_change_24h?: number;
  price_change_7d?: number;
  price_change_30d?: number;
};

export type Tokenomics = {
  circulating_supply?: number;
  total_supply?: number;
  max_supply?: number;
  market_cap_usd?: number;
  fdv?: number;
};

export type FundingRound = {
  amount?: number;
  date?: string;
  round_name?: string;
  investors?: string[];
};

export type Funding = {
  total_raise?: number;
  rounds?: FundingRound[];
};

export type TeamMember = {
  name: string;
  role?: string;
  image?: string;
  social_links?: Record<string, string>;
};

export type ContractEntry = {
  address: string;
  chain: string;
  label?: string;
};

export type SocialLinks = {
  twitter?: { handle?: string; followers_count?: number };
  discord?: { url?: string };
  github?: { url?: string };
  telegram?: { url?: string };
  reddit?: { url?: string };
};

export type TgeStatus = {
  current_status?: string;
  last_event_time?: number;
  exchanges?: string[];
};

export type ProjectDetail = {
  overview?: ProjectOverview;
  token_info?: TokenInfo;
  tokenomics?: Tokenomics;
  funding?: Funding;
  team?: { members?: TeamMember[] };
  contracts?: { contracts?: ContractEntry[] };
  social?: SocialLinks;
  tge_status?: TgeStatus;
};

// ---------- market-price ----------

export type MarketMetricPoint = {
  metric?: string;
  symbol?: string;
  timestamp: number;
  value: number;
};

// ---------- market-ranking ----------

export type MarketTopCoin = {
  rank: number;
  symbol: string;
  name: string;
  image?: string;
  price_usd: number;
  change_24h_pct: number;
  market_cap_usd: number;
  fdv?: number;
  high_24h: number;
  low_24h: number;
  ath?: number;
  atl?: number;
  circulating_supply?: number;
  total_supply?: number;
  max_supply?: number;
  volume_24h_usd?: number;
};

// ---------- market-fear-greed ----------

export type FearGreedPoint = {
  timestamp: number;
  value: number;
  classification?: string;
  price?: number;
};

// ---------- token-holders ----------

export type TokenHolder = {
  address: string;
  balance: string;
  percentage: number;
  entity_name?: string;
  entity_type?: string;
};

// ---------- token-transfers ----------

export type TokenTransfer = {
  amount: string;
  amount_usd?: number;
  symbol?: string;
  block_number?: number;
  timestamp: number;
  from_address: string;
  to_address: string;
  tx_hash: string;
};

// ---------- token-dex-trades ----------

export type DexTrade = {
  amount_usd: number;
  block_time: number;
  project: string;
  taker: string;
  token_pair?: string;
  token_bought_amount?: number;
  token_bought_symbol?: string;
  token_sold_amount?: number;
  token_sold_symbol?: string;
  tx_hash: string;
  version?: string;
};

// ---------- token-tokenomics (unlock schedule) ----------

export type UnlockAllocation = {
  name: string;
  amount: number;
};

export type TokenUnlockPoint = {
  timestamp: number;
  unlock_amount: number;
  allocations?: UnlockAllocation[];
};

// ---------- social ----------

export type MindsharePoint = { timestamp: number; value: number };

export type SentimentItem = {
  project_id?: string;
  project_name?: string;
  symbol?: string;
  sentiment_score: number;
};

export type SmartFollowerPoint = { date: string; count: number };

// ---------- social-ranking ----------

export type MindshareTopProject = {
  rank: number;
  project: { id: string; name: string; slug?: string };
  sentiment?: string;
  sentiment_score?: number;
  tags?: string[];
  token?: {
    id?: string;
    name?: string;
    symbol?: string;
    image?: string;
  };
  twitter?: {
    avatar_url?: string;
    display_name?: string;
    twitter_id?: string;
    x_handle?: string;
  };
};

// ---------- news ----------

export type NewsArticle = {
  id: string;
  title: string;
  summary?: string;
  url: string;
  source?: string;
  published_at: number;
  project_name?: string;
  project_id?: string;
};

// ---------- ETF ----------

export type ETFRow = {
  flow_usd: number;
  ticker: string;
};

export type ETFFlowItem = {
  timestamp: number;
  total_flow_usd?: number;
  etfs?: ETFRow[];
};

// ---------- DeFi ranking ----------

export type DefiProtocol = {
  name: string;
  symbol?: string;
  logo_url?: string;
  tvl?: number;
  fees?: number;
  revenue?: number;
  users?: number;
};

// ---------- search ----------

export type ProjectSearchItem = {
  id: string;
  name: string;
  slug?: string;
  symbol?: string;
  logo_url?: string;
  description?: string;
  chains?: string[];
  tags?: string[];
  tokens?: { id: string; name: string; symbol: string; image?: string }[];
};

export type WalletAddressEntry = { address: string; chain: string };

export type WalletSearchItem = {
  address: string;
  addresses?: WalletAddressEntry[];
  entity_name?: string;
  entity_type?: string;
  labels?: { label: string; confidence?: number }[];
};

// ---------- wallet ----------

export type WalletChainBalance = {
  chain: string;
  chain_id?: number;
  usd_value: number;
};

export type WalletEvmBalance = {
  address: string;
  total_usd: number;
  chain_balances?: WalletChainBalance[];
};

export type WalletEvmToken = {
  symbol: string;
  name?: string;
  balance: string;
  chain?: string;
  is_verified?: boolean;
  logo_url?: string;
  price?: number;
  usd_value?: number;
  token_address: string;
};

export type WalletSolToken = {
  symbol: string;
  name?: string;
  balance: string;
  decimals?: number;
  is_verified?: boolean;
  logo_url?: string;
  token_address: string;
};

export type WalletLabels = {
  address: string;
  entity_name?: string;
  entity_type?: string;
  labels?: { label: string; confidence?: number }[];
};

export type WalletNft = {
  contract_address: string;
  token_id: string;
  chain?: string;
  name?: string;
  collection_name?: string;
  image_url?: string;
  usd_price?: number;
};

export type WalletDetail = {
  active_chains?: WalletChainBalance[];
  evm_balance?: WalletEvmBalance;
  evm_tokens?: WalletEvmToken[];
  sol_balance?: { address: string; sol_balance: string };
  sol_tokens?: WalletSolToken[];
  labels?: WalletLabels;
  nft?: WalletNft[];
  errors?: { field: string; message: string }[];
};

// ---------- wallet-protocols ----------

export type ProtocolToken = {
  amount: number;
  chain?: string;
  name?: string;
  symbol: string;
  price?: number;
  token_address?: string;
};

export type ProtocolPosition = {
  name: string;
  balance_usd: number;
  supply_tokens?: ProtocolToken[];
  reward_tokens?: ProtocolToken[];
  borrow_tokens?: ProtocolToken[];
};

export type WalletProtocol = {
  name?: string;
  chain: string;
  logo_url?: string;
  positions?: ProtocolPosition[];
};

// ---------- wallet-net-worth ----------

export type NetWorthPoint = {
  timestamp: number;
  usd_value: number;
};

// ---------- wallet-history ----------

export type WalletTxItem = {
  tx_hash: string;
  timestamp: number;
  from_address: string;
  to_address: string;
  value?: string;
  value_usd?: number;
  symbol?: string;
  chain?: string;
  status?: string;
  method?: string;
};

// ---------- project-defi-metrics ----------

/** Single data point returned by /project/defi/metrics. */
export type DefiMetricPoint = {
  timestamp: number;
  value: number;
};

// ---------- exchange-markets ----------

export interface ExchangeMarket {
  pair: string;
  base: string | null;
  quote: string | null;
  exchange: string;
  active: boolean | null;
  type: string | null;
  maker_fee: number | null;
  taker_fee: number | null;
}

// ---------- exchange-price ----------

export interface ExchangePriceTick {
  pair: string;
  exchange: string;
  last: number | null;
  bid: number | null;
  ask: number | null;
  high_24h: number | null;
  low_24h: number | null;
  change_24h_pct: number | null;
  volume_24h_base: number | null;
  timestamp: number | null;
}

// ---------- fund ----------

export interface FundTopProject {
  project_id: string;
  project_name: string;
  project_slug?: string;
  project_logo?: string;
  invested_at?: number;
  is_lead: boolean;
  recent_raise?: number;
  total_raise?: number;
}

export interface FundRow {
  id: string;
  name: string;
  image?: string;
  tier: number;
  type?: string;
  invested_projects_count: number;
  top_projects: FundTopProject[];
}

// ---------- exchange-perp ----------

export interface ExchangePerpFunding {
  exchange: string;
  funding_rate: number | null;
  index_price: number | null;
  interval: string | null;
  mark_price: number | null;
  next_funding: string | null;
  pair: string;
}

export interface ExchangePerpOpenInterest {
  exchange: string;
  open_interest_amount: number | null;
  open_interest_usd: number | null;
  pair: string;
  timestamp: number | null;
}

export interface ExchangePerpSnapshot {
  pair: string;
  exchange: string;
  funding?: ExchangePerpFunding;
  open_interest?: ExchangePerpOpenInterest;
}

