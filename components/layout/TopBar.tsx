"use client";

import Link from "next/link";
import { TopSearch } from "./TopSearch";

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="flex h-full items-center gap-4 px-4 md:px-6">
        {/* Logo + nav (mobile shows just brand, desktop shows nav links) */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span
            aria-hidden
            className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-primary to-cyan-400 text-primary-foreground md:hidden"
          >
            <WaveGlyph className="h-4 w-4" />
          </span>
          <span className="font-semibold tracking-tight">Surf</span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm md:flex">
          <Link
            href="/research"
            className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Solutions
          </Link>
          <Link
            href="/markets"
            className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Portals
          </Link>
          <Link
            href="https://www.asksurf.ai/pricing"
            target="_blank"
            rel="noopener"
            className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Pricing
          </Link>
        </nav>

        {/* Big centered search */}
        <div className="ml-2 hidden flex-1 justify-center md:flex">
          <TopSearch />
        </div>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="https://www.asksurf.ai/login"
            target="_blank"
            rel="noopener"
            className="hidden text-xs text-muted-foreground transition-colors hover:text-foreground md:inline-flex md:items-center md:px-2"
          >
            Log In
          </Link>
          <Link
            href="https://www.asksurf.ai/contact"
            target="_blank"
            rel="noopener"
            className="hidden h-9 items-center rounded-md border border-border bg-transparent px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent lg:inline-flex"
          >
            Contact Sales
          </Link>
          <Link
            href="https://www.asksurf.ai"
            target="_blank"
            rel="noopener"
            className="inline-flex h-9 items-center rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            Get $100 Free Credits
          </Link>
        </div>
      </div>

      {/* Mobile search row */}
      <div className="mx-auto block px-4 pb-3 md:hidden">
        <TopSearch compact />
      </div>
    </header>
  );
}

function WaveGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M2 14c2.5-3 4.5-3 7 0s4.5 3 7 0 4.5-3 6-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 19c2.5-3 4.5-3 7 0s4.5 3 7 0 4.5-3 6-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.6"
      />
    </svg>
  );
}
