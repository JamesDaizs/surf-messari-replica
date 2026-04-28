import { WatchlistGrid } from "@/components/watchlists/watchlist-grid";

export const metadata = { title: "Watchlists · Surf Research" };

export default function WatchlistsPage() {
  return (
    <div className="p-6 space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Watchlists</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tokens you&apos;re tracking. Stored locally in your browser.
        </p>
      </header>
      <WatchlistGrid />
    </div>
  );
}
