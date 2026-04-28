import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { SearchBar } from "./search-bar";
import { GithubIcon } from "./icons/github";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-lg" aria-hidden>🌊</span>
          <span className="font-semibold tracking-tight">Open Surf Research</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          <Link
            href="/markets"
            className="rounded-md px-3 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            Markets
          </Link>
          <Link
            href="/asset/BTC"
            className="rounded-md px-3 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            Assets
          </Link>
          <Link
            href="/compare?a=BTC&b=ETH"
            className="rounded-md px-3 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            Compare
          </Link>
          <Link
            href="/wallet/vitalik.eth"
            className="rounded-md px-3 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            Wallets
          </Link>
        </nav>
        <div className="ml-auto hidden flex-1 max-w-md md:block">
          <SearchBar />
        </div>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href="https://www.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="hidden items-center gap-1 rounded-md border border-border bg-transparent px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
          >
            Surf API <ExternalLink className="h-3 w-3" />
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener"
            aria-label="GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <GithubIcon className="h-4 w-4" />
          </a>
          <ThemeToggle />
        </div>
      </div>
      <div className="mx-auto block max-w-7xl px-4 pb-3 md:hidden">
        <SearchBar />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 mt-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-8 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center gap-2">
          <span aria-hidden>🌊</span>
          <span>
            Open Surf Research · MIT licensed · Data by{" "}
            <a
              href="https://www.asksurf.ai"
              target="_blank"
              rel="noopener"
              className="text-foreground hover:text-primary"
            >
              Surf API
            </a>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://docs.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="hover:text-foreground"
          >
            API Docs
          </a>
          <Link href="/markets" className="hover:text-foreground">
            Markets
          </Link>
          <Link href="/compare?a=BTC&b=ETH" className="hover:text-foreground">
            Compare
          </Link>
        </div>
      </div>
    </footer>
  );
}
