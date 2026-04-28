"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { formatTimestamp, formatUSD, formatNumber } from "@/lib/utils";

export type AreaPoint = { ts: number; value: number };

export function SurfAreaChart({
  data,
  height = 240,
  formatY = "usd",
  color = "var(--color-primary)",
  yDomain,
}: {
  data: AreaPoint[];
  height?: number;
  formatY?: "usd" | "number" | "compact";
  color?: string;
  yDomain?: [number | string, number | string];
}) {
  const id = `g-${color.replace(/\W/g, "")}`;
  const fmt = (v: number) => {
    if (formatY === "usd") {
      return Math.abs(v) >= 1000
        ? formatUSD(v, { compact: true })
        : formatUSD(v);
    }
    if (formatY === "compact") {
      return formatNumber(v, { compact: true });
    }
    return formatNumber(v, { decimals: 2 });
  };

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            stroke="hsl(var(--border))"
            strokeDasharray="3 3"
            vertical={false}
            opacity={0.5}
          />
          <XAxis
            dataKey="ts"
            tickFormatter={(v) =>
              new Date(Number(v) * 1000).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            }
            stroke="hsl(var(--muted-foreground))"
            tickLine={false}
            axisLine={false}
            fontSize={11}
            minTickGap={32}
          />
          <YAxis
            dataKey="value"
            domain={yDomain ?? ["dataMin", "dataMax"]}
            tickFormatter={fmt}
            stroke="hsl(var(--muted-foreground))"
            tickLine={false}
            axisLine={false}
            width={70}
            fontSize={11}
          />
          <Tooltip
            cursor={{ stroke: "hsl(var(--muted-foreground))", strokeDasharray: "3 3" }}
            contentStyle={{
              backgroundColor: "hsl(var(--popover))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 8,
              fontSize: 12,
              padding: "8px 12px",
            }}
            labelFormatter={(v) => formatTimestamp(Number(v))}
            formatter={(v) => [fmt(Number(v)), ""]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
