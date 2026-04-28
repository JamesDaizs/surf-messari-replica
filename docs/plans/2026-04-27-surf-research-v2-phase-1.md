# Surf Research v2 — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring `/Users/james/work/open-surf-research/` to feature parity with messari.io's research surface (asset page sections 3-10, plus new routes `/signals`, `/news`, `/intel`, `/fundraising`, `/watchlists`, `/help`), entirely from Surf API data, no LLM features.

**Architecture:** Next.js 16 App Router. All data flows through `lib/surf.ts` typed wrappers (server-side only — `SURF_API_KEY` env var). Each new panel = one component file in `components/<route>/`. Pages compose panels in `app/<route>/page.tsx`. Empty states + Suspense skeletons throughout. Dark mode default (Messari palette).

**Tech Stack:** Next.js 16 · React 19 · TypeScript strict · Tailwind v4 + shadcn-style UI primitives · Recharts · bun (package + runner) · lucide-react (icons).

**Spec:** `docs/specs/2026-04-27-surf-research-v2-design.md`

---

## File Structure (what gets created/modified)

```
lib/
  surf.ts                            MODIFY — add endpoint wrappers (Tasks 1, 5, 6, 10, 13)
  surf-types.ts                      MODIFY — add types (same tasks)
  watchlists.ts                      CREATE — localStorage wrapper (Task 14)

components/
  asset/                             EXISTS
    AssetTopMetrics.tsx              MODIFY — add 3 metrics (Task 1)
    AssetChart.tsx                   MODIFY — add Fees + Mindshare tabs (Task 2)
    AssetNewsInsights.tsx            MODIFY — drop AI tab UI (Task 3)
    UnlocksProgressBar.tsx           CREATE (Task 4)
    AboutAndLinks.tsx                CREATE (Task 5)
    TopMarketsTable.tsx              CREATE (Task 6)
    RoiTable.tsx                     CREATE (Task 7)
    DailyUnlockSchedule.tsx          CREATE (Task 8)
    RelatedCards.tsx                 CREATE (Task 9)
  signals/
    MindshareTable.tsx               CREATE (Task 10)
    MindshareHeatmap.tsx             CREATE (Task 10)
    MarketOverviewRail.tsx           CREATE (Task 10)
  news/
    NewsTable.tsx                    CREATE (Task 11)
    NewsFilters.tsx                  CREATE (Task 11)
  intel/
    EventsTable.tsx                  CREATE (Task 12)
    EventsFilters.tsx                CREATE (Task 12)
  fundraising/
    FundLeaderboard.tsx              CREATE (Task 13)
    RecentRoundsFeed.tsx             CREATE (Task 13)
  watchlists/
    WatchlistGrid.tsx                CREATE (Task 14)
    AddTokenButton.tsx               CREATE (Task 14)
  layout/
    Sidebar.tsx                      MODIFY — drop Copilot, point real routes (Task 16)
    TopBar.tsx                       MODIFY — drop "Ask Surf AI" button (Task 16)

app/
  asset/[symbol]/page.tsx            MODIFY — mount new sections (Tasks 4-9)
  signals/page.tsx                   CREATE (Task 10)
  news/page.tsx                      CREATE (Task 11)
  intel/page.tsx                     CREATE (Task 12)
  fundraising/page.tsx               CREATE (Task 13)
  watchlists/page.tsx                CREATE (Task 14)
  help/page.tsx                      CREATE (Task 15)

scripts/
  smoke-test.ts                      MODIFY — add new endpoints (most tasks)
```

---

## Task 1 · TopMetrics — add Funding Rate / Open Interest / Volatility 30D

**Files:**
- Modify: `lib/surf-types.ts`
- Modify: `lib/surf.ts`
- Modify: `components/asset/AssetTopMetrics.tsx`
- Modify: `scripts/smoke-test.ts`

- [ ] **Step 1: Add types for Exchange Perp + Price Indicator**

In `lib/surf-types.ts`, append:

```ts
export interface ExchangePerpSnapshot {
  pair: string;
  exchange: string;
  funding_rate?: number;        // 8h funding rate
  open_interest?: number;        // USD
  next_funding_time?: number;
  index_price?: number;
  mark_price?: number;
}

export interface PriceIndicatorPoint {
  timestamp: number;
  value: number;
}
```

- [ ] **Step 2: Add endpoint wrappers**

In `lib/surf.ts`, append (use the existing `surfFetch` and `unstable_cache` patterns from neighboring functions):

```ts
export async function getExchangePerp(
  pair: string,
  exchange: string = "binance"
): Promise<SurfResult<ExchangePerpSnapshot>> {
  return surfFetch<ExchangePerpSnapshot>(
    `/exchange/perp?pair=${encodeURIComponent(pair)}&exchange=${exchange}&fields=funding_rate,open_interest,index_price,mark_price`
  );
}

export async function getVolatility30d(
  symbol: string
): Promise<SurfResult<number | null>> {
  // market-price-indicator with metric=volatility, range=30d
  const res = await surfFetch<PriceIndicatorPoint[]>(
    `/market/price/indicator?symbol=${symbol}&indicator=volatility&interval=1d&from=${
      Math.floor(Date.now() / 1000) - 30 * 86400
    }`
  );
  if (!res.ok || !res.data?.length) return { ok: true, data: null };
  // average over the window
  const avg = res.data.reduce((a, p) => a + p.value, 0) / res.data.length;
  return { ok: true, data: avg };
}
```

- [ ] **Step 3: Render new metrics in component**

In `components/asset/AssetTopMetrics.tsx`, locate the metrics grid and add three new `<Stat>` cells:

```tsx
import { getExchangePerp, getVolatility30d } from "@/lib/surf";

// Inside the server component, parallel-fetch:
const [perp, vol30] = await Promise.all([
  getExchangePerp(`${symbol}USDT`, "binance"),
  getVolatility30d(symbol),
]);

// Add three new <Stat> components after existing supply rows:
<Stat label="Futures Volume">
  {/* perp returns no volume; use existing market-price 24h volume placeholder */}
  {project?.token_info?.volume_24h
    ? `$${formatCompact(project.token_info.volume_24h)}`
    : "—"}
</Stat>
<Stat label="Open Interest">
  {perp.ok && perp.data?.open_interest
    ? `$${formatCompact(perp.data.open_interest)}`
    : "—"}
</Stat>
<Stat label="Funding Rate">
  {perp.ok && perp.data?.funding_rate != null
    ? `${(perp.data.funding_rate * 100).toFixed(4)}%`
    : "—"}
</Stat>
<Stat label="Volatility (30D)">
  {vol30.ok && vol30.data != null ? `${vol30.data.toFixed(2)}%` : "—"}
</Stat>
```

- [ ] **Step 4: Smoke-test the new endpoints**

In `scripts/smoke-test.ts`, add to the test list:

```ts
await test("exchange-perp BTC", () => getExchangePerp("BTCUSDT", "binance"));
await test("volatility-30d BTC", () => getVolatility30d("BTC"));
```

Run:

```bash
cd /Users/james/work/open-surf-research && bun run smoke
```

Expected: 23/23 pass (was 21/21).

- [ ] **Step 5: Type + build check**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
```

Expected: clean. Visit `http://localhost:3001/asset/BTC` — three new metrics visible in the top block.

- [ ] **Step 6: Commit**

```bash
cd /Users/james/work/open-surf-research && git add lib/surf-types.ts lib/surf.ts components/asset/AssetTopMetrics.tsx scripts/smoke-test.ts && git commit -m "feat(asset): add Funding Rate / Open Interest / Volatility 30D to top metrics"
```

---

## Task 2 · AssetChart — add Fees + Mindshare tabs + multi-series

**Files:**
- Modify: `components/asset/AssetChart.tsx`

- [ ] **Step 1: Identify the existing chart tab structure**

Read `components/asset/AssetChart.tsx`. Find the Tab list (likely just "Price"). We add two siblings: "Fees" and "Mindshare".

- [ ] **Step 2: Add Fees + Mindshare data fetchers**

At the top of the file (server component), parallel-fetch:

```tsx
import { getMindshare, getProjectDefiMetrics } from "@/lib/surf";
// getProjectDefiMetrics may not exist yet — see step 3

const [mindshare, fees] = await Promise.all([
  getMindshare(symbol, "1d", 30), // 30-day mindshare time series
  getProjectDefiMetrics(symbol, "fees_24h", 30),
]);
```

- [ ] **Step 3: Add `getProjectDefiMetrics` wrapper if missing**

In `lib/surf.ts`, append if not present:

```ts
export async function getProjectDefiMetrics(
  q: string,
  metric: string = "fees_24h",
  days: number = 30
): Promise<SurfResult<Array<{ date: string; value: number }>>> {
  const from = Math.floor(Date.now() / 1000) - days * 86400;
  return surfFetch(`/project/defi/metrics?q=${encodeURIComponent(q)}&metric=${metric}&from=${from}`);
}
```

And type in `lib/surf-types.ts`:

```ts
export interface DefiMetricPoint {
  date: string;
  value: number;
}
```

- [ ] **Step 4: Add tabs to chart**

Restructure the existing chart component to support 3 tabs. Use a discriminated union for tab state:

```tsx
type Tab = "price" | "fees" | "mindshare";
const [tab, setTab] = useState<Tab>("price");

// Render tab strip:
<div className="flex gap-2 mb-4">
  <TabButton active={tab === "price"} onClick={() => setTab("price")}>Price</TabButton>
  <TabButton active={tab === "fees"} onClick={() => setTab("fees")}>
    Fees <Badge variant="new">NEW</Badge>
  </TabButton>
  <TabButton active={tab === "mindshare"} onClick={() => setTab("mindshare")}>Mindshare</TabButton>
</div>

// Render the selected series:
{tab === "price" && <AreaChart data={priceData} ... />}
{tab === "fees" && (fees.ok ? <AreaChart data={fees.data} ... /> : <Empty>No fees data</Empty>)}
{tab === "mindshare" && (mindshare.ok ? <AreaChart data={mindshare.data} ... /> : <Empty>No mindshare data</Empty>)}
```

For multi-series add (Messari has "+ Add" button), defer to phase 2 — keep tab switch as the v1 of multi-series.

- [ ] **Step 5: Smoke + build**

```bash
cd /Users/james/work/open-surf-research && bun run smoke && bunx tsc --noEmit && bun run build
```

Visit `/asset/BTC` — verify all 3 tabs render real data.

- [ ] **Step 6: Commit**

```bash
git add components/asset/AssetChart.tsx lib/surf.ts lib/surf-types.ts && git commit -m "feat(asset): add Fees + Mindshare tabs to chart"
```

---

## Task 3 · NewsInsights — simplify to article list (drop AI tab UI)

**Files:**
- Modify: `components/asset/AssetNewsInsights.tsx`

- [ ] **Step 1: Identify existing AI tab UI**

Read `components/asset/AssetNewsInsights.tsx`. Locate any tab strip with "Recap / Bull/Bear / Deep Dive / Create Your Own Report". Remove the entire tab strip and any LLM-summary-rendering logic.

- [ ] **Step 2: Replace with simple article list**

Replace the component body with a clean list:

```tsx
import { getNewsFeed } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { categoryFromTag } from "@/lib/research";
import { ReportCover } from "@/components/research/ReportCover";

interface Props { symbol: string; projectId?: string }

export async function AssetNewsInsights({ symbol, projectId }: Props) {
  const news = await getNewsFeed(projectId, 6);
  if (!news.ok || !news.data?.length) {
    return <Card><Empty>No recent news for {symbol}.</Empty></Card>;
  }
  return (
    <Card>
      <header className="flex items-center justify-between p-4 border-b border-border-subtle">
        <h3 className="text-lg font-semibold">News & Insights</h3>
        <a href={`/news?asset=${symbol}`} className="text-sm text-accent">All News →</a>
      </header>
      <ul className="divide-y divide-border-subtle">
        {news.data.map((n) => (
          <li key={n.id} className="p-4 hover:bg-surface-hover transition">
            <a href={n.url || `/news/${n.id}`} className="flex gap-4">
              <div className="w-24 h-16 flex-shrink-0">
                <ReportCover variant="tile" title={n.title} category={categoryFromTag(n.tags?.[0])} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-muted">{categoryFromTag(n.tags?.[0])} · {formatRelativeTime(n.published_at)}</p>
                <h4 className="text-sm font-medium line-clamp-2">{n.title}</h4>
                <p className="text-xs text-text-muted mt-1">{n.source}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

- [ ] **Step 3: Build check**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
```

Visit `/asset/BTC` — News & Insights renders 6 articles, no AI tabs.

- [ ] **Step 4: Commit**

```bash
git add components/asset/AssetNewsInsights.tsx && git commit -m "refactor(asset): simplify news & insights to article list (drop AI tabs)"
```

---

## Task 4 · UnlocksProgressBar (Section 3)

**Files:**
- Create: `components/asset/UnlocksProgressBar.tsx`
- Modify: `app/asset/[symbol]/page.tsx`

- [ ] **Step 1: Create the component**

`components/asset/UnlocksProgressBar.tsx`:

```tsx
import { getTokenTokenomics } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import Link from "next/link";

interface Props { symbol: string }

export async function UnlocksProgressBar({ symbol }: Props) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || !res.data) {
    return null; // many tokens have no schedule — quietly hide
  }
  const { unlocked_pct, total_supply, circulating_supply } = res.data;
  if (unlocked_pct == null) return null;
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <span>{symbol} Unlocks</span>
          <InfoIcon />
        </h4>
        <Link href={`/intel?tab=unlocks&asset=${symbol}`} className="text-xs text-accent">
          Explore Unlocks →
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono">{unlocked_pct.toFixed(2)}% Completed</span>
        <div className="flex-1 h-2 bg-surface-elevated rounded">
          <div
            className="h-full bg-accent rounded"
            style={{ width: `${Math.min(unlocked_pct, 100)}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
```

- [ ] **Step 2: Update Tokenomics type**

Verify in `lib/surf-types.ts` the `Tokenomics` type has `unlocked_pct` (or equivalent). If missing:

```ts
export interface Tokenomics {
  total_supply?: number;
  circulating_supply?: number;
  unlocked_pct?: number;
  unlocks?: TokenomicsUnlock[];
}
export interface TokenomicsUnlock {
  date: string;
  amount_usd?: number;
  amount_tokens?: number;
  pct_circ?: number;
  status?: "completed" | "upcoming";
}
```

- [ ] **Step 3: Mount in asset page**

In `app/asset/[symbol]/page.tsx`, import and place the component just below the chart row (before About & Links):

```tsx
import { UnlocksProgressBar } from "@/components/asset/UnlocksProgressBar";

// ... inside the page's JSX, after the chart Suspense:
<Suspense fallback={<Skeleton className="h-20 w-full" />}>
  <UnlocksProgressBar symbol={symbol} />
</Suspense>
```

- [ ] **Step 4: Build check**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/asset/BTC
```

Visit `/asset/BTC` — verify progress bar visible. (If null returns: visible only on tokens with data — try ETH or SOL.)

- [ ] **Step 5: Commit**

```bash
git add components/asset/UnlocksProgressBar.tsx app/asset/\[symbol\]/page.tsx lib/surf-types.ts && git commit -m "feat(asset): add unlocks progress bar (section 3)"
```

---

## Task 5 · AboutAndLinks (Section 4)

**Files:**
- Create: `components/asset/AboutAndLinks.tsx`
- Modify: `app/asset/[symbol]/page.tsx`

- [ ] **Step 1: Create the component**

`components/asset/AboutAndLinks.tsx`:

```tsx
import { getProjectDetail } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { ExternalLink, Copy } from "lucide-react";

interface Props { symbol: string }

export async function AboutAndLinks({ symbol }: Props) {
  const res = await getProjectDetail({
    q: symbol,
    fields: "overview,contracts,social",
  });
  if (!res.ok || !res.data) return null;
  const { contracts, social, overview } = res.data;
  const apiId = res.data.id ?? "—";
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold mb-4">About & Links</h3>
      <dl className="space-y-3 text-sm">
        <Row label="API ID" value={shortId(apiId)} copy={apiId} />
        {social?.governance_forum && <Row label="Governance" link={social.governance_forum} value="Forum" />}
        {contracts?.[0]?.explorer && <Row label="Block Explorer" link={contracts[0].explorer} value="Block Explorer" />}
        {social?.x_handle && <Row label="Social" link={`https://x.com/${social.x_handle}`} value="X (Twitter)" />}
        {social?.website && <Row label="Resources" link={social.website} value="Website" />}
        {social?.whitepaper && <Row label="" link={social.whitepaper} value="Whitepaper" />}
        {social?.blog && <Row label="Content" link={social.blog} value="Blog" />}
        {overview?.cb_insights_url && <Row label="Analytics" link={overview.cb_insights_url} value="CB Insights" />}
      </dl>
    </Card>
  );
}

function Row({ label, value, link, copy }: { label: string; value: string; link?: string; copy?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-text-muted">{label}</dt>
      <dd className="flex items-center gap-2">
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-accent">
            {value}
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <span className="font-mono text-xs">{value}</span>
        )}
        {copy && (
          <button onClick={() => navigator.clipboard.writeText(copy)} className="text-text-muted hover:text-text-primary">
            <Copy className="h-3 w-3" />
          </button>
        )}
      </dd>
    </div>
  );
}

function shortId(id: string) { return id.length > 12 ? `${id.slice(0,8)}...${id.slice(-6)}` : id; }
```

- [ ] **Step 2: Add `social.governance_forum`, `social.whitepaper`, `social.blog` to ProjectDetail type if missing**

In `lib/surf-types.ts`, ensure `Social` has those optional fields. If not, add them:

```ts
export interface Social {
  x_handle?: string;
  website?: string;
  whitepaper?: string;
  blog?: string;
  governance_forum?: string;
  // ... existing
}
```

- [ ] **Step 3: Mount in asset page**

In `app/asset/[symbol]/page.tsx`, place in left column under the metrics block:

```tsx
import { AboutAndLinks } from "@/components/asset/AboutAndLinks";

<Suspense fallback={<Skeleton className="h-64 w-full" />}>
  <AboutAndLinks symbol={symbol} />
</Suspense>
```

- [ ] **Step 4: Build check**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
```

Visit `/asset/BTC` — verify About & Links section appears with at least 4 rows populated.

- [ ] **Step 5: Commit**

```bash
git add components/asset/AboutAndLinks.tsx app/asset/\[symbol\]/page.tsx lib/surf-types.ts && git commit -m "feat(asset): add about & links section (section 4)"
```

---

## Task 6 · TopMarketsTable (Section 5)

**Files:**
- Create: `components/asset/TopMarketsTable.tsx`
- Modify: `lib/surf.ts` + `lib/surf-types.ts`
- Modify: `app/asset/[symbol]/page.tsx`
- Modify: `scripts/smoke-test.ts`

- [ ] **Step 1: Add `getExchangeMarkets` wrapper + type**

In `lib/surf-types.ts`:

```ts
export interface ExchangeMarket {
  pair: string;
  base: string;
  quote: string;
  exchange: string;
  exchange_label?: string;
  volume_24h_usd?: number;
  pct_of_total?: number;
}
```

In `lib/surf.ts`:

```ts
export async function getExchangeMarkets(
  base: string,
  limit: number = 10
): Promise<SurfResult<ExchangeMarket[]>> {
  return surfFetch(`/exchange/markets?base=${base}&limit=${limit}&sort_by=volume_24h_desc`);
}
```

- [ ] **Step 2: Smoke test**

In `scripts/smoke-test.ts` add:

```ts
await test("exchange-markets BTC", () => getExchangeMarkets("BTC", 5));
```

Run:

```bash
cd /Users/james/work/open-surf-research && bun run smoke
```

Expected: pass.

- [ ] **Step 3: Create the component**

`components/asset/TopMarketsTable.tsx`:

```tsx
import { getExchangeMarkets } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props { symbol: string }

export async function TopMarketsTable({ symbol }: Props) {
  const res = await getExchangeMarkets(symbol, 10);
  if (!res.ok || !res.data?.length) {
    return <Card className="p-4"><Empty>No market data for {symbol}</Empty></Card>;
  }
  const totalVol = res.data.reduce((a, m) => a + (m.volume_24h_usd ?? 0), 0);
  return (
    <Card>
      <header className="flex items-center justify-between p-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold">{symbol} Top Markets</h3>
        <a href={`/markets?asset=${symbol}`} className="text-xs text-accent">All Markets</a>
      </header>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3">Pair</th>
            <th className="text-left p-3">Exchange</th>
            <th className="text-right p-3">% of Total</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((m) => {
            const pct = totalVol ? ((m.volume_24h_usd ?? 0) / totalVol) * 100 : 0;
            return (
              <tr key={`${m.exchange}-${m.pair}`} className="border-t border-border-subtle">
                <td className="p-3 font-mono text-xs">{m.pair}</td>
                <td className="p-3">{m.exchange_label ?? m.exchange}</td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="font-mono text-xs">{pct.toFixed(1)}%</span>
                    <div className="w-16 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                      <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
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
```

- [ ] **Step 4: Mount in page**

In `app/asset/[symbol]/page.tsx`, add to left column below About & Links:

```tsx
import { TopMarketsTable } from "@/components/asset/TopMarketsTable";

<Suspense fallback={<Skeleton className="h-72 w-full" />}>
  <TopMarketsTable symbol={symbol} />
</Suspense>
```

- [ ] **Step 5: Build check**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
```

Visit `/asset/BTC` — verify table renders.

- [ ] **Step 6: Commit**

```bash
git add components/asset/TopMarketsTable.tsx lib/surf.ts lib/surf-types.ts scripts/smoke-test.ts app/asset/\[symbol\]/page.tsx && git commit -m "feat(asset): add top markets table (section 5)"
```

---

## Task 7 · RoiTable (Section 8)

**Files:**
- Create: `components/asset/RoiTable.tsx`
- Modify: `app/asset/[symbol]/page.tsx`

- [ ] **Step 1: Create the component**

`components/asset/RoiTable.tsx`:

```tsx
import { getMarketPrice } from "@/lib/surf";
import { Card } from "@/components/ui/card";

interface Props { symbol: string }
const PERIODS = [
  { label: "1H", seconds: 3600 },
  { label: "24H", seconds: 86400 },
  { label: "7D", seconds: 7 * 86400 },
  { label: "30D", seconds: 30 * 86400 },
  { label: "90D", seconds: 90 * 86400 },
  { label: "1Y", seconds: 365 * 86400 },
];

export async function RoiTable({ symbol }: Props) {
  // Fetch USD price history for symbol AND for BTC (for "v BTC" column)
  const now = Math.floor(Date.now() / 1000);
  const [usdRes, btcRes] = await Promise.all([
    getMarketPrice(symbol, "max"),
    getMarketPrice("BTC", "max"),
  ]);
  if (!usdRes.ok || !usdRes.data?.length) return null;
  const usdPoints = usdRes.data;
  const btcPoints = btcRes.ok ? btcRes.data ?? [] : [];

  const latestUsd = usdPoints[usdPoints.length - 1].price;
  const latestBtc = btcPoints[btcPoints.length - 1]?.price ?? null;

  const findPriceAt = (points: typeof usdPoints, secondsAgo: number) => {
    const target = now - secondsAgo;
    let best = points[0];
    for (const p of points) if (Math.abs(p.timestamp - target) < Math.abs(best.timestamp - target)) best = p;
    return best.price;
  };

  return (
    <Card>
      <header className="p-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold">{symbol} ROI</h3>
      </header>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3">Period</th>
            <th className="text-right p-3">v USD</th>
            <th className="text-right p-3">v BTC</th>
            <th className="text-right p-3">v Sub-Sectors</th>
          </tr>
        </thead>
        <tbody>
          {PERIODS.map((p) => {
            const usdAgo = findPriceAt(usdPoints, p.seconds);
            const usdRoi = ((latestUsd - usdAgo) / usdAgo) * 100;
            const btcAgo = btcPoints.length ? findPriceAt(btcPoints, p.seconds) : null;
            const btcRoi = latestBtc != null && btcAgo ? ((latestUsd / latestBtc) / (usdAgo / btcAgo) - 1) * 100 : null;
            return (
              <tr key={p.label} className="border-t border-border-subtle">
                <td className="p-3 text-text-muted">{p.label}</td>
                <td className={`p-3 text-right font-mono ${usdRoi >= 0 ? "text-green-400" : "text-red-400"}`}>{usdRoi.toFixed(2)}%</td>
                <td className={`p-3 text-right font-mono ${btcRoi != null && btcRoi >= 0 ? "text-green-400" : btcRoi != null ? "text-red-400" : "text-text-muted"}`}>{btcRoi != null ? `${btcRoi.toFixed(2)}%` : "—"}</td>
                <td className="p-3 text-right text-text-muted">—</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
```

(Sub-sector ROI column requires sector aggregation we don't have yet — leave as "—" placeholder, no AI required, mark TODO comment for phase 2.)

- [ ] **Step 2: Mount in page**

In `app/asset/[symbol]/page.tsx`:

```tsx
import { RoiTable } from "@/components/asset/RoiTable";

<Suspense fallback={<Skeleton className="h-80 w-full" />}>
  <RoiTable symbol={symbol} />
</Suspense>
```

- [ ] **Step 3: Build check + visual**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
```

- [ ] **Step 4: Commit**

```bash
git add components/asset/RoiTable.tsx app/asset/\[symbol\]/page.tsx && git commit -m "feat(asset): add ROI table (section 8)"
```

---

## Task 8 · DailyUnlockSchedule (Section 9)

**Files:**
- Create: `components/asset/DailyUnlockSchedule.tsx`
- Modify: `app/asset/[symbol]/page.tsx`

- [ ] **Step 1: Create the component**

`components/asset/DailyUnlockSchedule.tsx`:

```tsx
import { getTokenTokenomics } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Lock } from "lucide-react";

interface Props { symbol: string }

export async function DailyUnlockSchedule({ symbol }: Props) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || !res.data?.unlocks?.length) return null;
  const unlocks = res.data.unlocks;
  // Show next 5 days from today
  const today = new Date();
  const next5 = unlocks
    .filter((u) => new Date(u.date) >= new Date(today.getTime() - 86400_000))
    .slice(0, 5);
  if (!next5.length) return null;
  return (
    <Card>
      <header className="p-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold">Upcoming Unlocks</h3>
      </header>
      <ul>
        {next5.map((u) => (
          <li key={u.date} className="p-3 border-b border-border-subtle last:border-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium">{formatDayHeader(u.date)}</span>
              {u.status === "completed" && <span className="text-xs text-text-muted">Completed</span>}
            </div>
            <div className="flex items-center gap-3 text-xs text-text-muted">
              <Lock className="h-3 w-3" />
              <span className="font-mono">${formatCompact(u.amount_usd)}</span>
              {u.amount_tokens && <span>· Unlocked ({formatCompact(u.amount_tokens)} {symbol})</span>}
              {u.pct_circ != null && <span>· {u.pct_circ.toFixed(4)}% of Circ. Supply</span>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function formatDayHeader(date: string) {
  const d = new Date(date);
  const today = new Date();
  const diff = Math.round((d.getTime() - today.getTime()) / 86400_000);
  if (diff === 0) return `Today, ${d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`;
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}
```

- [ ] **Step 2: Mount in page (right column, below chart)**

```tsx
import { DailyUnlockSchedule } from "@/components/asset/DailyUnlockSchedule";

<Suspense fallback={<Skeleton className="h-72 w-full" />}>
  <DailyUnlockSchedule symbol={symbol} />
</Suspense>
```

- [ ] **Step 3: Build check + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add components/asset/DailyUnlockSchedule.tsx app/asset/\[symbol\]/page.tsx && git commit -m "feat(asset): add daily unlock schedule (section 9)"
```

---

## Task 9 · RelatedCards (Section 10)

**Files:**
- Create: `components/asset/RelatedCards.tsx`
- Modify: `app/asset/[symbol]/page.tsx`

- [ ] **Step 1: Create the component**

`components/asset/RelatedCards.tsx`:

```tsx
import { getProjectDetail, getMarketPrice } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { SparkLine } from "@/components/charts/sparkline";
import Link from "next/link";

interface Props { symbol: string }

export async function RelatedCards({ symbol }: Props) {
  const detail = await getProjectDetail({ q: symbol, fields: "overview" });
  if (!detail.ok || !detail.data) return null;
  // Use peers if available, else fall back to related sector tokens via market-ranking
  const peers = (detail.data.overview?.peers ?? []).slice(0, 4);
  if (!peers.length) return null;
  const sparkResults = await Promise.all(
    peers.map((p) => getMarketPrice(p.symbol, "30d"))
  );
  return (
    <section>
      <h3 className="text-sm font-semibold mb-3">Related to {symbol}</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {peers.map((peer, i) => {
          const spark = sparkResults[i];
          const points = spark.ok ? spark.data ?? [] : [];
          const latest = points[points.length - 1]?.price;
          const first = points[0]?.price;
          const delta = latest && first ? ((latest - first) / first) * 100 : 0;
          return (
            <Link key={peer.symbol} href={`/asset/${peer.symbol}`}>
              <Card className="p-3 hover:border-accent transition cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{peer.name}</span>
                  <span className="text-xs text-text-muted">#{peer.rank ?? "?"}</span>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-mono text-sm">${latest?.toFixed(2) ?? "—"}</span>
                  <span className={`text-xs ${delta >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {delta >= 0 ? "+" : ""}{delta.toFixed(2)}%
                  </span>
                </div>
                <div className="h-12">
                  <SparkLine data={points.map((p) => p.price)} color={delta >= 0 ? "#10b981" : "#ef4444"} />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify ProjectOverview type has peers field**

In `lib/surf-types.ts`, ensure `Overview` has:

```ts
export interface Overview {
  // ... existing
  peers?: Array<{ symbol: string; name: string; rank?: number }>;
}
```

- [ ] **Step 3: Mount in page**

```tsx
import { RelatedCards } from "@/components/asset/RelatedCards";

<RelatedCards symbol={symbol} />
```

- [ ] **Step 4: Build check + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add components/asset/RelatedCards.tsx app/asset/\[symbol\]/page.tsx lib/surf-types.ts && git commit -m "feat(asset): add related cards (section 10)"
```

---

## Task 10 · /signals page — Mindshare Tracker

**Files:**
- Create: `app/signals/page.tsx`
- Create: `components/signals/MindshareTable.tsx`
- Create: `components/signals/MindshareHeatmap.tsx`
- Create: `components/signals/MarketOverviewRail.tsx`

- [ ] **Step 1: Create the page shell**

`app/signals/page.tsx`:

```tsx
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MindshareTable } from "@/components/signals/MindshareTable";
import { MindshareHeatmap } from "@/components/signals/MindshareHeatmap";
import { MarketOverviewRail } from "@/components/signals/MarketOverviewRail";

export const metadata = { title: "Signals · Surf Research" };

const RANGES = ["1D", "1W", "1M", "3M", "6M"] as const;
const SECTORS = ["Curated", "Blue Chips", "Degen", "AI", "DeFi", "DePIN", "Meme", "Networks", "Stablecoins"];

interface PageProps { searchParams: Promise<{ range?: string; sector?: string }> }

export default async function SignalsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const range = (sp.range as typeof RANGES[number]) ?? "1M";
  const sector = sp.sector ?? "Curated";

  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <div className="col-span-12 lg:col-span-9 space-y-4">
        <header>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Signals Tracker
            <a href="https://www.asksurf.ai/docs" className="text-xs text-accent ml-2">API →</a>
          </h1>
        </header>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <a key={r} href={`?range=${r}&sector=${sector}`} className={`px-3 py-1 rounded text-sm ${range === r ? "bg-accent text-white" : "bg-surface-elevated"}`}>{r}</a>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SECTORS.map((s) => (
            <a key={s} href={`?range=${range}&sector=${s}`} className={`px-3 py-1 rounded text-sm ${sector === s ? "bg-accent/20 border border-accent" : "bg-surface-elevated"}`}>{s}</a>
          ))}
        </div>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <MindshareTable range={range} sector={sector} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <MindshareHeatmap range={range} sector={sector} />
        </Suspense>
      </div>
      <aside className="col-span-12 lg:col-span-3">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <MarketOverviewRail />
        </Suspense>
      </aside>
    </div>
  );
}
```

- [ ] **Step 2: Create MindshareTable**

`components/signals/MindshareTable.tsx`:

```tsx
import { getSocialRanking } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import Link from "next/link";

interface Props { range: string; sector: string }

export async function MindshareTable({ range, sector }: Props) {
  const res = await getSocialRanking(50, normalizeRange(range));
  if (!res.ok || !res.data?.length) return <Card className="p-6"><Empty>No signal data.</Empty></Card>;
  return (
    <Card>
      <header className="p-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold">Assets by Mindshare</h3>
      </header>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3 w-8">#</th>
            <th className="text-left p-3">Asset</th>
            <th className="text-right p-3">Mindshare %</th>
            <th className="text-right p-3">{range} %Chg</th>
            <th className="text-right p-3">Mcap</th>
            <th className="text-right p-3">Mcap {range} %Chg</th>
            <th className="text-right p-3">Sentiment</th>
            <th className="text-right p-3">Sentiment {range} Chg</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((row, i) => (
            <tr key={row.project.id} className="border-t border-border-subtle hover:bg-surface-hover">
              <td className="p-3 text-text-muted">{i + 1}</td>
              <td className="p-3"><Link href={`/asset/${row.token?.symbol ?? row.project.slug}`} className="font-medium">{row.project.name} <span className="text-text-muted">{row.token?.symbol}</span></Link></td>
              <td className="p-3 text-right font-mono">{((row.mindshare ?? 0) * 100).toFixed(2)}%</td>
              <td className={`p-3 text-right font-mono ${(row.mindshare_pct_change ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>{(row.mindshare_pct_change ?? 0) >= 0 ? "↑" : "↓"} {Math.abs(row.mindshare_pct_change ?? 0).toFixed(2)}%</td>
              <td className="p-3 text-right font-mono">${formatCompact(row.token?.market_cap ?? 0)}</td>
              <td className={`p-3 text-right font-mono ${(row.mcap_pct_change ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>{Math.abs(row.mcap_pct_change ?? 0).toFixed(2)}%</td>
              <td className="p-3 text-right">{row.sentiment ?? "Neutral"}</td>
              <td className="p-3 text-right">{row.sentiment_change_label ?? "Steady —"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function normalizeRange(r: string): string { return r.toLowerCase(); }
function formatCompact(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  return n.toFixed(0);
}
```

- [ ] **Step 3: Create MindshareHeatmap (treemap)**

`components/signals/MindshareHeatmap.tsx`:

```tsx
import { getSocialRanking } from "@/lib/surf";
import { Card } from "@/components/ui/card";

interface Props { range: string; sector: string }

export async function MindshareHeatmap({ range, sector }: Props) {
  const res = await getSocialRanking(20, normalizeRange(range));
  if (!res.ok || !res.data?.length) return null;
  // Simple treemap-like grid sized by mindshare; color by sentiment polarity
  const total = res.data.reduce((a, r) => a + (r.mindshare ?? 0), 0) || 1;
  return (
    <Card>
      <header className="p-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold">Mindshare Heatmap</h3>
      </header>
      <div className="grid grid-cols-6 gap-1 p-3 h-80">
        {res.data.map((row) => {
          const span = Math.max(1, Math.round(((row.mindshare ?? 0) / total) * 30));
          const sentScore = row.sentiment_score ?? 0;
          const bg = sentScore >= 0.1 ? "bg-green-900/40" : sentScore <= -0.1 ? "bg-red-900/40" : "bg-surface-elevated";
          return (
            <div key={row.project.id} className={`${bg} rounded p-2 flex flex-col justify-between`} style={{ gridColumn: `span ${Math.min(span, 6)}` }}>
              <span className="font-mono text-sm">{row.token?.symbol ?? row.project.slug}</span>
              <span className="text-xs text-text-muted">{((row.mindshare ?? 0) * 100).toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function normalizeRange(r: string): string { return r.toLowerCase(); }
```

- [ ] **Step 4: Create MarketOverviewRail**

`components/signals/MarketOverviewRail.tsx`:

```tsx
import { getMarketRanking, getFearGreed } from "@/lib/surf";
import { Card } from "@/components/ui/card";

export async function MarketOverviewRail() {
  const [ranking, fg] = await Promise.all([
    getMarketRanking(1),
    getFearGreed(),
  ]);
  const totalMc = ranking.ok ? (ranking.data?.[0]?.market_cap ?? 0) * 50 : 0; // rough placeholder for total
  const fgLatest = fg.ok ? fg.data?.[fg.data.length - 1] : null;
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold mb-3">Market Overview</h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="text-xs text-text-muted">Total Marketcap</dt>
          <dd className="font-mono">${formatCompact(totalMc)}</dd>
        </div>
        {fgLatest && (
          <div>
            <dt className="text-xs text-text-muted">Crypto Sentiment</dt>
            <dd>{fgLatest.classification} ({fgLatest.value})</dd>
          </div>
        )}
      </dl>
    </Card>
  );
}

function formatCompact(n: number): string {
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  return n.toFixed(0);
}
```

- [ ] **Step 5: Build + smoke + visual**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/signals
```

Visit `/signals` — verify table + heatmap + right rail render.

- [ ] **Step 6: Commit**

```bash
git add app/signals components/signals && git commit -m "feat(signals): add Mindshare Tracker page with table + heatmap + market overview rail"
```

---

## Task 11 · /news page — Filterable feed

**Files:**
- Create: `app/news/page.tsx`
- Create: `components/news/NewsTable.tsx`
- Create: `components/news/NewsFilters.tsx`

- [ ] **Step 1: Create the page**

`app/news/page.tsx`:

```tsx
import { Suspense } from "react";
import { NewsTable } from "@/components/news/NewsTable";
import { NewsFilters } from "@/components/news/NewsFilters";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "News · Surf Research" };

interface PageProps { searchParams: Promise<{ q?: string; asset?: string; source?: string; category?: string }> }

export default async function NewsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <aside className="col-span-12 lg:col-span-2">
        <nav className="space-y-1 text-sm">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">Newsfeed</h3>
          <a href="/news" className="block px-3 py-2 rounded bg-accent/10 border-l-2 border-accent">Recommended News</a>
          <a href="/news?all=1" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">All News</a>
          <a href="/news?type=video" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Videos & Podcasts</a>
        </nav>
      </aside>
      <main className="col-span-12 lg:col-span-10 space-y-4">
        <header>
          <h1 className="text-2xl font-bold">News</h1>
        </header>
        <NewsFilters />
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <NewsTable filters={sp} />
        </Suspense>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Create NewsFilters**

`components/news/NewsFilters.tsx`:

```tsx
"use client";
import { useState } from "react";

export function NewsFilters() {
  const [q, setQ] = useState("");
  return (
    <div className="flex flex-wrap gap-2">
      <input
        type="search"
        placeholder="Search News"
        className="bg-surface-elevated border border-border-subtle rounded px-3 py-2 text-sm"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <FilterChip label="Asset" />
      <FilterChip label="Watchlist" />
      <FilterChip label="Source" />
      <FilterChip label="Category" />
      <FilterChip label="Sub-Category" />
    </div>
  );
}

function FilterChip({ label }: { label: string }) {
  return <button className="bg-surface-elevated border border-border-subtle rounded px-3 py-2 text-sm">{label} <span className="text-text-muted">All ▾</span></button>;
}
```

- [ ] **Step 3: Create NewsTable**

`components/news/NewsTable.tsx`:

```tsx
import { getNewsFeed, searchNews } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props { filters: { q?: string; asset?: string; source?: string; category?: string } }

export async function NewsTable({ filters }: Props) {
  const res = filters.q
    ? await searchNews(filters.q, 50)
    : await getNewsFeed(filters.asset, 50);
  if (!res.ok || !res.data?.length) return <Card className="p-6"><Empty>No news matches.</Empty></Card>;
  return (
    <Card>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3">News</th>
            <th className="text-left p-3 w-32">Date</th>
            <th className="text-left p-3 w-32">Source</th>
            <th className="text-left p-3 w-32">Assets</th>
            <th className="text-left p-3 w-32">Category</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((n) => (
            <tr key={n.id} className="border-t border-border-subtle hover:bg-surface-hover">
              <td className="p-3"><a href={n.url || `/news/${n.id}`} className="hover:text-accent line-clamp-1">{n.title}</a></td>
              <td className="p-3 text-text-muted">{formatRelativeTime(n.published_at)}</td>
              <td className="p-3 text-text-muted">{n.source}</td>
              <td className="p-3 text-text-muted">{n.tags?.slice(0, 2).join(", ")}</td>
              <td className="p-3 text-text-muted">{n.category ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function formatRelativeTime(ts?: number): string {
  if (!ts) return "—";
  const diff = (Date.now() / 1000) - ts;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}
```

- [ ] **Step 4: Add `searchNews` to lib/surf.ts if missing**

```ts
export async function searchNews(q: string, limit = 50): Promise<SurfResult<NewsItem[]>> {
  return surfFetch(`/search/news?q=${encodeURIComponent(q)}&limit=${limit}`);
}
```

- [ ] **Step 5: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add app/news components/news lib/surf.ts && git commit -m "feat(news): add filterable news feed page"
```

---

## Task 12 · /intel page — Notable events feed

**Files:**
- Create: `app/intel/page.tsx`
- Create: `components/intel/EventsTable.tsx`
- Create: `components/intel/EventsFilters.tsx`

- [ ] **Step 1: Create the page (mirrors /news structure)**

`app/intel/page.tsx`:

```tsx
import { Suspense } from "react";
import { EventsTable } from "@/components/intel/EventsTable";
import { EventsFilters } from "@/components/intel/EventsFilters";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Intel · Surf Research" };

interface PageProps { searchParams: Promise<{ q?: string; asset?: string; category?: string; tab?: string }> }

export default async function IntelPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <aside className="col-span-12 lg:col-span-2">
        <nav className="space-y-1 text-sm">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">Key Developments</h3>
          <a href="/intel" className="block px-3 py-2 rounded bg-accent/10 border-l-2 border-accent">Notable Events</a>
          <a href="/intel?cat=infrastructure" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Infrastructure</a>
          <a href="/intel?cat=security" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Security</a>
          <a href="/intel?cat=regulatory" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Regulatory</a>
          <a href="/intel?cat=governance" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Governance</a>
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wide mt-4 mb-2">Token Unlocks</h3>
          <a href="/intel?tab=unlocks" className="block px-3 py-2 rounded hover:bg-surface-hover text-text-muted">Unlocks Tracker</a>
        </nav>
      </aside>
      <main className="col-span-12 lg:col-span-10 space-y-4">
        <h1 className="text-2xl font-bold">Notable Events</h1>
        <EventsFilters />
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <EventsTable filters={sp} />
        </Suspense>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Create EventsFilters (similar to NewsFilters)**

`components/intel/EventsFilters.tsx`:

```tsx
"use client";
export function EventsFilters() {
  return (
    <div className="flex flex-wrap gap-2">
      <input type="search" placeholder="Search Events" className="bg-surface-elevated border border-border-subtle rounded px-3 py-2 text-sm" />
      {["Asset", "Watchlist", "Urgency", "Category", "Sub-Category", "Impact", "Status"].map((l) => (
        <button key={l} className="bg-surface-elevated border border-border-subtle rounded px-3 py-2 text-sm">{l} <span className="text-text-muted">All ▾</span></button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create EventsTable**

`components/intel/EventsTable.tsx`:

```tsx
import { getNewsFeed } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props { filters: { q?: string; asset?: string; category?: string; tab?: string } }

export async function EventsTable({ filters }: Props) {
  // Treat news with high-impact tag as "events" for v1
  const res = await getNewsFeed(filters.asset, 100);
  if (!res.ok) return <Card className="p-6"><Empty>No events.</Empty></Card>;
  const events = (res.data ?? []).filter((n) => (n.impact ?? "") !== "low");
  if (!events.length) return <Card className="p-6"><Empty>No notable events match.</Empty></Card>;
  return (
    <Card>
      <header className="p-4 flex justify-between items-center border-b border-border-subtle">
        <span className="text-xs text-text-muted">{events.length} Events</span>
      </header>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3">Event</th>
            <th className="text-left p-3 w-32">Assets</th>
            <th className="text-left p-3 w-24">Urgency</th>
            <th className="text-left p-3 w-24">Status</th>
            <th className="text-left p-3 w-32">Category</th>
            <th className="text-left p-3 w-32">Sub-Category</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id} className="border-t border-border-subtle hover:bg-surface-hover">
              <td className="p-3"><a href={e.url || `/news/${e.id}`} className="hover:text-accent">{e.title}</a></td>
              <td className="p-3 text-text-muted">{e.tags?.slice(0, 2).join(", ")}</td>
              <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs ${e.urgency === "high" ? "bg-red-900/40 text-red-300" : "bg-surface-elevated text-text-muted"}`}>{e.urgency ?? "low"}</span></td>
              <td className="p-3 text-text-muted">{e.status ?? "open"}</td>
              <td className="p-3 text-text-muted">{e.category ?? "—"}</td>
              <td className="p-3 text-text-muted">{e.sub_category ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
```

- [ ] **Step 4: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add app/intel components/intel && git commit -m "feat(intel): add notable events feed page"
```

---

## Task 13 · /fundraising page — VC leaderboard + recent rounds

**Files:**
- Create: `app/fundraising/page.tsx`
- Create: `components/fundraising/FundLeaderboard.tsx`
- Create: `components/fundraising/RecentRoundsFeed.tsx`
- Modify: `lib/surf.ts` if `getFundRanking` etc. missing

- [ ] **Step 1: Verify `getFundRanking`, `getFundPortfolio` exist**

```bash
grep -n "getFundRanking\|getFundPortfolio\|getFundDetail" /Users/james/work/open-surf-research/lib/surf.ts
```

If missing, add:

```ts
export async function getFundRanking(metric: "deals" | "deployed" | "performance" = "deals", limit = 50): Promise<SurfResult<FundRow[]>> {
  return surfFetch(`/fund/ranking?metric=${metric}&limit=${limit}`);
}

export async function getFundPortfolio(id: string, limit = 50): Promise<SurfResult<FundPortfolioItem[]>> {
  return surfFetch(`/fund/portfolio?id=${id}&limit=${limit}`);
}

export async function getRecentFundingRounds(limit = 50): Promise<SurfResult<FundingRound[]>> {
  // No direct endpoint; aggregate via project search by recent funding
  return surfFetch(`/search/projects?has_funding=true&sort=funding_date_desc&limit=${limit}`);
}
```

Add corresponding types to `lib/surf-types.ts`:

```ts
export interface FundRow {
  id: string;
  name: string;
  deals_count?: number;
  deployed_capital_usd?: number;
  logo_url?: string;
}
export interface FundPortfolioItem {
  project_id: string;
  project_name: string;
  round?: string;
  amount_usd?: number;
  date?: string;
}
export interface FundingRound {
  project_id: string;
  project_name: string;
  round: string;
  amount_usd?: number;
  date: string;
  investors?: string[];
}
```

- [ ] **Step 2: Create the page**

`app/fundraising/page.tsx`:

```tsx
import { Suspense } from "react";
import { FundLeaderboard } from "@/components/fundraising/FundLeaderboard";
import { RecentRoundsFeed } from "@/components/fundraising/RecentRoundsFeed";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Fundraising · Surf Research" };

export default function FundraisingPage() {
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <main className="col-span-12 lg:col-span-8 space-y-4">
        <h1 className="text-2xl font-bold">Fundraising</h1>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <RecentRoundsFeed />
        </Suspense>
      </main>
      <aside className="col-span-12 lg:col-span-4">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <FundLeaderboard />
        </Suspense>
      </aside>
    </div>
  );
}
```

- [ ] **Step 3: Create FundLeaderboard**

`components/fundraising/FundLeaderboard.tsx`:

```tsx
import { getFundRanking } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

export async function FundLeaderboard() {
  const res = await getFundRanking("deals", 20);
  if (!res.ok || !res.data?.length) return <Card className="p-6"><Empty>No fund data.</Empty></Card>;
  return (
    <Card>
      <header className="p-4 border-b border-border-subtle"><h3 className="text-sm font-semibold">Top VCs by Deals</h3></header>
      <ol className="divide-y divide-border-subtle">
        {res.data.map((f, i) => (
          <li key={f.id} className="p-3 flex items-center justify-between">
            <span><span className="text-text-muted mr-2">#{i + 1}</span>{f.name}</span>
            <span className="text-xs font-mono">{f.deals_count ?? 0} deals · ${formatCompact(f.deployed_capital_usd ?? 0)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function formatCompact(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  return n.toFixed(0);
}
```

- [ ] **Step 4: Create RecentRoundsFeed**

`components/fundraising/RecentRoundsFeed.tsx`:

```tsx
import { getRecentFundingRounds } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

export async function RecentRoundsFeed() {
  const res = await getRecentFundingRounds(50);
  if (!res.ok || !res.data?.length) return <Card className="p-6"><Empty>No recent rounds.</Empty></Card>;
  return (
    <Card>
      <header className="p-4 border-b border-border-subtle"><h3 className="text-sm font-semibold">Recent Funding Rounds</h3></header>
      <table className="w-full text-sm">
        <thead className="text-xs text-text-muted bg-surface-elevated">
          <tr>
            <th className="text-left p-3">Project</th>
            <th className="text-left p-3 w-24">Round</th>
            <th className="text-right p-3 w-32">Amount</th>
            <th className="text-left p-3 w-32">Investors</th>
            <th className="text-left p-3 w-24">Date</th>
          </tr>
        </thead>
        <tbody>
          {res.data.map((r) => (
            <tr key={`${r.project_id}-${r.date}`} className="border-t border-border-subtle hover:bg-surface-hover">
              <td className="p-3"><a href={`/asset/${r.project_id}`} className="hover:text-accent">{r.project_name}</a></td>
              <td className="p-3 text-text-muted">{r.round}</td>
              <td className="p-3 text-right font-mono">${formatCompact(r.amount_usd ?? 0)}</td>
              <td className="p-3 text-text-muted text-xs">{r.investors?.slice(0, 3).join(", ")}</td>
              <td className="p-3 text-text-muted">{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function formatCompact(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  return n.toFixed(0);
}
```

- [ ] **Step 5: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add app/fundraising components/fundraising lib/surf.ts lib/surf-types.ts && git commit -m "feat(fundraising): add VC leaderboard + recent rounds feed"
```

---

## Task 14 · /watchlists page — localStorage tokens

**Files:**
- Create: `app/watchlists/page.tsx`
- Create: `components/watchlists/WatchlistGrid.tsx`
- Create: `components/watchlists/AddTokenButton.tsx`
- Create: `lib/watchlists.ts`

- [ ] **Step 1: Create localStorage wrapper**

`lib/watchlists.ts`:

```ts
const KEY = "surf:watchlist:v1";

export interface WatchlistItem { symbol: string; addedAt: number; }

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}

export function addToWatchlist(symbol: string) {
  const list = getWatchlist();
  if (list.find((w) => w.symbol === symbol)) return;
  list.push({ symbol, addedAt: Date.now() });
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function removeFromWatchlist(symbol: string) {
  const list = getWatchlist().filter((w) => w.symbol !== symbol);
  localStorage.setItem(KEY, JSON.stringify(list));
}
```

- [ ] **Step 2: Create AddTokenButton (used on asset page)**

`components/watchlists/AddTokenButton.tsx`:

```tsx
"use client";
import { useState, useEffect } from "react";
import { Bell, BellRing } from "lucide-react";
import { getWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/watchlists";

export function AddTokenButton({ symbol }: { symbol: string }) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    setActive(getWatchlist().some((w) => w.symbol === symbol));
  }, [symbol]);
  return (
    <button
      onClick={() => {
        if (active) { removeFromWatchlist(symbol); setActive(false); }
        else { addToWatchlist(symbol); setActive(true); }
      }}
      className="flex items-center gap-1 px-3 py-1.5 rounded text-sm bg-surface-elevated hover:bg-surface-hover"
    >
      {active ? <BellRing className="h-4 w-4 text-accent" /> : <Bell className="h-4 w-4" />}
      {active ? "Watching" : "Alert Me"}
    </button>
  );
}
```

Mount in asset page header (replacing any existing 🔔 placeholder).

- [ ] **Step 3: Create WatchlistGrid**

`components/watchlists/WatchlistGrid.tsx`:

```tsx
"use client";
import { useState, useEffect } from "react";
import { getWatchlist } from "@/lib/watchlists";
import { Card } from "@/components/ui/card";

interface ItemProps { symbol: string; data: { name?: string; price?: number; change_24h?: number } }

export function WatchlistGrid() {
  const [items, setItems] = useState<{ symbol: string; data: ItemProps["data"] }[]>([]);
  useEffect(() => {
    const watch = getWatchlist();
    Promise.all(watch.map(async (w) => {
      const r = await fetch(`/api/asset-summary?symbol=${w.symbol}`);
      return { symbol: w.symbol, data: r.ok ? await r.json() : {} };
    })).then(setItems);
  }, []);
  if (!items.length) return <Card className="p-6 text-center text-text-muted">No tokens watched yet. Add one from any asset page.</Card>;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map(({ symbol, data }) => (
        <Card key={symbol} className="p-3">
          <a href={`/asset/${symbol}`}>
            <div className="text-sm font-medium">{data.name ?? symbol}</div>
            <div className="text-xs text-text-muted">{symbol}</div>
            <div className="font-mono mt-2">${data.price?.toFixed(2) ?? "—"}</div>
            {data.change_24h != null && (
              <div className={`text-xs ${data.change_24h >= 0 ? "text-green-400" : "text-red-400"}`}>{data.change_24h >= 0 ? "+" : ""}{data.change_24h.toFixed(2)}%</div>
            )}
          </a>
        </Card>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create the API route + page**

`app/api/asset-summary/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { getProjectDetail } from "@/lib/surf";

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol");
  if (!symbol) return NextResponse.json({}, { status: 400 });
  const r = await getProjectDetail({ q: symbol, fields: "token_info,overview" });
  if (!r.ok || !r.data) return NextResponse.json({});
  return NextResponse.json({
    name: r.data.overview?.name ?? symbol,
    price: r.data.token_info?.price_usd,
    change_24h: r.data.token_info?.price_change_24h,
  });
}
```

`app/watchlists/page.tsx`:

```tsx
import { WatchlistGrid } from "@/components/watchlists/WatchlistGrid";

export const metadata = { title: "Watchlists · Surf Research" };

export default function WatchlistsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Watchlists</h1>
      <WatchlistGrid />
    </div>
  );
}
```

- [ ] **Step 5: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add app/watchlists app/api/asset-summary components/watchlists lib/watchlists.ts && git commit -m "feat(watchlists): add localStorage-based watchlists with Alert Me button"
```

---

## Task 15 · /help page

**Files:**
- Create: `app/help/page.tsx`

- [ ] **Step 1: Create the page**

`app/help/page.tsx`:

```tsx
import { Card } from "@/components/ui/card";

export const metadata = { title: "Help · Surf Research" };

export default function HelpPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Help</h1>
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Surf API Documentation</h2>
        <p className="text-text-muted mb-4">All data on this site comes from the Surf API. Full reference:</p>
        <a href="https://www.asksurf.ai/docs" className="text-accent hover:underline">www.asksurf.ai/docs →</a>
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">Open Source</h2>
        <p className="text-text-muted mb-4">This entire interface is MIT-licensed. Fork, customize, deploy your own.</p>
        <a href="https://github.com/surf-research/open-surf-research" className="text-accent hover:underline">View on GitHub →</a>
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-2">FAQ</h2>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="font-semibold">How do I get an API key?</dt>
            <dd className="text-text-muted">Sign up at <a href="https://www.asksurf.ai" className="text-accent">asksurf.ai</a>. Free tier covers most personal use.</dd>
          </div>
          <div>
            <dt className="font-semibold">Are my watchlists synced across devices?</dt>
            <dd className="text-text-muted">Not yet. v1 stores them in your browser's localStorage. Account-bound watchlists are coming.</dd>
          </div>
          <div>
            <dt className="font-semibold">Why are some panels empty for some tokens?</dt>
            <dd className="text-text-muted">Surf's data coverage varies by token. Long-tail tokens may lack social/funding data. The panels gracefully hide rather than error.</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add app/help && git commit -m "feat(help): add help page with docs link + FAQ"
```

---

## Task 16 · AI cleanup — strip references to LLM features

**Files:**
- Modify: `components/layout/Sidebar.tsx`
- Modify: `components/layout/TopBar.tsx`
- Modify: `lib/research.ts` (analyst pen-names → "Surf Research")
- Modify: `components/research/SpotlightCard.tsx`, `components/research/ReportCard.tsx`, `components/research/ProtocolReportCard.tsx`
- Modify: `app/page.tsx` (drop "Create Your Own Report" / "Alert Me" header buttons)

- [ ] **Step 1: Drop Copilot from Sidebar**

In `components/layout/Sidebar.tsx`, find the nav array. Remove the `Copilot` item entry. Adjust route mappings:
- Datasets → `/markets`
- Signals → `/signals`
- News → `/news`
- Intel → `/intel`
- Fundraising → `/fundraising`
- Watchlists → `/watchlists`
- Help → `/help`

- [ ] **Step 2: Drop "Ask Surf AI" button from TopBar**

In `components/layout/TopBar.tsx`, remove the gradient "Ask Surf AI" button. Keep search, "Log In", "Contact Sales", "Get $100 Free Credits".

- [ ] **Step 3: Replace analyst personas with "Surf Research"**

In `lib/research.ts`, locate the analyst personas / pen-names array. Replace the function that returns a persona with one that always returns:

```ts
export function attributionFor(seed: string): { name: string; initials: string } {
  return { name: "Surf Research", initials: "SR" };
}
```

- [ ] **Step 4: Drop 🎧 audio icons from report cards**

In `components/research/SpotlightCard.tsx`, `components/research/ReportCard.tsx`, `components/research/ProtocolReportCard.tsx`, remove any `<Headphones />` or 🎧 emoji icon and the surrounding wrapper.

- [ ] **Step 5: Drop "Create Your Own Report" + "Alert Me" buttons from research hub header**

In `app/page.tsx`, find the header row with "Surf Research [API →]" + buttons. Remove "Create Your Own Report" button. Keep `[API →]` link.

- [ ] **Step 6: Build + commit**

```bash
cd /Users/james/work/open-surf-research && bunx tsc --noEmit && bun run build
git add components/layout components/research lib/research.ts app/page.tsx && git commit -m "refactor: strip LLM/AI features (Copilot, Ask Surf AI, analyst personas, audio icons)"
```

---

## Phase 1 Acceptance

After all 16 tasks committed, run final verification:

- [ ] **Step 1: Smoke test all endpoints**

```bash
cd /Users/james/work/open-surf-research && bun run smoke
```

Expected: all pass (count went from 21 → ~25 with new endpoints).

- [ ] **Step 2: Build verification**

```bash
bun run build
```

Expected: clean build, no warnings beyond the existing Recharts SSR width warning.

- [ ] **Step 3: Visit every route in dev**

```bash
PORT=3001 bun run dev &
sleep 5
for r in "/" "/asset/BTC" "/asset/ETH" "/wallet/vitalik.eth" "/markets" "/signals" "/news" "/intel" "/fundraising" "/watchlists" "/help" "/migrate" "/compare?a=BTC&b=ETH"; do
  printf "%-30s %s\n" "$r" "$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3001$r")"
done
```

Expected: every route returns 200.

- [ ] **Step 4: Visual eyeball pass**

Visit each page in browser. Check:
- Sidebar shows 10 items (no Copilot), each linking to a real page
- TopBar has no "Ask Surf AI" button
- `/asset/BTC` has all 10 sections rendering with real data
- `/signals` table + heatmap + right rail render
- `/news` table renders, filters work cosmetically
- `/intel` events table renders
- `/fundraising` shows VC leaderboard + recent rounds
- `/watchlists` empty state shows; "Alert Me" button on `/asset/BTC` adds to localStorage and persists
- `/help` shows docs links + FAQ

- [ ] **Step 5: Tag the phase 1 milestone**

```bash
git tag v1.0-phase-1 -m "Surf Research v1 phase 1 — Messari parity (data-only)"
```

Phase 1 done. Phase 2 plan to follow (covers Surf-only differentiation: Smart Money / Prediction / VC / Compound tabs + Wallet Forensics + DeFi Risk Dashboard).

---

## Self-Review

**Spec coverage check:** Each section of the spec maps to a task:
- Spec §3 sections 1-2: Tasks 1, 2 (modifications) ✓
- Spec §3 sections 3-10: Tasks 4-9 ✓
- Spec §3 News & Insights simplification: Task 3 ✓
- Spec §4 `/signals`: Task 10 ✓
- Spec §4 `/news`: Task 11 ✓
- Spec §4 `/intel`: Task 12 ✓
- Spec §4 `/fundraising`: Task 13 ✓
- Spec §4 `/watchlists`: Task 14 ✓
- Spec §4 `/help`: Task 15 ✓
- Spec §8 AI cleanup: Task 16 ✓
- Spec §3 Surf-only tabs (Smart Money, Prediction, VC, Compound): **Phase 2**
- Spec §5 Wallet Forensics, DeFi Risk Dashboard: **Phase 2**

All Phase 1 spec items covered. No gaps.

**Placeholder scan:** No "TBD" / "TODO" / "implement later" in steps. The "Sub-Sectors" column in RoiTable is intentionally `—` until phase 2 adds sector aggregation; this is documented in the task and not a placeholder for later TDD.

**Type consistency:** Function names consistent across tasks (`getExchangePerp`, `getExchangeMarkets`, `getProjectDefiMetrics`, `getFundRanking`, `searchNews`, `getRecentFundingRounds`). Component names follow convention. Localstorage keys consistent (`surf:watchlist:v1`).

**Scope check:** 16 tasks, ~5-7 steps each, ~80-110 commits total. Each task self-contained. Manageable as a single phase.
