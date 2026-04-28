import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsTable } from "@/components/news/news-table";
import { NewsFilters } from "@/components/news/news-filters";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "News",
  description:
    "Crypto news feed — search and filter the latest articles, sources, and projects. Powered by the Surf API.",
};

interface PageProps {
  searchParams: Promise<{
    q?: string;
    asset?: string;
    source?: string;
    category?: string;
    type?: string;
  }>;
}

type FeedType = "recommended" | "all" | "video";

function resolveFeedType(raw?: string): FeedType {
  if (raw === "all" || raw === "video") return raw;
  return "recommended";
}

const NAV_ITEMS: { label: string; type: FeedType }[] = [
  { label: "Recommended News", type: "recommended" },
  { label: "All News", type: "all" },
  { label: "Videos & Podcasts", type: "video" },
];

export default async function NewsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const feedType = resolveFeedType(sp.type);

  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      {/* Sub-sidebar */}
      <aside className="col-span-12 lg:col-span-2">
        <nav className="space-y-1 text-sm">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Newsfeed
          </h3>
          {NAV_ITEMS.map(({ label, type }) => {
            const href = type === "recommended" ? "/news" : `/news?type=${type}`;
            const active = feedType === type;
            return (
              <a
                key={type}
                href={href}
                className={[
                  "block px-3 py-2 rounded transition-colors text-sm",
                  active
                    ? "bg-primary/10 border-l-2 border-primary text-primary font-medium"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {label}
              </a>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="col-span-12 lg:col-span-10 space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">News</h1>
            <p className="text-sm text-muted-foreground">
              Latest crypto news, filtered by asset or keyword.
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

        <NewsFilters initial={sp} />

        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <NewsTable filters={sp} />
        </Suspense>
      </main>
    </div>
  );
}
