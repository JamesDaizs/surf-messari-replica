import { getNewsFeed, searchNews } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props {
  filters: { q?: string; asset?: string; cat?: string; tab?: string };
}

export async function EventsTable({ filters }: Props) {
  const res = filters.q
    ? await searchNews(filters.q, 100)
    : await getNewsFeed(filters.asset, 100);

  if (!res.ok) {
    return (
      <Card className="p-6">
        <Empty title="Failed to load events" description={res.error} />
      </Card>
    );
  }

  let items = res.data;

  // Category filter: heuristic keyword match against title + source
  if (filters.cat) {
    const needle = filters.cat.toLowerCase();
    items = items.filter((n) =>
      `${n.title} ${n.source ?? ""}`.toLowerCase().includes(needle),
    );
  }

  if (!items.length) {
    return (
      <Card className="p-6">
        <Empty title="No notable events match." />
      </Card>
    );
  }

  return (
    <Card>
      <header className="p-4 flex justify-between items-center border-b border-border">
        <span className="text-xs text-muted-foreground">{items.length} Events</span>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground bg-muted">
            <tr>
              <th className="text-left p-3">Event</th>
              <th className="text-left p-3 w-32">Assets</th>
              <th className="text-left p-3 w-24">Urgency</th>
              <th className="text-left p-3 w-24">Status</th>
              <th className="text-left p-3 w-32">Source</th>
              <th className="text-left p-3 w-32">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id} className="border-t border-border hover:bg-muted/50">
                <td className="p-3">
                  <a
                    href={e.url || `/news/${e.id}`}
                    target={e.url ? "_blank" : undefined}
                    rel={e.url ? "noopener noreferrer" : undefined}
                    className="hover:text-primary line-clamp-1 font-medium"
                  >
                    {e.title}
                  </a>
                  {e.summary ? (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {e.summary}
                    </p>
                  ) : null}
                </td>
                <td className="p-3 text-muted-foreground text-xs">
                  {e.project_name ?? "—"}
                </td>
                <td className="p-3">
                  <UrgencyBadge level="medium" />
                </td>
                <td className="p-3 text-muted-foreground text-xs">open</td>
                <td className="p-3 text-muted-foreground text-xs">
                  {e.source ?? "—"}
                </td>
                <td className="p-3 text-muted-foreground text-xs tabular-nums whitespace-nowrap">
                  {formatRelativeTime(e.published_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function UrgencyBadge({ level }: { level: "low" | "medium" | "high" }) {
  const styles: Record<typeof level, string> = {
    high: "bg-red-900/40 text-red-300",
    medium: "bg-yellow-900/40 text-yellow-300",
    low: "bg-muted text-muted-foreground",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs ${styles[level]}`}>
      {level}
    </span>
  );
}

function formatRelativeTime(ts: number | string | undefined): string {
  if (ts === undefined || ts === null) return "—";
  const seconds = typeof ts === "string" ? Number(ts) : ts;
  const diff = Date.now() / 1000 - seconds;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}
