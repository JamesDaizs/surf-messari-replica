# Surf Research v2 — Design Spec

**Date:** 2026-04-27
**Status:** Approved · ready for implementation planning
**Approach:** Faithful Messari clone (data-only) + Surf-unique bonus tabs
**Total scope:** ~2 weeks
**Constraint:** No LLM / AI features in v2. All panels are data-driven from the Surf API.

---

## 1. Goal

Bring the open-source Surf Research repo to feature parity with messari.io's research surface (asset detail page + Signals + News + Intel + Fundraising) using only data Surf already exposes, then add Surf-only differentiation (Smart Money, Prediction Markets, VC Holdings, Compound Insights, Wallet Forensics, DeFi Risk) that Messari structurally cannot match.

## 2. Information Architecture

### Sidebar (10 items)

| Item | Route | Content |
|---|---|---|
| Home | `/home` | v2.5 placeholder (post-login dashboard) |
| **Research** (default) | `/` | Existing research hub |
| Spotlight | `/spotlight` | DeFi Risk Dashboard + mindshare velocity movers |
| Datasets | `/markets` | Existing markets page (label changed from "Markets") |
| Signals | `/signals` | Mindshare Tracker (Messari clone, data-only) |
| News | `/news` | Filterable news feed |
| Intel | `/intel` | Notable events feed; sub-route `/intel/wallet/[address]` for Wallet Forensics |
| Fundraising | `/fundraising` | VC portfolio activity, deal flow, fund rankings |
| Watchlists | `/watchlists` | localStorage-saved tokens (v1) |
| Help | `/help` | Light docs link page |

### Routes preserved (no change)
`/asset/[symbol]`, `/wallet/[address]`, `/compare`, `/migrate`

### Routes removed
`/copilot` (cut — was AI chat interface)

## 3. Asset Detail Page Spec

The headline page. 10 sections vertically (section 11 "Media carousel" cut). 4 Surf-only tabs above the section stack.

### Tab bar (above all sections)

| Tab | Default? | Content |
|---|---|---|
| Overview | ✅ default | All 10 sections below |
| Smart Money | — | Top wallets holding token, entry prices, recent flow, cross-token portfolio |
| Prediction Markets | — | Polymarket / Kalshi markets where token is subject, implied odds, trade volume |
| VC Holdings | — | Crypto VCs holding token, deal history, fund activity |
| Compound Insights | — | Pre-baked cross-domain queries (Smart Money × Sentiment, Whales × Mindshare divergence, etc.) |

### Overview tab sections (1-10)

| # | Section | Position | Surf endpoints | Notes |
|---|---|---|---|---|
| 1 | Top Metrics block | left 30% | `project-detail`, `market-price`, `social-mindshare`, `exchange-perp`, `market-price-indicator` | 14 metrics: Spot Vol 24H, Mcap, FDV, Mindshare gauge, X Notable Posts, Circ/Max/Total Supply, Sentiment 24H/7D, Mcap/FDV, Sector Ranking, Futures Volume, Open Interest, Funding Rate, Volatility 30D |
| 2 | Big chart | right 70% | `market-price`, `project-defi-metrics` (fees), `social-mindshare` | Tabs: Price / Fees / Mindshare. Time range: 12H / 1D / 1W / 1M / 1Y / MAX. Multi-series add. |
| 3 | Unlocks progress bar | full width | `token-tokenomics` | "X% Completed" + Explore Unlocks CTA |
| 4 | About & Links | left 30% | `project-detail --fields contracts,social` | Structured rows: API ID / Governance Forum / Block Explorer / Social / Resources / Content / Analytics |
| 5 | Top Markets table | left 30% | `exchange-markets`, `exchange-price` | Top 10 pairs by % of total volume, with progress bars |
| 6 | News & Insights | right 70% | `news-feed --project X` | Simple article list with category filter chip. **No AI tabs.** |
| 7 | Research carousel | full width | existing component | Branded "State of X" cards |
| 8 | ROI table | left | `market-price` historical | 6 periods × 3 reference (USD / token / Sub-Sectors) = 18 cells |
| 9 | Daily Unlock Schedule | right | `token-tokenomics` granular | Day-by-day cards (next 5 days) with $, %, status |
| 10 | Related cards | full width | `project-detail` peer field | 4 peer projects with sparklines |

## 4. New Pages — Faithful Messari clones

### `/signals` — Mindshare Tracker

**Components:**
- Time range chips: 1D / 1W / 1M / 3M / 6M
- Sector chips: Curated / Blue Chips / Degen / AI / DeFi / DePIN / Meme / Networks / Stablecoins / Watchlists
- Tabs: Assets / Sectors / Sub-Sectors
- Main table: # / Asset / Mindshare % / 1M %Chg / Mcap / Mcap 1M %Chg / Current Sentiment / Sentiment 1M Chg
- Mindshare Heatmap treemap
- Right rail: Market Overview (Total MC, Crypto Sentiment) + Topics tab + X Posts tab + KOLs tab

**Surf endpoints:** `social-ranking`, `social-mindshare`, `social-sentiment`, `market-fear-greed`, `social-tweets`

**Differs from Messari:** No "Why?" AI tooltip column.

### `/news`

**Components:**
- Sub-sidebar: Recommended News (active) / All News / Videos & Podcasts (videos may be empty)
- Filters: Search / Asset / Watchlist / Source / Category / Sub-Category
- News table: Headline / Date / Source / Assets / Category / Sub-Category

**Surf endpoints:** `news-feed`, `search-news`, `news-detail`

**Differs from Messari:** No Daily Recaps AI summary cards.

### `/intel`

**Components:**
- Sub-sidebar: Key Developments > Notable Events / All Events / Global / Infrastructure / Security / Regulatory / Governance · Token Unlocks > Unlocks Tracker / Allocation Analysis
- Filters: Search / Asset / Watchlist / Urgency / Category / Sub-Category / Impact / Status / Tags
- Events table: Event / Assets / Urgency / Status / Category / Sub-Category

**Surf endpoints:** `news-feed` filtered to high-impact, `project-detail` events field, `token-tokenomics`, `search-airdrop-activities`

### `/fundraising`

**Components:**
- VC fund leaderboard (rankings by deal count, capital deployed)
- Recent funding rounds feed (last 50)
- Filter by category, stage, geography
- Click fund → fund detail page (portfolio composition)
- Click project → asset detail page

**Surf endpoints:** `fund-ranking`, `fund-portfolio`, `fund-detail`, `fund-search`, `project-detail --fields funding`

### `/watchlists`

- v1: localStorage-based, no backend
- Tokens added via "Alert Me" button on asset page
- Display: cards with current price / 24h change / mindshare delta

### `/help`

- Light page with FAQ + link out to docs.asksurf.ai

## 5. Surf-Unique Pages

### `/intel/wallet/[address]` — Wallet Forensics

Sub-route of `/intel`. Replaces Messari's nothing-here-for-individual-addresses.

**Components:**
- Header: address / ENS / entity label / total net worth across 61 chains
- Cross-chain portfolio breakdown (existing `wallet-detail`)
- DeFi positions (existing `wallet-protocols`)
- Net worth time series (existing `wallet-net-worth`)
- **Token approvals at risk** — list of unlimited approvals with risk score
- **Smart contracts deployed by this address** — Etherscan-style lookup
- **Social mentions** — `search-social-posts --q 0x...`
- **Related wallets** — addresses that frequently transact with this one

**Surf endpoints:** `wallet-detail`, `wallet-protocols`, `wallet-net-worth`, `wallet-history`, `wallet-labels-batch`, `wallet-transfers`, `search-social-posts`

### `/spotlight` — DeFi Risk Dashboard

**Components:**
- Health-factor heatmap across Aave / Compound / Spark / Morpho
- Wallets at risk of liquidation (sorted by $ at risk)
- Recent liquidation events
- Mindshare velocity movers (large 24h delta in social mindshare)

**Surf endpoints:** `wallet-protocols` aggregated, `social-ranking` with delta sort, `onchain-sql` for liquidation events

## 6. Asset Page Bonus Tabs (Surf-Only)

### Smart Money tab

| Section | Content | Endpoint |
|---|---|---|
| Top Wallets | Top 20 wallets holding token, sorted by USD value | `token-holders` + `wallet-labels-batch` |
| Recent Flow | Wallet inflows/outflows over 7d | `token-transfers` aggregated |
| Smart Money Cohort | Subset with "smart money" labels (VC, fund, whale) | `wallet-labels-batch` filter |
| Cross-Holdings | What else these wallets hold (top 5 tokens by frequency) | `wallet-protocols` aggregated |

### Prediction Markets tab

| Section | Content | Endpoint |
|---|---|---|
| Active Polymarket markets | Markets where token is subject | `polymarket-search --q $TOKEN` |
| Active Kalshi markets | Same | `kalshi-search --q $TOKEN` |
| Implied probabilities | Side-by-side YES/NO across markets | `polymarket-prices` + `kalshi-prices` |
| Trade volume | Recent activity | `polymarket-volumes` |

### VC Holdings tab

| Section | Content | Endpoint |
|---|---|---|
| VC owners | Funds holding token | `fund-search` filtered by holdings |
| Deal history | All funding rounds for project | `project-detail --fields funding` |
| Recent fund activity | What these VCs bought/sold elsewhere | `fund-portfolio` |

### Compound Insights tab

Cross-domain queries pre-baked, each its own panel:

| Panel | Logic |
|---|---|
| Smart Money × Positive Sentiment | Wallets buying token in past 7d AND social sentiment improving |
| Mindshare vs Price Divergence | Mindshare up but price flat (or vice versa) — leading indicator |
| Prediction Market vs Spot | Polymarket "Will X reach Y" vs current spot price gap |
| Whale Rotation | Top 10 wallets — where did capital come from / go to |

## 7. Implementation Phases

### Week 1 — Messari parity (data-only)
1. Asset page sections 3-5, 8-10 (Unlocks bar / About&Links / Top Markets / ROI / Daily Unlocks / Related)
2. `/signals` page
3. `/news` page
4. `/intel` page
5. `/fundraising` page
6. `/watchlists` page (localStorage)
7. `/help` page (light)
8. Remove AI hooks from existing pages (cover authors → "Surf Research", drop 🎧 icons, remove "Ask Surf AI" / "Create Your Own Report" buttons, remove "Copilot" sidebar item)

### Week 2 — Surf differentiation
1. Smart Money tab on asset page
2. Prediction Markets tab on asset page
3. VC Holdings tab on asset page
4. Compound Insights tab on asset page
5. `/intel/wallet/[address]` Wallet Forensics page
6. `/spotlight` DeFi Risk Dashboard

## 8. Decisions Locked

- ❌ No LLM / AI features in v2 (no "Create Your Own Report", no "Ask Surf AI", no AI summaries, no AI tooltips)
- ❌ No `/copilot` page (cut from sidebar too)
- ❌ No 🎧 audio icons / playback
- ❌ No Bitcoin Media carousel (section 11)
- ❌ No analyst pen-names on report cards (use "Surf Research" attribution)
- ✅ Watchlists v1 = localStorage only (account-bound deferred to v2.5 when login flow exists)
- ✅ Help page = link out to existing Surf docs (not local FAQ)
- ✅ Build agent runs split into 2 (one per week of scope)

## 9. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Build agent runs out of context on 2-week scope | Split into 2 agent runs (one per week) |
| Surf endpoints rate-limit during dev | Use existing 60s `unstable_cache` wrapper |
| `wallet-history` / `wallet-transfers` reject ENS | Existing fix: resolve via wallet-detail first |
| Layout breaks on mobile (Messari is desktop-first) | Sections 4-10 collapse into accordion below 768px |
| 10-section asset page becomes slow | Server-render sections 1-2; lazy-load 3-10 below the fold |
| Polymarket / Kalshi search returns no matches for niche tokens | Empty state with explanation: "No prediction markets yet for $TOKEN" |
| Wallet Forensics page is heavy (multi-endpoint fetch) | Each panel as Suspense boundary with skeleton |

## 10. Out of Scope (deferred to v2.5+)

- LLM-generated research reports
- Conversational Copilot / Ask Surf AI
- Audio playback for reports
- Account login + backend watchlists
- Mobile app
- Email alerts (Alert Me button → just adds to watchlist for now, no notifications)
- Embed mode (single panel as iframe)
- 3-way+ comparison
- AI image generation for cover art (current programmatic gradients ship)
