"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  initial: { q?: string; asset?: string; source?: string; category?: string; type?: string };
}

export function NewsFilters({ initial }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (initial.type) params.set("type", initial.type);
    router.push(`/news?${params.toString()}`);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
      <input
        type="search"
        placeholder="Search News"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="bg-muted border border-border rounded px-3 py-2 text-sm flex-1 min-w-[200px] focus:border-primary focus:outline-none"
      />
      <FilterChip label="Asset" value={initial.asset} />
      <FilterChip label="Source" value={initial.source} />
      <FilterChip label="Category" value={initial.category} />
      <button
        type="submit"
        className="bg-primary text-primary-foreground rounded px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Search
      </button>
    </form>
  );
}

function FilterChip({ label, value }: { label: string; value?: string }) {
  return (
    <button
      type="button"
      className="bg-muted border border-border rounded px-3 py-2 text-sm flex items-center gap-1 text-muted-foreground"
    >
      {label}
      <span>{value ?? "All"} ▾</span>
    </button>
  );
}
