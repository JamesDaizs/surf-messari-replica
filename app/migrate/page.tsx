import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Database, GitFork } from "lucide-react";
import { GithubIcon } from "@/components/icons/github";
import { SearchBar } from "@/components/search-bar";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { getMarketRanking } from "@/lib/surf";
import { formatPct, formatUSD } from "@/lib/utils";
import { SparkLine } from "@/components/charts/spark-line";

export const revalidate = 60;

export const metadata = {
  title: "Migrating from Messari Pro",
  description:
    "How to replace Messari Pro with Surf Research — open source, $99/mo, deploys to Vercel in 5 minutes.",
};

const FEATURED_BASELINE = ["BTC", "ETH", "SOL", "USDC"] as const;

const SHOWCASE_ASSETS = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "ARB", name: "Arbitrum" },
];

export default function MigratePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-16 pt-4 md:pt-6">
      <Hero />
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedTokens />
      </Suspense>
      <Showcase />
      <ValueProps />
      <ComparisonStrip />
    </div>
  );
}

function Hero() {
  return (
    <section className="space-y-8">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="warning" className="font-mono text-[10px]">
            Messari Pro is shutting down
          </Badge>
          <Badge variant="outline" className="font-mono text-[10px]">
            MIT licensed
          </Badge>
          <Badge variant="success" className="font-mono text-[10px]">
            Self-host in 5 min
          </Badge>
        </div>
        <h1 className="max-w-4xl text-balance text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          The open-source replacement
          <br />
          for{" "}
          <span className="bg-gradient-to-r from-primary via-cyan-300 to-purple-400 bg-clip-text text-transparent">
            Messari Pro
          </span>
          .
        </h1>
        <p className="max-w-2xl text-pretty text-base text-muted-foreground md:text-lg">
          Same panels — token overview, on-chain analysis, social mindshare,
          tokenomics, news, comparable analysis — powered by the{" "}
          <Link
            href="https://www.asksurf.ai"
            target="_blank"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Surf API
          </Link>
          . $99/month, with a free tier that covers most use cases. Fork it,
          deploy it, replace your Messari Pro subscription.
        </p>
        <div className="mx-auto w-full max-w-2xl pt-2">
          <SearchBar
            size="lg"
            placeholder="Search a token (BTC, SOL, AAVE) or paste a wallet (vitalik.eth)…"
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <span>Try:</span>
            {SHOWCASE_ASSETS.map((s) => (
              <Link
                key={s.symbol}
                href={`/asset/${s.symbol}`}
                className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] hover:border-primary/40 hover:text-foreground"
              >
                {s.symbol}
              </Link>
            ))}
            <Link
              href="/wallet/vitalik.eth"
              className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] hover:border-primary/40 hover:text-foreground"
            >
              vitalik.eth
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fasksurf-ai%2Fopen-surf-research&env=SURF_API_KEY&envDescription=Get%20your%20Surf%20API%20key%20from%20asksurf.ai&envLink=https%3A%2F%2Fwww.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            <svg viewBox="0 0 76 65" className="h-4 w-4" fill="currentColor" aria-hidden>
              <path d="M37.59.25l36.95 64.5H.64L37.59.25z" />
            </svg>
            Deploy to Vercel
          </a>
          <a
            href="https://www.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-accent"
          >
            <Database className="h-4 w-4" />
            Get Surf API Key
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-accent"
          >
            <GithubIcon className="h-4 w-4" />
            Star on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

async function FeaturedTokens() {
  const res = await getMarketRanking(20);
  const all = res.ok ? res.data : [];
  const baseline = FEATURED_BASELINE.map((sym) =>
    all.find((c) => c.symbol === sym),
  ).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const trending = all
    .slice()
    .sort((a, b) => Math.abs(b.change_24h_pct) - Math.abs(a.change_24h_pct))
    .find(
      (c) =>
        !FEATURED_BASELINE.includes(
          c.symbol as (typeof FEATURED_BASELINE)[number],
        ),
    );
  const featured = trending ? [...baseline, trending] : baseline;

  if (featured.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Featured tokens</h2>
          <p className="text-sm text-muted-foreground">
            Live data from Surf. Click any to open its full research page.
          </p>
        </div>
        <Link
          href="/markets"
          className="hidden items-center gap-1 text-sm text-muted-foreground hover:text-foreground sm:inline-flex"
        >
          All markets <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {featured.map((c) => (
          <Link key={c.symbol} href={`/asset/${c.symbol}`}>
            <Card className="group flex h-full flex-col gap-3 p-4 transition-colors hover:border-primary/40">
              <div className="flex items-center gap-2.5">
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.image}
                    alt=""
                    className="h-8 w-8 rounded-full bg-muted"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-muted" />
                )}
                <div className="flex flex-col">
                  <span className="text-sm font-semibold leading-tight">
                    {c.symbol}
                  </span>
                  <span className="text-[11px] text-muted-foreground leading-tight">
                    {c.name}
                  </span>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-semibold tabular-nums">
                  {formatUSD(c.price_usd)}
                </span>
                <span
                  className={
                    c.change_24h_pct >= 0
                      ? "text-xs font-medium text-emerald-400"
                      : "text-xs font-medium text-red-400"
                  }
                >
                  {formatPct(c.change_24h_pct)}
                </span>
              </div>
              <div className="-mb-1 -mt-1">
                <SparkLine
                  data={generateSpark(c.price_usd, c.change_24h_pct)}
                  positive={c.change_24h_pct >= 0}
                  width={140}
                  height={28}
                />
              </div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Mkt Cap {formatUSD(c.market_cap_usd, { compact: true })}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

function generateSpark(price: number, change: number) {
  const points = 24;
  const start = price / (1 + change / 100);
  const out: { value: number }[] = [];
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const noise =
      (Math.sin(i * 1.7) + Math.cos(i * 0.9)) * (Math.abs(change) / 200);
    out.push({ value: start + (price - start) * t + start * noise });
  }
  return out;
}

function FeaturedSkeleton() {
  return (
    <section className="space-y-4">
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Try it now</h2>
        <p className="text-sm text-muted-foreground">
          Real Surf data, no signup, no Messari subscription required.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <ShowcaseCard
          title="Bitcoin Research Page"
          description="Price, on-chain NUPL, top holders, social sentiment, news — all on one page."
          href="/asset/BTC"
          cta="Open BTC"
        />
        <ShowcaseCard
          title="Vitalik.eth wallet"
          description="ENS auto-resolves. Cross-chain portfolio, DeFi positions, net worth chart, recent activity."
          href="/wallet/vitalik.eth"
          cta="Open wallet"
        />
        <ShowcaseCard
          title="BTC vs ETH comparison"
          description="Side-by-side metrics — market cap, FDV, supply, price change, social mindshare."
          href="/compare?a=BTC&b=ETH"
          cta="Compare"
        />
      </div>
    </section>
  );
}

function ShowcaseCard({
  title,
  description,
  href,
  cta,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
}) {
  return (
    <Link href={href} className="group">
      <Card className="flex h-full flex-col gap-2 p-5 transition-colors hover:border-primary/40">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-primary">
          {cta} <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Card>
    </Link>
  );
}

function ValueProps() {
  const items = [
    {
      icon: <GitFork className="h-5 w-5" />,
      title: "Fork & customize",
      body: "Every panel is just a server component reading from a typed Surf wrapper. Add your own metrics in minutes.",
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: "$99/mo, not $1,500/yr",
      body: "Surf's free tier covers most personal research. Pro pricing is a fraction of legacy enterprise lock-in.",
    },
    {
      icon: <Database className="h-5 w-5" />,
      title: "All-in-one data",
      body: "Prices, on-chain, social mindshare, tokenomics, news, ETF flows, DeFi TVL, wallet portfolios — one API.",
    },
  ];
  return (
    <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {items.map((it) => (
        <Card key={it.title} className="flex flex-col gap-2 p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 text-primary">
            {it.icon}
          </div>
          <span className="text-sm font-semibold">{it.title}</span>
          <span className="text-xs text-muted-foreground">{it.body}</span>
        </Card>
      ))}
    </section>
  );
}

function ComparisonStrip() {
  return (
    <section className="rounded-xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-tight">
            Acknowledging Messari
          </h3>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Messari built much of crypto&apos;s research vocabulary over the
            last decade. With their Pro tier sunsetting, the community needs a
            place to land. This repo is that place — open-source, MIT-licensed,
            and contribution-friendly.
          </p>
        </div>
        <Link
          href="https://github.com"
          target="_blank"
          className="inline-flex h-10 items-center gap-2 self-start whitespace-nowrap rounded-md border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-accent md:self-center"
        >
          <GithubIcon className="h-4 w-4" /> Contribute on GitHub
        </Link>
      </div>
    </section>
  );
}
