import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { FundLeaderboard } from "@/components/fundraising/fund-leaderboard";
import { RecentRoundsFeed } from "@/components/fundraising/recent-rounds-feed";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Fundraising · Surf Research",
  description:
    "VC leaderboard and recent crypto funding rounds. Track which funds are most active and which projects are raising capital. Powered by the Surf API.",
};

export default function FundraisingPage() {
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <main className="col-span-12 lg:col-span-8 space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Fundraising</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Recent funding rounds and most active crypto VCs.
            </p>
          </div>
          <a
            href="https://docs.asksurf.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-primary hover:underline"
          >
            API docs →
          </a>
        </header>

        <Suspense fallback={<Skeleton className="h-[600px] w-full rounded-xl" />}>
          <RecentRoundsFeed />
        </Suspense>
      </main>

      <aside className="col-span-12 lg:col-span-4">
        <Suspense fallback={<Skeleton className="h-[600px] w-full rounded-xl" />}>
          <FundLeaderboard />
        </Suspense>
      </aside>
    </div>
  );
}
