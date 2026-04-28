import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Info } from "lucide-react";
import { getTokenTokenomics } from "@/lib/surf";

interface Props {
  symbol: string;
}

export async function UnlocksProgressBar({ symbol }: Props) {
  const res = await getTokenTokenomics(symbol);
  if (!res.ok || res.data.length === 0) return null;

  const nowSec = Date.now() / 1000;
  let unlockedTotal = 0;
  let grandTotal = 0;

  for (const point of res.data) {
    grandTotal += point.unlock_amount;
    if (point.timestamp <= nowSec) {
      unlockedTotal += point.unlock_amount;
    }
  }

  if (grandTotal === 0) return null;

  const pct = (unlockedTotal / grandTotal) * 100;
  const clamped = Math.min(Math.max(pct, 0), 100);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <span>{symbol} Unlocks</span>
          <Info className="h-3 w-3 text-muted-foreground" />
        </h4>
        <Link
          href={`/asset/${symbol}#tokenomics`}
          className="text-xs text-primary hover:underline"
        >
          Explore Unlocks →
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono shrink-0">
          {pct.toFixed(2)}% Completed
        </span>
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-cyan-300 transition-all"
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
