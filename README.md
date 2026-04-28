<div align="center">

# Open Surf Research

**The open-source replacement for Messari Pro — built on the Surf crypto data API.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Built with Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)
[![Surf API](https://img.shields.io/badge/Data-Surf%20API-22d3ee.svg)](https://www.asksurf.ai)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000.svg)](https://vercel.com/new/clone?repository-url=https://github.com/asksurf-ai/open-surf-research&env=SURF_API_KEY)

</div>

> Messari is sunsetting their $400–$1,500/year Lite and Pro tiers in 2026. **This is where their users go next.** Same panels — token overview, on-chain analysis, social mindshare, tokenomics, news, comparable analysis — at $99/mo, with a free tier that covers most use cases.

[**Deploy to Vercel →**](https://vercel.com/new/clone?repository-url=https://github.com/asksurf-ai/open-surf-research&env=SURF_API_KEY&envDescription=Get%20your%20free%20Surf%20API%20key%20at%20asksurf.ai&envLink=https://www.asksurf.ai) &nbsp;·&nbsp; [**Get a free Surf API key →**](https://www.asksurf.ai)

---

Messari built much of crypto's research vocabulary over the last decade. With their Pro tier shutting down to focus on Enterprise ($50K+/year), tens of thousands of analysts, traders, and treasury teams need somewhere new to go. Open Surf Research is that place — open-source, MIT-licensed, fork-friendly, and powered end-to-end by the [Surf API](https://www.asksurf.ai).

## What's included

- **`/`** — Search bar, featured tokens with live prices, value-prop hero, demo links.
- **`/asset/[symbol]`** — The flagship page. Tabs for Overview / On-chain / Social / Tokenomics / News, plus a 30-day price chart, top holders, recent transfers, DEX trades, mindshare, sentiment, smart-follower trends, unlock schedules, and project funding history.
- **`/wallet/[address]`** — Cross-chain portfolio (40+ EVM chains), DeFi positions, net-worth time series, recent transactions. ENS auto-resolves — pass `vitalik.eth` directly.
- **`/markets`** — Top 50 tokens by market cap, fear-and-greed index, BTC/ETH ETF flows, top 30 DeFi protocols by TVL.
- **`/compare?a=BTC&b=ETH`** — Side-by-side fundamentals (price, MC, FDV, supply, social, funding) with the better metric highlighted in each row.

All pages use **real Surf API data**, **dark mode by default** (Messari Pro aesthetic), **responsive layout**, **graceful empty states**, and **typed Surf wrappers** (no `any`).

## 5-minute setup

```bash
git clone https://github.com/asksurf-ai/open-surf-research.git
cd open-surf-research
bun install
cp .env.example .env.local

# Get a key at https://www.asksurf.ai (free tier covers most use cases)
echo "SURF_API_KEY=sk-your-key-here" >> .env.local

bun dev
# → http://localhost:3000
```

Don't have bun? `npm install` and `npm run dev` work fine — bun is just faster.

### Local-dev shortcut: use the Surf CLI

If you've already authenticated the [Surf CLI](https://docs.asksurf.ai) on your machine (`surf auth --api-key sk-…`), you can leave `SURF_API_KEY` blank in `.env.local`. The wrapper detects this and shells out to your local `surf` binary instead. Production deploys must set the env var.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/asksurf-ai/open-surf-research&env=SURF_API_KEY&envDescription=Get%20your%20free%20Surf%20API%20key%20at%20asksurf.ai&envLink=https://www.asksurf.ai)

The Vercel template is preconfigured: it asks for one env var (`SURF_API_KEY`) and ships. Free tier of Vercel + free tier of Surf = $0 to run a personal research terminal.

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
│  Typed wrapper, 60s cache   │  • 21 endpoints exposed as functions
│  unstable_cache + dedupe    │  • Returns SurfResult<T> = ok | error
└──────────────┬──────────────┘
               │ HTTPS Bearer
               ▼
┌─────────────────────────────┐
│  api.asksurf.ai/gateway/v1  │  Surf data platform — market, on-chain,
│                             │  social, news, wallet, DeFi, ETF, tokenomics.
└─────────────────────────────┘
```

### Endpoints we use

| Surf endpoint | Used in | Purpose |
|---|---|---|
| `/project/detail` | Asset, Compare | Overview, token info, supply, funding, team, contracts, social, TGE status |
| `/market/price` | Asset | 30-day price chart |
| `/market/ranking` | Home, Markets | Top tokens by market cap |
| `/market/fear-greed` | Markets | Sentiment gauge |
| `/market/etf` | Markets | BTC + ETH ETF flow leaderboard |
| `/market/onchain-indicator` | Asset (BTC) | NUPL on-chain indicator |
| `/token/holders` | Asset | Top 15 holders with entity labels |
| `/token/transfers` | Asset | Recent transfer history |
| `/token/dex-trades` | Asset | Latest DEX activity |
| `/token/tokenomics` | Asset | Unlock schedule + allocation breakdown |
| `/social/mindshare` | Asset | Time-series mindshare |
| `/social/sentiment` | Asset | Sentiment score |
| `/social/smart-followers/history` | Asset | Smart-follower count trend |
| `/news/feed` | Asset | Project-tagged news |
| `/project/defi-ranking` | Markets | Top DeFi protocols by TVL |
| `/search/project` | Search | Token / project autocomplete |
| `/search/wallet` | Search | Wallet autocomplete |
| `/wallet/detail` | Wallet | Cross-chain portfolio, tokens, NFTs, labels |
| `/wallet/protocols` | Wallet | DeFi positions across protocols |
| `/wallet/net-worth` | Wallet | Net worth time series |
| `/wallet/history` | Wallet | Recent EVM transactions |

All 21 endpoints are smoke-tested in `scripts/smoke-test.ts`:

```bash
bun run scripts/smoke-test.ts
# → 21/21 passed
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
      <CardHeader><CardTitle>Whale activity (>$1M)</CardTitle></CardHeader>
      <CardContent>
        {whales.map((t) => <div key={t.tx_hash}>{formatUSD(t.amount_usd)}</div>)}
      </CardContent>
    </Card>
  );
}
```

Drop it into `app/asset/[symbol]/page.tsx`. Done.

### Change branding

- Logo / favicon: `public/favicon.svg` and the wave emoji in `components/site-header.tsx`.
- Colors: `app/globals.css` — `--primary`, `--background`, `--accent` etc.
- Site title / metadata: `app/layout.tsx`.

### Add a route

The App Router maps folders to URLs. To add `/funds`:

```
app/funds/page.tsx          ← server component, default export
```

Reach for `getProjectDetail`, `searchProjects`, etc. from `@/lib/surf`.

## Messari Pro → Open Surf Research

| Messari Pro feature | Equivalent here |
|---|---|
| Asset profile pages | `/asset/[symbol]` with Overview / On-chain / Social / Tokenomics / News tabs |
| Tokenomics view | Unlock schedule chart + allocation breakdown in the Tokenomics tab |
| On-chain analytics | Top holders + transfers + DEX trades + NUPL (BTC) in the On-chain tab |
| Social signals | Mindshare time series + sentiment + smart-follower trend |
| News aggregator | `/news/feed` per project, sourced from Surf's indexed news |
| Comparables | `/compare?a=X&b=Y` side-by-side metrics with auto-highlighted leader |
| Markets dashboard | `/markets` with top tokens + fear/greed + ETF flows + DeFi rankings |
| Wallet research | `/wallet/[address]` with cross-chain portfolio + DeFi + net worth + history (ENS auto-resolves) |
| Funding & team | Funding rounds + team members in the Overview tab |
| Search | Top-bar autocomplete handles tokens, projects, and wallets |

What's not included (yet — see roadmap):

- LLM-powered research summaries (planned for v2 as opt-in)
- Custom watchlists / portfolios (requires auth — opinion: stay stateless for v1)
- Real-time websocket streams (Surf has REST polling; we use 60s server cache)
- Off-chain SQL workbench (Surf has `/onchain/sql` — easy to add)

## Roadmap

- [ ] Watchlists with `localStorage` (no backend needed)
- [ ] Optional LLM summaries via opt-in API key (Anthropic / OpenAI / etc.)
- [ ] Prediction-market panel (Polymarket / Kalshi via Surf endpoints)
- [ ] Custom SQL workbench using `/onchain/sql`
- [ ] Side-by-side > 2 asset comparison
- [ ] Token category leaderboards (`MEME`, `AI`, `RWA`, etc.)
- [ ] Embed mode — share a single panel as an iframe

PRs welcome.

## Contributing

```bash
git clone https://github.com/asksurf-ai/open-surf-research.git
cd open-surf-research
bun install
bun dev                      # → http://localhost:3000
bun run scripts/smoke-test.ts  # → verifies all 21 endpoints
bun run build                # → production build check
bun run typecheck            # → TypeScript strict
```

This repo follows conventional commits. Open an issue first for anything bigger than a one-line fix.

## Data attribution

All data is provided by [Surf](https://www.asksurf.ai). Open Surf Research is an unaffiliated open-source UI on top of that API. Surf's pricing: free tier (covers casual research), $99/mo Pro tier (covers serious research), enterprise tiers for teams.

Messari is a trademark of Messari, Inc. This project is not affiliated with or endorsed by Messari — it's the community's open-source migration target as Pro sunsets.

## License

[MIT](LICENSE) — fork, deploy, modify, sell. No restrictions on commercial use.
