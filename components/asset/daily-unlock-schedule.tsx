import { getTokenTokenomics } from "@/lib/surf";
import { Card } from "@/components/ui/card";
import { Lock } from "lucide-react";
import { formatNumber } from "@/lib/utils";

interface Props {
  symbol: string;
}

export async function DailyUnlockSchedule({ symbol }: Props) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || !res.data || res.data.length < 2) return null;

  const nowMs = Date.now();
  const nowSec = nowMs / 1000;
  // Today at midnight UTC
  const todayMidnightMs = nowMs - (nowMs % 86400_000);
  const todayMidnightSec = todayMidnightMs / 1000;
  // Show from yesterday onwards (2 days back, up to 5 forward = 7 days window)
  const windowStart = todayMidnightSec - 86400;
  const windowEnd = todayMidnightSec + 5 * 86400;

  const points = res.data;

  // Build (timestamp, dailyAmount, allocations) entries using delta from previous
  const schedule: {
    timestamp: number;
    dailyAmount: number;
    allocations: Array<{ name: string; amount: number }>;
    isPast: boolean;
  }[] = [];

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (pt.timestamp < windowStart || pt.timestamp > windowEnd) continue;

    const prev = i > 0 ? points[i - 1] : null;
    const dailyAmount = prev
      ? pt.unlock_amount - prev.unlock_amount
      : pt.unlock_amount;

    // Skip days with zero or negligible unlock
    if (dailyAmount <= 0) continue;

    schedule.push({
      timestamp: pt.timestamp,
      dailyAmount,
      allocations: pt.allocations ?? [],
      isPast: pt.timestamp < nowSec,
    });
  }

  const next = schedule.slice(0, 5);
  if (!next.length) return null;

  return (
    <Card>
      <header className="p-4 border-b border-border">
        <h3 className="text-sm font-semibold">Upcoming Unlocks</h3>
      </header>
      <ul>
        {next.map((u) => {
          const label = formatDayHeader(u.timestamp);
          const status = u.isPast ? "Completed" : "Upcoming";
          return (
            <li
              key={u.timestamp}
              className="p-3 border-b border-border last:border-0"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium">{label}</span>
                <span
                  className={`text-xs font-medium ${
                    u.isPast
                      ? "text-green-400"
                      : "text-muted-foreground"
                  }`}
                >
                  {status}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="h-3 w-3 flex-shrink-0" />
                <span className="font-mono">
                  {formatNumber(u.dailyAmount, { compact: true })} {symbol}
                </span>
              </div>
              {u.allocations.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 pl-5">
                  {u.allocations.map((a) => (
                    <li
                      key={a.name}
                      className="flex items-center justify-between text-xs text-muted-foreground"
                    >
                      <span>{a.name}</span>
                      <span className="font-mono">
                        {formatNumber(a.amount, { compact: true })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function formatDayHeader(timestampSec: number): string {
  const d = new Date(timestampSec * 1000);
  // Compute diff in whole days relative to today midnight UTC
  const n = Date.now();
  const todayMidnightMs = n - (n % 86400_000);
  const ptMs = timestampSec * 1000;
  const targetMidnightMs = ptMs - (ptMs % 86400_000);
  const diffDays = Math.round(
    (targetMidnightMs - todayMidnightMs) / 86400_000,
  );
  const formatted = d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  if (diffDays === 0) return `Today — ${formatted}`;
  if (diffDays === -1) return `Yesterday — ${formatted}`;
  if (diffDays === 1) return `Tomorrow — ${formatted}`;
  return formatted;
}
