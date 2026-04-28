"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "explore", label: "Explore" },
  { id: "research-reports", label: "Research Reports" },
  { id: "protocol-reporting", label: "Protocol Reporting" },
  { id: "diligence", label: "Diligence" },
  { id: "newsletter", label: "Newsletter & Podcast" },
  { id: "deep-research", label: "Deep Research Reports" },
  { id: "all-research", label: "All Research" },
  { id: "analysts", label: "Analysts" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ResearchTabs({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<TabId>("explore");
  return (
    <div className="space-y-6">
      <div className="border-b border-border/60">
        <div className="flex gap-1 overflow-x-auto pb-px">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              className={cn(
                "relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors",
                active === t.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {active === t.id ? (
                <span
                  aria-hidden
                  className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-primary"
                />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {active === "explore" ? (
        <div>{children}</div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/60 bg-card/50 p-12 text-center">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {TABS.find((t) => t.id === active)?.label}
            </span>{" "}
            — coming soon. Bookmark this page; we&apos;re shipping these tabs over the next sprint.
          </p>
        </div>
      )}
    </div>
  );
}
