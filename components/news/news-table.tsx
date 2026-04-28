import { getNewsFeed, searchNews } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

interface Props {
  filters: { q?: string; asset?: string; source?: string; category?: string; type?: string };
}

export async function NewsTable({ filters }: Props) {
  const res = filters.q
    ? await searchNews(filters.q, 50)
    : await getNewsFeed(filters.asset, 50);

  if (!res.ok) {
    return (
      <Card className="p-6">
        <Empty title="Failed to load news" description={res.error} />
      </Card>
    );
  }

  let items = res.data;

  if (!items.length) {
    return (
      <Card className="p-6">
        <Empty title="No news matches." />
      </Card>
    );
  }

  // Videos & Podcasts view: heuristic filter on source name or URL pattern
  if (filters.type === "video") {
    items = items.filter(
      (n) =>
        /video|podcast|youtube/i.test(n.source ?? "") ||
        /youtube\.com|youtu\.be/i.test(n.url ?? ""),
    );

    if (!items.length) {
      return (
        <Card className="p-6">
          <Empty title="No videos or podcasts in current feed." />
        </Card>
      );
    }
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground bg-muted">
            <tr>
              <th className="text-left p-3">News</th>
              <th className="text-left p-3 w-28">Date</th>
              <th className="text-left p-3 w-36">Source</th>
              <th className="text-left p-3 w-32">Project</th>
            </tr>
          </thead>
          <tbody>
            {items.map((n) => (
              <tr key={n.id} className="border-t border-border hover:bg-muted/50">
                <td className="p-3">
                  <a
                    href={n.url || `/news/${n.id}`}
                    target={n.url ? "_blank" : undefined}
                    rel={n.url ? "noopener noreferrer" : undefined}
                    className="hover:text-primary line-clamp-1 font-medium"
                  >
                    {n.title}
                  </a>
                  {n.summary ? (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {n.summary}
                    </p>
                  ) : null}
                </td>
                <td className="p-3 text-muted-foreground text-xs tabular-nums whitespace-nowrap">
                  {formatRelativeTime(n.published_at)}
                </td>
                <td className="p-3 text-muted-foreground text-xs">{n.source ?? "—"}</td>
                <td className="p-3 text-muted-foreground text-xs">{n.project_name ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function formatRelativeTime(ts?: number | string): string {
  if (ts === undefined || ts === null) return "—";
  const seconds = typeof ts === "string" ? Number(ts) : ts;
  const diff = Date.now() / 1000 - seconds;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}
