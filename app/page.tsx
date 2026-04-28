import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import {
  getSocialRanking,
  getNewsFeed,
  getMarketRanking,
} from "@/lib/surf";
import { Skeleton } from "@/components/ui/skeleton";
import { ResearchTabs } from "@/components/research/ResearchTabs";
import { SpotlightCard } from "@/components/research/SpotlightCard";
import { ReportCard } from "@/components/research/ReportCard";
import { ProtocolReportCard } from "@/components/research/ProtocolReportCard";
import { projectCategory } from "@/lib/research";

export const revalidate = 60;

export default function ResearchHubPage() {
  return (
    <div className="space-y-8">
      <PageHeader />

      <ResearchTabs>
        <div className="space-y-10">
          <Suspense fallback={<HeroSkeleton />}>
            <ExploreHero />
          </Suspense>
          <Suspense fallback={<CarouselSkeleton />}>
            <ProtocolReportingRow />
          </Suspense>
        </div>
      </ResearchTabs>
    </div>
  );
}

function PageHeader() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Surf Research
        </h1>
        <Link
          href="https://docs.asksurf.ai"
          target="_blank"
          rel="noopener"
          className="group inline-flex items-center gap-1 rounded-md border border-border/60 bg-card px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          API
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}

async function ExploreHero() {
  // Pull spotlight + latest reports in parallel.
  const [rankingRes, newsRes] = await Promise.all([
    getSocialRanking(8, "7d"),
    getNewsFeed(undefined, 6),
  ]);

  const ranking = rankingRes.ok ? rankingRes.data : [];
  const news = newsRes.ok ? newsRes.data : [];

  // Spotlight = highest-mindshare project.
  const spotlightProject = ranking[0];
  const spotlightSymbol = spotlightProject?.token?.symbol;
  const spotlightHref = spotlightSymbol
    ? `/asset/${spotlightSymbol.toUpperCase()}`
    : `/asset/${spotlightProject?.project.name ?? "BTC"}`;

  const spotlightCategory = projectCategory(
    spotlightProject?.project.name,
    spotlightProject?.tags,
  );
  const spotlightTitle = spotlightProject
    ? `${spotlightProject.project.name}: Inside the Mindshare Surge of Q1 2026`
    : "The State of Crypto Research, Q1 2026";

  // Latest reports come from the news feed — real, current content.
  const reports = news.slice(0, 6);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        {spotlightProject ? (
          <SpotlightCard
            data={{
              title: spotlightTitle,
              category: spotlightCategory,
              href: spotlightHref,
              symbol: spotlightSymbol,
              logoUrl: spotlightProject.token?.image,
              publishedAt: Math.floor(Date.now() / 1000),
              authorSeed: spotlightProject.project.slug ?? spotlightProject.project.name,
              summary:
                spotlightProject.sentiment === "positive"
                  ? `Bullish sentiment surge across the network. ${spotlightProject.project.name} ranks #${spotlightProject.rank} in mindshare over the past 7 days, with sentiment score ${spotlightProject.sentiment_score?.toFixed(2)}.`
                  : `Network attention concentrated on ${spotlightProject.project.name}. Currently #${spotlightProject.rank} in mindshare, sentiment score ${spotlightProject.sentiment_score?.toFixed(2) ?? "—"} over the past 7 days.`,
            }}
          />
        ) : (
          <div className="flex h-full min-h-[420px] items-center justify-center rounded-xl border border-border/60 bg-card text-sm text-muted-foreground">
            Spotlight unavailable — Surf API offline.
          </div>
        )}
      </div>

      <div className="lg:col-span-7">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-base font-semibold tracking-tight">Latest Reports</h2>
          <Link
            href="/news"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            View all <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        {reports.length === 0 ? (
          <div className="flex h-full min-h-[400px] items-center justify-center rounded-xl border border-dashed border-border/60 bg-card/50 text-sm text-muted-foreground">
            No reports right now — try again in a minute.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {reports.map((article) => {
              const projectName = article.project_name ?? "Markets";
              const category = projectCategory(projectName);
              return (
                <ReportCard
                  key={article.id}
                  data={{
                    title: article.title,
                    category,
                    href: article.url,
                    symbol: undefined,
                    logoUrl: undefined,
                    publishedAt: article.published_at,
                    authorSeed: projectName,
                    source: article.source,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

async function ProtocolReportingRow() {
  const [rankingRes, marketRes] = await Promise.all([
    getSocialRanking(10, "7d"),
    getMarketRanking(10),
  ]);

  // Pull project metadata (name + logo) — prefer mindshare so we surface
  // currently-relevant reports, then fall back to top market cap.
  type Tile = {
    name: string;
    symbol?: string;
    logoUrl?: string;
    category?: string;
  };
  const ranked: Tile[] = rankingRes.ok
    ? rankingRes.data.slice(0, 6).map((m) => ({
        name: m.project.name,
        symbol: m.token?.symbol,
        logoUrl: m.token?.image,
        category: projectCategory(m.project.name, m.tags),
      }))
    : [];
  const fromMarket: Tile[] = marketRes.ok
    ? marketRes.data.slice(0, 6).map((c) => ({
        name: c.name,
        symbol: c.symbol,
        logoUrl: c.image,
        category: projectCategory(c.name),
      }))
    : [];
  // Dedupe by name, prefer ranked.
  const seen = new Set<string>();
  const tiles: Tile[] = [];
  for (const t of [...ranked, ...fromMarket]) {
    const k = t.name.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    tiles.push(t);
    if (tiles.length >= 6) break;
  }

  if (tiles.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Protocol Reporting</h2>
          <p className="text-sm text-muted-foreground">
            Quarterly state-of-the-network deep dives on the most-watched protocols.
          </p>
        </div>
        <Link
          href="/markets"
          className="hidden items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
        >
          View All <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:-mx-8 md:px-8"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {tiles.map((t) => (
          <div
            key={t.name}
            className="snap-start"
            style={{ scrollSnapAlign: "start" }}
          >
            <ProtocolReportCard
              data={{
                projectName: t.name,
                symbol: t.symbol,
                logoUrl: t.logoUrl,
                category: t.category,
                href: t.symbol
                  ? `/asset/${t.symbol.toUpperCase()}`
                  : `/asset/${encodeURIComponent(t.name)}`,
                publishedAt: Math.floor(Date.now() / 1000),
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Skeleton className="aspect-[3/2] rounded-xl lg:col-span-5" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function CarouselSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-[260px] w-[280px] shrink-0 rounded-xl" />
      ))}
    </div>
  );
}
