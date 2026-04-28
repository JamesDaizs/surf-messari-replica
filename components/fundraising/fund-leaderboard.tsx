import { getFundRanking } from "@/lib/surf";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";

export async function FundLeaderboard() {
  const res = await getFundRanking("portfolio_count", 20);

  if (!res.ok || !res.data?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top VCs by Portfolio Size</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty title="No fund data available." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top VCs by Portfolio Size</CardTitle>
      </CardHeader>
      <ol className="divide-y divide-border/50">
        {res.data.map((fund, i) => (
          <li
            key={fund.id}
            className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
          >
            <span className="w-6 text-right font-mono text-xs text-muted-foreground tabular-nums flex-shrink-0">
              {i + 1}
            </span>
            {fund.image ? (
              <img
                src={fund.image}
                alt=""
                className="h-7 w-7 rounded-full bg-muted object-cover flex-shrink-0"
              />
            ) : (
              <div className="h-7 w-7 rounded-full bg-muted flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium">{fund.name}</div>
              {fund.type && (
                <div className="text-[10px] text-muted-foreground">{fund.type}</div>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-sm font-mono font-medium tabular-nums">
                {fund.invested_projects_count.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">deals</div>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
