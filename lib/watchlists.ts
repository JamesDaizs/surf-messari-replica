const KEY = "surf:watchlist:v1";

export interface WatchlistItem {
  symbol: string;
  addedAt: number;
}

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (w): w is WatchlistItem => typeof (w as Record<string, unknown>)?.symbol === "string",
    );
  } catch {
    return [];
  }
}

export function addToWatchlist(symbol: string): void {
  if (typeof window === "undefined") return;
  const list = getWatchlist();
  if (list.find((w) => w.symbol.toUpperCase() === symbol.toUpperCase())) return;
  const next: WatchlistItem[] = [
    ...list,
    { symbol: symbol.toUpperCase(), addedAt: Date.now() },
  ];
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function removeFromWatchlist(symbol: string): void {
  if (typeof window === "undefined") return;
  const next = getWatchlist().filter(
    (w) => w.symbol.toUpperCase() !== symbol.toUpperCase(),
  );
  localStorage.setItem(KEY, JSON.stringify(next));
}
