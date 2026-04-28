"use client";
import { useState, useEffect } from "react";
import { getWatchlist, removeFromWatchlist, type WatchlistItem } from "@/lib/watchlists";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import Link from "next/link";

interface AssetSummary {
  symbol: string;
  name?: string;
  price?: number | null;
  change_24h?: number | null;
}

export function WatchlistGrid() {
  const [items, setItems] = useState<WatchlistItem[] | null>(null);
  const [summaries, setSummaries] = useState<Record<string, AssetSummary>>({});

  useEffect(() => {
    const watch = getWatchlist();
    setItems(watch);
    if (!watch.length) return;

    void Promise.all(
      watch.map(async (w) => {
        try {
          const r = await fetch(`/api/asset-summary?symbol=${encodeURIComponent(w.symbol)}`);
          if (!r.ok) return [w.symbol, null] as const;
          const data = (await r.json()) as AssetSummary;
          return [w.symbol, data] as const;
        } catch {
          return [w.symbol, null] as const;
        }
      }),
    ).then((entries) => {
      const map: Record<string, AssetSummary> = {};
      for (const [sym, data] of entries) {
        if (data) map[sym] = data;
      }
      setSummaries(map);
    });
  }, []);

  const remove = (symbol: string) => {
    removeFromWatchlist(symbol);
    setItems((prev) => prev?.filter((w) => w.symbol !== symbol) ?? null);
  };

  if (items === null) {
    return (
      <Card className="p-6 text-muted-foreground">Loading…</Card>
    );
  }

  if (!items.length) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground mb-2">No tokens watched yet.</p>
        <p className="text-sm text-muted-foreground">
          Click &quot;Alert Me&quot; on any asset page to add one.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {items.map((w) => {
        const s = summaries[w.symbol];
        const change = s?.change_24h;
        const isUp = change != null && change >= 0;
        return (
          <Card key={w.symbol} className="p-3 relative group">
            <button
              onClick={() => remove(w.symbol)}
              className="absolute top-2 right-2 p-1 rounded hover:bg-muted opacity-0 group-hover:opacity-100 transition"
              aria-label={`Remove ${w.symbol}`}
            >
              <X className="h-3 w-3" />
            </button>
            <Link href={`/asset/${w.symbol}`} className="block">
              <div className="text-sm font-medium">{s?.name ?? w.symbol}</div>
              <div className="text-xs text-muted-foreground">{w.symbol}</div>
              <div className="font-mono mt-2 text-sm">
                {s?.price != null ? `$${s.price.toFixed(2)}` : "—"}
              </div>
              {change != null && (
                <div className={`text-xs ${isUp ? "text-green-400" : "text-red-400"}`}>
                  {isUp ? "+" : ""}
                  {change.toFixed(2)}%
                </div>
              )}
            </Link>
          </Card>
        );
      })}
    </div>
  );
}
