import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EventsTable } from "@/components/intel/events-table";
import { EventsFilters } from "@/components/intel/events-filters";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Intel · Surf Research",
  description:
    "Notable events feed — track key developments, security incidents, regulatory moves, and governance updates. Powered by the Surf API.",
};

interface PageProps {
  searchParams: Promise<{ q?: string; asset?: string; cat?: string; tab?: string }>;
}

const NAV_ITEMS = [
  { label: "Notable Events", href: "/intel" },
  { label: "All Events", href: "/intel?tab=all" },
  { label: "Global Events", href: "/intel?cat=global" },
  { label: "Infrastructure", href: "/intel?cat=infrastructure" },
  { label: "Security", href: "/intel?cat=security" },
  { label: "Regulatory", href: "/intel?cat=regulatory" },
  { label: "Governance", href: "/intel?cat=governance" },
];

const UNLOCKS_NAV = [
  { label: "Unlocks Tracker", href: "/intel?tab=unlocks" },
  { label: "Allocation Analysis", href: "/intel?tab=allocation" },
];

type NavItem = (typeof NAV_ITEMS)[number];

export default async function IntelPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  function isCurrent(item: NavItem): boolean {
    const url = new URL(item.href, "http://x");
    const cat = url.searchParams.get("cat");
    const tab = url.searchParams.get("tab");
    if (item.href === "/intel") return !sp.cat && !sp.tab;
    return (cat !== null && cat === sp.cat) || (tab !== null && tab === sp.tab);
  }

  const pageTitle = sp.tab === "unlocks"
    ? "Unlocks Tracker"
    : sp.tab === "allocation"
    ? "Allocation Analysis"
    : "Notable Events";

  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      {/* Sub-sidebar */}
      <aside className="col-span-12 lg:col-span-2 space-y-4">
        <nav className="space-y-1 text-sm">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Key Developments
          </h3>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={[
                "block px-3 py-2 rounded transition-colors text-sm",
                isCurrent(item)
                  ? "bg-primary/10 border-l-2 border-primary text-primary font-medium"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <nav className="space-y-1 text-sm">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Token Unlocks
          </h3>
          {UNLOCKS_NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={[
                "block px-3 py-2 rounded transition-colors text-sm",
                isCurrent(item)
                  ? "bg-primary/10 border-l-2 border-primary text-primary font-medium"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="col-span-12 lg:col-span-10 space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
            <p className="text-sm text-muted-foreground">
              Key crypto events curated from the latest news feed.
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

        <EventsFilters initial={sp} />

        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <EventsTable filters={sp} />
        </Suspense>
      </main>
    </div>
  );
}
