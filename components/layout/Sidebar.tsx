"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Sparkles,
  Database,
  Activity,
  Newspaper,
  Target,
  TrendingUp,
  Bookmark,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Item = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** matches if pathname startsWith one of these prefixes */
  matches?: string[];
  badge?: string;
  external?: boolean;
};

const TOP_ITEMS: Item[] = [
  { label: "Home", href: "/", icon: Home, matches: ["/"] },
  {
    label: "Research",
    href: "/research",
    icon: BookOpen,
    matches: ["/research", "/asset", "/compare"],
  },
  {
    label: "Spotlight",
    href: "/spotlight",
    icon: Sparkles,
    badge: "NEW",
  },
  {
    label: "Datasets",
    href: "/markets",
    icon: Database,
    matches: ["/markets"],
  },
  { label: "Signals", href: "/signals", icon: Activity, matches: ["/signals"] },
  { label: "News", href: "/news", icon: Newspaper, matches: ["/news"] },
  { label: "Intel", href: "/intel", icon: Target, matches: ["/intel"] },
  {
    label: "Fundraising",
    href: "/fundraising",
    icon: TrendingUp,
    matches: ["/fundraising"],
  },
  {
    label: "Watchlists",
    href: "/watchlists",
    icon: Bookmark,
    matches: ["/watchlists", "/wallet"],
  },
];

const BOTTOM_ITEMS: Item[] = [
  { label: "Help", href: "/help", icon: HelpCircle },
];

function isActive(item: Item, pathname: string): boolean {
  // Exact match for "/" — only the root path is "Home"
  if (item.href === "/") return pathname === "/";
  if (item.matches) {
    return item.matches.some((prefix) =>
      prefix === "/" ? pathname === "/" : pathname.startsWith(prefix),
    );
  }
  return pathname.startsWith(item.href);
}

export function Sidebar() {
  const pathname = usePathname() ?? "/";

  return (
    <aside
      aria-label="Primary"
      className="fixed inset-y-0 left-0 z-40 hidden w-[80px] flex-col border-r border-border/60 bg-card md:flex"
    >
      {/* Brand */}
      <div className="flex h-16 items-center justify-center border-b border-border/60">
        <Link
          href="/"
          aria-label="Surf Research home"
          className="group flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-cyan-400 text-primary-foreground"
        >
          <SurfMark className="h-5 w-5" />
        </Link>
      </div>

      <nav className="flex flex-1 flex-col items-stretch gap-1 px-2 py-3">
        {TOP_ITEMS.map((it) => (
          <SidebarItem key={it.href} item={it} active={isActive(it, pathname)} />
        ))}
      </nav>

      <div className="border-t border-border/60 px-2 py-3">
        {BOTTOM_ITEMS.map((it) => (
          <SidebarItem key={it.href} item={it} active={isActive(it, pathname)} />
        ))}
      </div>
    </aside>
  );
}

function SidebarItem({ item, active }: { item: Item; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2.5 text-[10px] font-medium leading-none transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5 transition-transform group-hover:scale-105",
          active ? "text-primary" : "",
        )}
      />
      <span className="tracking-tight">{item.label}</span>
      {item.badge ? (
        <span className="absolute right-1.5 top-1.5 inline-flex items-center rounded-sm bg-primary px-1 py-px text-[8px] font-bold uppercase leading-none text-primary-foreground">
          {item.badge}
        </span>
      ) : null}
      {active ? (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-primary"
        />
      ) : null}
    </Link>
  );
}

function SurfMark({ className }: { className?: string }) {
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
