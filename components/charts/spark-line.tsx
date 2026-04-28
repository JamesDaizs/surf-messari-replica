"use client";

import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";

export function SparkLine({
  data,
  positive,
  height = 36,
  width = 96,
}: {
  data: { value: number }[];
  positive?: boolean;
  height?: number;
  width?: number;
}) {
  const color = positive
    ? "rgb(52 211 153)"
    : positive === false
      ? "rgb(248 113 113)"
      : "hsl(var(--primary))";
  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
