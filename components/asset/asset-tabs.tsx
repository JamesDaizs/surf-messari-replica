"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "onchain", label: "On-chain" },
  { id: "social", label: "Social" },
  { id: "tokenomics", label: "Tokenomics" },
  { id: "news", label: "News" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AssetTabs({
  panels,
  defaultTab = "overview",
}: {
  panels: Record<TabId, React.ReactNode>;
  defaultTab?: TabId;
}) {
  const [active, setActive] = useState<TabId>(defaultTab);

  // Sync with URL hash so tabs are deep-linkable.
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (TABS.some((t) => t.id === hash)) setActive(hash as TabId);
    function onHash() {
      const h = window.location.hash.replace("#", "");
      if (TABS.some((t) => t.id === h)) setActive(h as TabId);
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function setTab(id: TabId) {
    setActive(id);
    if (typeof window !== "undefined" && window.history.replaceState) {
      window.history.replaceState(null, "", `#${id}`);
    }
  }

  return (
    <div className="space-y-5">
      <div className="-mx-2 sticky top-14 z-20 -mt-px overflow-x-auto border-b border-border/60 bg-background/85 px-2 backdrop-blur-xl">
        <div className="flex items-center gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "relative px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                active === t.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {active === t.id ? (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />
              ) : null}
            </button>
          ))}
        </div>
      </div>
      <div>{panels[active]}</div>
    </div>
  );
}
