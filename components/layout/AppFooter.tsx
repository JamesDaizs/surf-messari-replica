import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="flex flex-col items-start gap-3 px-4 py-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-2">
          <span aria-hidden>🌊</span>
          <span>
            Surf Research · MIT-licensed open source · Data by{" "}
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
          <Link href="/markets" className="hover:text-foreground">
            Markets
          </Link>
          <Link href="/compare?a=BTC&b=ETH" className="hover:text-foreground">
            Compare
          </Link>
          <Link href="/migrate" className="hover:text-foreground">
            Migrating from Messari?
          </Link>
          <a
            href="https://docs.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="hover:text-foreground"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
}
