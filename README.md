<div align="center">

# Surf Messari Replica

**An open-source replacement for Messari Pro — built on the Surf crypto data API.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Built with Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)
[![Surf API](https://img.shields.io/badge/Data-Surf%20API-22d3ee.svg)](https://www.asksurf.ai)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000.svg)](https://vercel.com/new/clone?repository-url=https://github.com/JamesDaizs/surf-messari-replica&env=SURF_API_KEY)

</div>

> Messari is sunsetting their $400–$1,500/year Lite and Pro tiers in 2026. **This is where their users go next.** Same panels — token overview, on-chain analysis, social mindshare, tokenomics, news, comparable analysis — at $99/mo, with a free tier that covers most personal use.

[**Deploy to Vercel →**](https://vercel.com/new/clone?repository-url=https://github.com/JamesDaizs/surf-messari-replica&env=SURF_API_KEY&envDescription=Get%20your%20free%20Surf%20API%20key%20at%20asksurf.ai&envLink=https://www.asksurf.ai) &nbsp;·&nbsp; [**Get a free Surf API key →**](https://www.asksurf.ai)

---

Messari built much of crypto's research vocabulary over the last decade. With their Pro tier shutting down to focus on Enterprise ($50K+/year), tens of thousands of analysts, traders, and treasury teams need somewhere new to go. This project is that place — open-source, MIT-licensed, fork-friendly, and powered end-to-end by the [Surf API](https://www.asksurf.ai).

## What's included

### Pages

- **`/`** — Research hub. Featured tokens with sparklines, latest reports grid, protocol reporting carousel, top-bar search.
- **`/asset/[symbol]`** — The flagship page (10 sections, Messari-clone layout):
  - Top metrics block (Spot Vol 24H, Mcap, FDV, Mindshare, X Notable Posts, Supply, Sentiment, Mcap/FDV, Sector Ranking, Futures Volume, Open Interest, Funding Rate, Volatility 30D)
  - Big chart with **Price / Fees / Mindshare** tabs
  - Unlocks progress bar (% of total supply unlocked)
  - About & Links (API ID with copy, Block Explorer, Website, Whitepaper, GitHub, Social)
  - Top Markets table (top 10 trading pairs with % of total volume)
  - News & Insights (real recent articles, project-tagged)
  - ROI table (1H / 24H / 7D / 30D / 90D / 1Y × USD / BTC)
  - Daily Unlock Schedule (next 5 days)
  - Related peer cards (4 tokens with sparklines)
  - Tabs: Overview / On-chain / Social / Tokenomics / News
- **`/signals`** — Mindshare Tracker. Time-range chips (1D-6M), sector filters, mindshare-ranked asset table, mindshare heatmap, market overview rail (Total MC + Fear/Greed).
- **`/news`** — Filterable news feed. Sub-sidebar (Recommended / All / Videos & Podcasts), search box, news table.
- **`/intel`** — Notable events feed. Key Developments + Token Unlocks sub-nav, urgency badges.
- **`/fundraising`** — VC leaderboard (top funds by deals + capital deployed) + recent funding rounds feed.
- **`/markets`** — Top 50 tokens by market cap, fear/greed gauge, BTC + ETH ETF flows, top 30 DeFi protocols by TVL.
- **`/wallet/[address]`** — Cross-chain portfolio (40+ EVM chains), DeFi positions, net worth time series, recent transactions. ENS auto-resolves — pass `vitalik.eth` directly.
- **`/compare?a=BTC&b=ETH`** — Side-by-side fundamentals with the better metric highlighted in each row.
- **`/watchlists`** — Tokens you've saved (browser localStorage). The "Alert Me" button on any asset page adds a token here.
- **`/help`** — Docs link + FAQ.

### Behavior

- **Real Surf API data** on every panel — nothing is mocked.
- **Dark mode default** (Messari Pro aesthetic), light toggle stored in localStorage.
- **Server components** for data, **client components** only where state is needed (chart tab switcher, copy-to-clipboard, watchlists).
- **Suspense boundaries with skeleton fallbacks** on every async panel — slow endpoints don't block faster ones.
- **Graceful empty states** — long-tail tokens lacking some data hide panels rather than error.
- **Typed Surf wrappers** in `lib/surf.ts` — no `any`, no surprise field access.
- **MIT licensed** — fork, customize, deploy, sell.

## 5-minute setup

```bash
git clone https://github.com/JamesDaizs/surf-messari-replica.git
cd surf-messari-replica
bun install
cp .env.example .env.local

# Get a key at https://www.asksurf.ai (free tier covers most use cases)
echo "SURF_API_KEY=sk-your-key-here" >> .env.local

bun dev
# → http://localhost:3000
```

Don't have bun? `npm install && npm run dev` works fine — bun is just faster.

### Local-dev shortcut: use the Surf CLI

If you've already authenticated the [Surf CLI](https://docs.asksurf.ai) on your machine (`surf auth --api-key sk-…`), you can leave `SURF_API_KEY` blank in `.env.local`. The wrapper detects this and shells out to your local `surf` binary instead. Production deploys must set the env var.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/JamesDaizs/surf-messari-replica&env=SURF_API_KEY&envDescription=Get%20your%20free%20Surf%20API%20key%20at%20asksurf.ai&envLink=https://www.asksurf.ai)

The Vercel template is preconfigured: it asks for one env var (`SURF_API_KEY`) and ships. Free Vercel + free Surf = $0 to run a personal research terminal.

## How it works

```
┌─────────────────────────────┐
│  Browser                    │  Server Components stream HTML.
│  React 19 · Tailwind · dark │  Recharts handles client-side viz.
└──────────────┬──────────────┘
               │ HTML stream
               ▼
┌─────────────────────────────┐
│  Next.js 16 (App Router)    │  Every panel is a server component
│  app/asset/[symbol]/page    │  that calls the typed wrapper below.
└──────────────┬──────────────┘
               │ TypeScript fn calls
               ▼
┌─────────────────────────────┐
│  lib/surf.ts                │  • Reads SURF_API_KEY from env
│  Typed wrapper, 60s cache   │  • 29 endpoints exposed as functions
│  unstable_cache + dedupe    │  • Returns SurfResult<T> = ok | error
└──────────────┬──────────────┘
               │ HTTPS Bearer
               ▼
┌─────────────────────────────┐
│  api.asksurf.ai/gateway/v1  │  Surf data platform — market, on-chain,
│                             │  social, news, wallet, DeFi, ETF, tokenomics,
│                             │  exchange, fund, project metrics.
└─────────────────────────────┘
```

### How we authenticate

Every server-side request to the Surf API carries a Bearer token:

```ts
fetch("https://api.asksurf.ai/gateway/v1/...", {
  headers: { Authorization: `Bearer ${process.env.SURF_API_KEY}` },
});
```

The base URL and auth scheme follow Surf's [public API conventions](https://www.asksurf.ai/docs). We never expose `SURF_API_KEY` client-side — every fetch happens in a server component or a Next.js API route.

### Surf endpoints we use (29)

| Surf endpoint | Used in | Purpose |
|---|---|---|
| `/project/detail` | Asset, Compare, Wallet | Overview, token info, supply, funding, team, contracts, social, TGE status |
| `/project/defi/metrics` | Asset chart | Daily fees time series for the Fees tab |
| `/project/defi/ranking` | Markets | Top DeFi protocols by TVL |
| `/market/price` | Asset, ROI table, Related cards | Price history (multiple time ranges) |
| `/market/price/indicator` | Asset (BTC) | NUPL on-chain indicator |
| `/market/ranking` | Home, Markets, Signals | Top tokens by market cap |
| `/market/fear-greed` | Markets, Signals | Sentiment gauge |
| `/market/etf` | Markets | BTC + ETH spot ETF flow leaderboard |
| `/exchange/markets` | Asset | Trading pairs across exchanges |
| `/exchange/price` | Asset | Per-pair last price for volume sort |
| `/exchange/perp` | Asset | Funding rate + open interest |
| `/token/holders` | Asset | Top holders with entity labels |
| `/token/transfers` | Asset | Recent transfer history |
| `/token/dex-trades` | Asset | Latest DEX activity |
| `/token/tokenomics` | Asset, Unlocks bar, Daily schedule | Unlock schedule + allocation breakdown |
| `/social/ranking` | Signals | Mindshare-ranked assets |
| `/social/mindshare` | Asset, Signals heatmap | Time-series mindshare |
| `/social/sentiment` | Asset | Sentiment score |
| `/social/smart-followers/history` | Asset | Smart-follower count trend |
| `/news/feed` | Asset, News, Intel, Research hub | Project-tagged + recent news |
| `/search/news` | News | Full-text news search |
| `/search/project` | Top-bar search | Token / project autocomplete |
| `/search/wallet` | Top-bar search | Wallet autocomplete |
| `/wallet/detail` | Wallet | Cross-chain portfolio (40+ chains), tokens, NFTs, labels |
| `/wallet/protocols` | Wallet | DeFi positions across protocols |
| `/wallet/net-worth` | Wallet | Net worth time series |
| `/wallet/history` | Wallet | Recent EVM transactions |
| `/fund/ranking` | Fundraising | VC leaderboard by deals + capital deployed |
| `/fund/portfolio` | Fundraising | Portfolio composition for each fund |

Volatility 30D on the asset page is computed locally from `/market/price` log-return std dev — no extra endpoint required.

All endpoints are smoke-tested in `scripts/smoke-test.ts`:

```bash
bun run smoke
# → 29/29 passed
```

## Customize

### Add a new panel

Every panel is just an async server component that imports the typed wrapper.

```tsx
// components/asset/whale-activity.tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { getTokenTransfers } from "@/lib/surf";
import { formatUSD } from "@/lib/utils";

export async function WhaleActivity({ contract }: { contract: string }) {
  const res = await getTokenTransfers(contract, "ethereum", 50);
  if (!res.ok) return null;
  const whales = res.data.filter((t) => (t.amount_usd ?? 0) > 1_000_000);
  return (
    <Card>
      <CardHeader><CardTitle>Whale activity (&gt;$1M)</CardTitle></CardHeader>
      <CardContent>
        {whales.map((t) => <div key={t.tx_hash}>{formatUSD(t.amount_usd)}</div>)}
      </CardContent>
    </Card>
  );
}
```

Drop it into `app/asset/[symbol]/page.tsx`. Done.

### Change branding

- Logo / favicon: `public/favicon.svg` and `components/layout/TopBar.tsx`.
- Colors: `app/globals.css` — `--primary`, `--background`, `--accent`, `--muted` etc.
- Site title / metadata: `app/layout.tsx`.

### Add a route

The App Router maps folders to URLs. To add `/funds`:

```
app/funds/page.tsx          ← server component, default export
```

Reach for `getProjectDetail`, `searchProjects`, `getFundRanking`, etc. from `@/lib/surf`.

## Messari Pro → Surf Messari Replica

| Messari Pro feature | Equivalent here |
|---|---|
| Asset profile pages | `/asset/[symbol]` — 10-section Messari-clone layout with Overview / On-chain / Social / Tokenomics / News tabs |
| Tokenomics view | Unlock progress bar + Daily Unlock Schedule + allocation breakdown in the Tokenomics tab |
| On-chain analytics | Top holders + transfers + DEX trades + NUPL (BTC) in the On-chain tab |
| Social signals | `/signals` mindshare tracker with sector filters + heatmap; per-asset mindshare time series + sentiment + smart-follower trend |
| News aggregator | `/news` filterable feed + per-asset news on each `/asset/[symbol]` page |
| Comparables | `/compare?a=X&b=Y` side-by-side metrics with auto-highlighted leader |
| Markets dashboard | `/markets` with top tokens + fear/greed + ETF flows + DeFi rankings |
| Wallet research | `/wallet/[address]` with cross-chain portfolio + DeFi + net worth + history (ENS auto-resolves) |
| Funding & VC | `/fundraising` VC leaderboard + recent rounds; per-asset funding rounds + team in the Overview tab |
| Notable events | `/intel` events feed by category (Infrastructure / Security / Regulatory / Governance) |
| Watchlists | `/watchlists` with Alert Me button on every asset page (localStorage v1) |
| Search | Top-bar autocomplete handles tokens, projects, and wallets |
| Top Markets | `/asset/[symbol]` Top Markets section showing top 10 pairs by volume |
| ROI comparison | `/asset/[symbol]` ROI table — periods × USD/BTC |

What's not included yet (see roadmap):

- LLM-powered research summaries (planned for v2 as opt-in)
- Real-time websocket streams (Surf has REST polling; we use 60s server cache)
- Off-chain SQL workbench (Surf has `/onchain/sql` — easy to add)
- Smart Money / Prediction Markets / VC Holdings / Compound Insights tabs on the asset page (Phase 2)
- Wallet Forensics page at `/intel/wallet/[address]` (Phase 2)
- DeFi Risk Dashboard at `/spotlight` (Phase 2)

## Roadmap

**Phase 2 — Surf-unique differentiation:**
- [ ] **Smart Money** tab on asset page — top wallets holding token + their PnL + cross-token portfolio
- [ ] **Prediction Markets** tab — Polymarket / Kalshi markets where the token is subject
- [ ] **VC Holdings** tab — which VCs hold this token, deal history
- [ ] **Compound Insights** tab — pre-baked cross-domain queries
- [ ] **Wallet Forensics** at `/intel/wallet/[address]` — DeBank-quality profile + labels + cross-chain DeFi + social mentions
- [ ] **DeFi Risk Dashboard** at `/spotlight` — health-factor heatmap across Aave / Compound / Spark / Morpho

**Other:**
- [ ] Optional LLM summaries via opt-in API key (Anthropic / OpenAI / etc.)
- [ ] Custom SQL workbench using `/onchain/sql`
- [ ] Side-by-side > 2 asset comparison
- [ ] Token category leaderboards (`MEME`, `AI`, `RWA`, etc.)
- [ ] Embed mode — share a single panel as an iframe
- [ ] Account-bound watchlists (currently localStorage-only)

PRs welcome.

## Contributing

```bash
git clone https://github.com/JamesDaizs/surf-messari-replica.git
cd surf-messari-replica
bun install
bun dev                  # → http://localhost:3000
bun run smoke            # → verifies all 29 endpoints
bun run build            # → production build check
bunx tsc --noEmit        # → TypeScript strict check
```

This repo follows conventional commits. Open an issue first for anything bigger than a one-line fix.

## Data attribution

All data is provided by [Surf](https://www.asksurf.ai). Surf Messari Replica is an unaffiliated open-source UI on top of Surf's [public API](https://www.asksurf.ai/docs). Surf's pricing: free tier (covers casual research), $99/mo Pro tier (covers serious research), enterprise tiers for teams.

Messari is a trademark of Messari, Inc. This project is not affiliated with or endorsed by Messari — it's a community open-source migration target as Pro sunsets.

## License

[MIT](LICENSE) — fork, deploy, modify, sell. No restrictions on commercial use.
