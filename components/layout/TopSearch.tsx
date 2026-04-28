"use client";

import { Search, Wallet, Coins } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, isLikelyWallet } from "@/lib/utils";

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

type SearchResponse = { projects: ProjectHit[]; wallets: WalletHit[] };

export function TopSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);

  // "/" focuses the search box (matches Messari behavior).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Click-outside closes.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Debounced search.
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
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    if (isLikelyWallet(trimmed)) router.push(`/wallet/${trimmed}`);
    else router.push(`/asset/${trimmed.toUpperCase()}`);
    setOpen(false);
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full",
        compact ? "" : "max-w-2xl",
      )}
    >
      <form onSubmit={onSubmit}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="Search assets, wallets, protocols, reports…"
            spellCheck={false}
            autoComplete="off"
            className="h-9 w-full rounded-md border border-border bg-card pl-10 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden h-5 -translate-y-1/2 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:flex">
            /
          </kbd>
        </div>
      </form>

      {open && q.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[480px] overflow-auto rounded-lg border border-border bg-popover shadow-2xl">
          {loading ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">Searching…</div>
          ) : null}
          {!loading &&
          results &&
          results.projects.length === 0 &&
          results.wallets.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              No results. Press Enter to try{" "}
              {isLikelyWallet(q) ? `wallet ${q}` : `token ${q.toUpperCase()}`}.
            </div>
          ) : null}
          {results && results.projects.length > 0 ? (
            <div>
              <div className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Tokens & Projects
              </div>
              {results.projects.slice(0, 8).map((p) => (
                <Link
                  key={p.id}
                  href={`/asset/${(p.symbol ?? p.name).toUpperCase()}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent"
                >
                  {p.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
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
                      <span className="font-mono text-xs text-muted-foreground">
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
              <div className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Wallets
              </div>
              {results.wallets.slice(0, 5).map((w) => (
                <Link
                  key={w.address}
                  href={`/wallet/${w.address}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent"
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
