"use client";
import { useState, useEffect } from "react";
import { Bell, BellRing } from "lucide-react";
import { getWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/watchlists";

export function AddTokenButton({ symbol }: { symbol: string }) {
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setActive(
      getWatchlist().some((w) => w.symbol.toUpperCase() === symbol.toUpperCase()),
    );
  }, [symbol]);

  if (!mounted) {
    return (
      <button
        disabled
        className="flex items-center gap-1 px-3 py-1.5 rounded text-sm bg-muted opacity-50"
      >
        <Bell className="h-4 w-4" />
        Alert Me
      </button>
    );
  }

  const toggle = () => {
    if (active) {
      removeFromWatchlist(symbol);
      setActive(false);
    } else {
      addToWatchlist(symbol);
      setActive(true);
    }
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1 px-3 py-1.5 rounded text-sm bg-muted hover:bg-muted/80 transition"
    >
      {active ? (
        <BellRing className="h-4 w-4 text-primary" />
      ) : (
        <Bell className="h-4 w-4" />
      )}
      {active ? "Watching" : "Alert Me"}
    </button>
  );
}
