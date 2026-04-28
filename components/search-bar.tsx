"use client";

import { Search, Wallet, Coins } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, isLikelyWallet } from "@/lib/utils";
import Link from "next/link";

type ProjectHit = {
  id: string;
  name: string;
  symbol?: string;
  logo_url?: string;
  description?: string;
};

type WalletHit = {
  address: string;
  entity_name?: string;
  entity_type?: string;
};

type SearchResponse = {
  projects: ProjectHit[];
  wallets: WalletHit[];
};

export function SearchBar({
  size = "default",
  placeholder = "Search tokens, projects, or paste a wallet address…",
}: {
  size?: "default" | "lg";
  placeholder?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (!res.ok) throw new Error("search failed");
        const json = (await res.json()) as SearchResponse;
        if (!cancelled) setResults(json);
      } catch {
        if (!cancelled) setResults({ projects: [], wallets: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    if (isLikelyWallet(trimmed)) {
      router.push(`/wallet/${trimmed}`);
    } else {
      router.push(`/asset/${trimmed.toUpperCase()}`);
    }
    setOpen(false);
  }

  const inputClass =
    size === "lg"
      ? "h-14 pl-12 pr-4 text-base"
      : "h-10 pl-10 pr-3 text-sm";

  const iconClass = size === "lg" ? "h-5 w-5 left-4" : "h-4 w-4 left-3";

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={onSubmit}>
        <div className="relative">
          <Search
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
              iconClass,
            )}
          />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            className={cn(
              "w-full rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20",
              inputClass,
            )}
          />
        </div>
      </form>
      {open && q.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[480px] overflow-auto rounded-lg border border-border bg-popover shadow-2xl">
          {loading ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">Searching…</div>
          ) : null}
          {!loading && results && results.projects.length === 0 && results.wallets.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              No results. Press Enter to try{" "}
              {isLikelyWallet(q) ? `wallet ${q}` : `token ${q.toUpperCase()}`}.
            </div>
          ) : null}
          {results && results.projects.length > 0 ? (
            <div>
              <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Tokens & Projects
              </div>
              {results.projects.slice(0, 8).map((p) => (
                <Link
                  key={p.id}
                  href={`/asset/${(p.symbol ?? p.name).toUpperCase()}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent"
                  onClick={() => setOpen(false)}
                >
                  {p.logo_url ? (
                    <img
                      src={p.logo_url}
                      alt=""
                      className="h-7 w-7 rounded-full bg-muted object-cover"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted">
                      <Coins className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="truncate text-sm font-medium">{p.name}</span>
                    {p.symbol ? (
                      <span className="text-xs font-mono text-muted-foreground">
                        {p.symbol.toUpperCase()}
                      </span>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
          {results && results.wallets.length > 0 ? (
            <div className="border-t border-border/60">
              <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Wallets
              </div>
              {results.wallets.slice(0, 5).map((w) => (
                <Link
                  key={w.address}
                  href={`/wallet/${w.address}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent"
                  onClick={() => setOpen(false)}
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted">
                    <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-mono text-xs">
                      {w.entity_name ?? w.address}
                    </span>
                    {w.entity_name ? (
                      <span className="truncate font-mono text-[10px] text-muted-foreground">
                        {w.address}
                      </span>
                    ) : null}
                  </div>
                  {w.entity_type ? (
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {w.entity_type}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
