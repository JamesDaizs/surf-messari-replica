import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getNewsFeed } from "@/lib/surf";
import { formatTimestamp } from "@/lib/utils";

export function NewsPanel({ symbol }: { symbol: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent news</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Suspense fallback={<Skeleton className="m-5 h-64 rounded" />}>
          <NewsList symbol={symbol} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function NewsList({ symbol }: { symbol: string }) {
  const res = await getNewsFeed(symbol, 15);
  if (!res.ok || res.data.length === 0) {
    return (
      <div className="p-5">
        <Empty
          title="No recent news"
          description={!res.ok ? res.error : `No coverage indexed for ${symbol}.`}
        />
      </div>
    );
  }
  return (
    <ul className="divide-y divide-border/50">
      {res.data.map((n) => (
        <li key={n.id}>
          <a
            href={n.url}
            target="_blank"
            rel="noopener"
            className="block px-5 py-3.5 hover:bg-accent/50"
          >
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium leading-snug">{n.title}</span>
              <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                {n.source ?? ""}
              </span>
            </div>
            {n.summary ? (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {n.summary}
              </p>
            ) : null}
            <div className="mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>{formatTimestamp(n.published_at)}</span>
              {n.project_name ? (
                <>
                  <span>·</span>
                  <span className="truncate">{n.project_name}</span>
                </>
              ) : null}
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
