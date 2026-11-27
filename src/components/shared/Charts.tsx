"use client";

import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { formatBytes } from "@/lib/client/image";

const AXIS_STYLE = { fontSize: 12, fill: "#5C6B62" } as const;

function ChartTooltip() {
  return (
    <Tooltip
      cursor={{ fill: "rgba(8,127,91,0.06)" }}
      contentStyle={{
        borderRadius: 12,
        border: "1px solid #DCE7DE",
        boxShadow: "0 12px 32px -12px rgba(6,59,43,0.25)",
        fontSize: 13,
      }}
    />
  );
}

export function AreaChartCard({
  data, series, height = 260, xKey = "label",
}: {
  data: Record<string, any>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
  xKey?: string;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={i} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EFE7" vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS_STYLE} tickLine={false} axisLine={{ stroke: "#DCE7DE" }} />
          <YAxis tick={AXIS_STYLE} tickLine={false} axisLine={false} width={44} />
          {ChartTooltip()}
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.5}
              fill={`url(#grad-${s.key})`}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarChartCard({
  data, series, height = 260, xKey = "label", vertical = false, xAngle = 0,
}: {
  data: Record<string, any>[];
  series: { key: string; name: string; color: string }[];
  height?: number;
  xKey?: string;
  vertical?: boolean;
  xAngle?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ top: 8, right: 12, left: vertical ? 24 : -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EFE7" vertical={vertical} horizontal={!vertical} />
          {vertical ? (
            <>
              <XAxis type="number" tick={AXIS_STYLE} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey={xKey} tick={{ ...AXIS_STYLE, fontSize: 11 }} tickLine={false} axisLine={false} width={150} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tick={{ ...AXIS_STYLE, fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#DCE7DE" }} angle={xAngle} textAnchor={xAngle ? "end" : "middle"} height={xAngle ? 70 : 30} interval={0} />
              <YAxis tick={AXIS_STYLE} tickLine={false} axisLine={false} width={44} />
            </>
          )}
          {ChartTooltip()}
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[6, 6, 0, 0]} maxBarSize={38} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PieChartCard({
  data, height = 260, donut = true,
}: {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  donut?: boolean;
}) {
  const PALETTE = ["#087F5B", "#D8B34A", "#0A5C44", "#6BA368", "#A3C293", "#B3261E", "#5C6B62"];
  const filtered = data.filter((d) => d.value > 0);
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={filtered}
            dataKey="value"
            nameKey="name"
            innerRadius={donut ? "58%" : 0}
            outerRadius="82%"
            paddingAngle={2}
            strokeWidth={2}
            stroke="#fff"
          >
            {filtered.map((d, i) => (
              <Cell key={i} fill={d.color ?? PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          {ChartTooltip()}
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export { formatBytes };
