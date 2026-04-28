import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AssetHeader } from "@/components/asset/asset-header";
import { AssetTabs } from "@/components/asset/asset-tabs";
import { AssetTopMetrics } from "@/components/asset/asset-top-metrics";
import { Skeleton } from "@/components/ui/skeleton";
import { OverviewPanel } from "@/components/asset/overview-panel";
import { OnChainPanel } from "@/components/asset/onchain-panel";
import { SocialPanel } from "@/components/asset/social-panel";
import { TokenomicsPanel } from "@/components/asset/tokenomics-panel";
import { NewsPanel } from "@/components/asset/news-panel";
import { PriceCard } from "@/components/asset/price-card";
import { UnlocksProgressBar } from "@/components/asset/unlocks-progress-bar";
import { DailyUnlockSchedule } from "@/components/asset/daily-unlock-schedule";
import { AboutAndLinks } from "@/components/asset/about-and-links";
import { TopMarketsTable } from "@/components/asset/top-markets-table";
import { RoiTable } from "@/components/asset/roi-table";
import { RelatedCards } from "@/components/asset/related-cards";
import { getProjectDetail } from "@/lib/surf";
import { AddTokenButton } from "@/components/watchlists/add-token-button";

export const revalidate = 60;

type Params = { symbol: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { symbol } = await params;
  const sym = symbol.toUpperCase();
  return {
    title: `${sym} — Research`,
    description: `${sym} token overview, on-chain analytics, social mindshare, tokenomics, and news. Powered by the Surf API.`,
    openGraph: {
      title: `${sym} — Open Surf Research`,
      description: `Full research dashboard for ${sym}: price, supply, holders, tokenomics, news.`,
    },
  };
}

export default async function AssetPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { symbol } = await params;
  const decoded = decodeURIComponent(symbol).trim();
  if (!decoded) notFound();

  const detailRes = await getProjectDetail(decoded);
  const detail = detailRes.ok ? detailRes.data : null;

  return (
    <div className="space-y-6">
      <div className="relative">
        <AssetHeader symbol={decoded.toUpperCase()} detail={detail} />
        <div className="absolute right-0 top-6 md:top-8">
          <AddTokenButton symbol={decoded.toUpperCase()} />
        </div>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 md:grid-cols-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        }
      >
        <AssetTopMetrics symbol={decoded.toUpperCase()} />
      </Suspense>
      <PriceCard symbol={decoded.toUpperCase()} />
      <Suspense fallback={<Skeleton className="h-20 w-full" />}>
        <UnlocksProgressBar symbol={decoded.toUpperCase()} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <DailyUnlockSchedule symbol={decoded.toUpperCase()} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <AboutAndLinks symbol={decoded.toUpperCase()} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <TopMarketsTable symbol={decoded.toUpperCase()} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <RoiTable symbol={decoded.toUpperCase()} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <RelatedCards symbol={decoded.toUpperCase()} />
      </Suspense>
      <AssetTabs
        panels={{
          overview: <OverviewPanel symbol={decoded.toUpperCase()} detail={detail} />,
          onchain: (
            <OnChainPanel
              symbol={decoded.toUpperCase()}
              contracts={detail?.contracts?.contracts}
            />
          ),
          social: <SocialPanel q={decoded} />,
          tokenomics: (
            <TokenomicsPanel symbol={decoded.toUpperCase()} detail={detail} />
          ),
          news: <NewsPanel symbol={decoded.toUpperCase()} />,
        }}
      />
    </div>
  );
}
