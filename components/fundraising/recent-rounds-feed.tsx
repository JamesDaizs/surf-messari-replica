import { getRecentFundingRounds } from "@/lib/surf";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { formatUSD, formatDate } from "@/lib/utils";

export async function RecentRoundsFeed() {
  const res = await getRecentFundingRounds(50);

  if (!res.ok || !res.data?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Funding Rounds</CardTitle>
        </CardHeader>
        <div className="p-5">
          <Empty title="No recent funding rounds available." />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Funding Rounds</CardTitle>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground bg-muted/50">
            <tr>
              <th className="text-left px-4 py-2.5 font-medium">Project</th>
              <th className="text-right px-4 py-2.5 font-medium w-32">Amount</th>
              <th className="text-left px-4 py-2.5 font-medium w-16">Lead</th>
              <th className="text-left px-4 py-2.5 font-medium w-32">Date</th>
            </tr>
          </thead>
          <tbody>
            {res.data.map((round, i) => (
              <tr
                key={`${round.project_id}-${i}`}
                className="border-t border-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {round.project_logo ? (
                      <img
                        src={round.project_logo}
                        alt=""
                        className="h-5 w-5 rounded-full bg-muted object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-muted flex-shrink-0" />
                    )}
                    {round.project_slug ? (
                      <a
                        href={`/asset/${round.project_slug}`}
                        className="truncate font-medium hover:text-primary transition-colors"
                      >
                        {round.project_name}
                      </a>
                    ) : (
                      <span className="truncate font-medium">{round.project_name}</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                  {round.recent_raise != null
                    ? formatUSD(round.recent_raise, { compact: true })
                    : "—"}
                </td>
                <td className="px-4 py-2.5">
                  {round.is_lead ? (
                    <span className="inline-flex items-center rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                      Lead
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                  {round.invested_at ? formatDate(round.invested_at) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
