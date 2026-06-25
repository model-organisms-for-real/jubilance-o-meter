"use client";

import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipProps } from "recharts";

export interface Person {
  login: string;
  color: string;
}

// A chart row: the timestamp, the team mean, and one numeric key per person
// (null before that person's first submission).
export type HistoryRow = Record<string, number | null>;

// Custom tooltip: each present person's value in their colour, plus the team
// mean (which is no longer drawn as a line but still reported on hover).
function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;
  const mean = (payload[0].payload as HistoryRow).mean;
  return (
    <div
      style={{
        background: "#181b22",
        border: "1px solid #2a2f3a",
        borderRadius: 8,
        padding: "0.5rem 0.6rem",
        fontSize: 12,
        lineHeight: 1.5,
      }}
    >
      <div style={{ color: "#9aa0a6", marginBottom: 4 }}>
        {new Date(Number(label)).toLocaleString()}
      </div>
      {payload
        .filter((p) => p.value != null && !String(p.dataKey).endsWith("__pt"))
        .map((p) => (
          <div key={String(p.dataKey)} style={{ color: p.color }}>
            {p.name}: {Number(p.value).toFixed(1)}
          </div>
        ))}
      {typeof mean === "number" && (
        <div
          style={{
            color: "#f2f2f2",
            fontWeight: 600,
            marginTop: 4,
            paddingTop: 4,
            borderTop: "1px solid #2a2f3a",
          }}
        >
          Team mean: {mean.toFixed(1)}
        </div>
      )}
    </div>
  );
}

export function History({
  data,
  people,
}: {
  data: HistoryRow[];
  people: Person[];
}) {
  if (data.length === 0) {
    return <p className="empty">No votes yet — the meter sits at neutral.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 8, right: 20, bottom: 4, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3a" />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickFormatter={(ms: number) =>
            new Date(ms).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          }
          stroke="#9aa0a6"
          fontSize={12}
        />
        <YAxis domain={[0, 100]} stroke="#9aa0a6" fontSize={12} />
        <Tooltip content={<ChartTooltip />} />
        <Legend />
        {/* One smooth curve per teammate, held flat after their last submission. */}
        {people.map((p) => (
          <Line
            key={p.login}
            type="monotone"
            dataKey={p.login}
            name={p.login}
            stroke={p.color}
            strokeWidth={1.5}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        ))}
        {/* Dots marking each person's actual submissions (invisible line, dots only). */}
        {people.map((p) => (
          <Line
            key={`${p.login}__pt`}
            dataKey={`${p.login}__pt`}
            stroke="none"
            dot={{ r: 2.5, fill: p.color, strokeWidth: 0 }}
            legendType="none"
            isAnimationActive={false}
          />
        ))}
        <Brush
          dataKey="t"
          height={34}
          travellerWidth={8}
          stroke="#5b8def"
          fill="#181b22"
          tickFormatter={(ms: number) =>
            new Date(ms).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          }
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
