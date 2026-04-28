"use client";

import { useState } from "react";
import { SurfAreaChart } from "@/components/charts/area-chart";
import { Empty } from "@/components/ui/empty";
import type { SurfResult } from "@/lib/surf";
import type { MarketMetricPoint, MindsharePoint, DefiMetricPoint } from "@/lib/surf-types";

type Tab = "price" | "fees" | "mindshare";

interface Props {
  symbol: string;
  price: SurfResult<MarketMetricPoint[]>;
  mindshare: SurfResult<MindsharePoint[]>;
  fees: SurfResult<DefiMetricPoint[]>;
}

export function AssetChartTabs({ symbol, price, mindshare, fees }: Props) {
  const [tab, setTab] = useState<Tab>("price");

  const priceData =
    price.ok && price.data.length > 0
      ? price.data
          .map((p) => ({ ts: p.timestamp, value: p.value }))
          .sort((a, b) => a.ts - b.ts)
      : null;

  const mindshareData =
    mindshare.ok && mindshare.data.length > 0
      ? mindshare.data
          .map((p) => ({ ts: p.timestamp, value: p.value }))
          .sort((a, b) => a.ts - b.ts)
      : null;

  const feesData =
    fees.ok && fees.data.length > 0
      ? fees.data
          .map((p) => ({ ts: p.timestamp, value: p.value }))
          .sort((a, b) => a.ts - b.ts)
      : null;

  return (
    <div>
      {/* Tab row */}
      <div className="flex gap-2 mb-4">
        <TabButton active={tab === "price"} onClick={() => setTab("price")}>
          Price
        </TabButton>
        <TabButton active={tab === "fees"} onClick={() => setTab("fees")}>
          Fees{" "}
          <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-accent text-white leading-none">
            NEW
          </span>
        </TabButton>
        <TabButton
          active={tab === "mindshare"}
          onClick={() => setTab("mindshare")}
        >
          Mindshare{" "}
          <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-accent text-white leading-none">
            NEW
          </span>
        </TabButton>
      </div>

      {/* Chart panels */}
      {tab === "price" &&
        (priceData ? (
          <SurfAreaChart data={priceData} formatY="usd" height={260} />
        ) : (
          <Empty
            title="No price data"
            description={!price.ok ? price.error : undefined}
          />
        ))}

      {tab === "fees" &&
        (feesData ? (
          <SurfAreaChart
            data={feesData}
            formatY="usd"
            height={260}
            color="hsl(var(--chart-3))"
          />
        ) : (
          <Empty
            title={`No fees data for ${symbol}`}
            description={
              !fees.ok
                ? fees.error
                : "This asset may not have DeFi protocol fee data."
            }
          />
        ))}

      {tab === "mindshare" &&
        (mindshareData ? (
          <SurfAreaChart
            data={mindshareData}
            formatY="compact"
            height={260}
            color="hsl(var(--chart-2))"
          />
        ) : (
          <Empty
            title="No mindshare data"
            description={!mindshare.ok ? mindshare.error : undefined}
          />
        ))}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center px-3 py-1.5 rounded text-sm transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted hover:bg-muted/80 text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
