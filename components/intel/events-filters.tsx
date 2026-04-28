"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  initial: { q?: string; asset?: string; cat?: string; tab?: string };
}

export function EventsFilters({ initial }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (initial.cat) params.set("cat", initial.cat);
    if (initial.tab) params.set("tab", initial.tab);
    const qs = params.toString();
    router.push(qs ? `/intel?${qs}` : "/intel");
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
      <input
        type="search"
        placeholder="Search Events"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="bg-muted border border-border rounded px-3 py-2 text-sm flex-1 min-w-[200px] focus:border-primary focus:outline-none"
      />
      {(["Asset", "Watchlist", "Urgency", "Category", "Sub-Category", "Impact", "Status"] as const).map(
        (label) => (
          <FilterChip key={label} label={label} />
        ),
      )}
      <button
        type="submit"
        className="bg-primary text-primary-foreground rounded px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Search
      </button>
    </form>
  );
}

function FilterChip({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="bg-muted border border-border rounded px-3 py-2 text-sm flex items-center gap-1 text-muted-foreground"
    >
      {label} <span>All ▾</span>
    </button>
  );
}
