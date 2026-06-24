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

export interface HistoryPoint {
  t: number; // epoch milliseconds — a real time axis, equally spaced by elapsed time
  meter: number; // team jubilance after this submission (the connected line)
  value: number; // the raw value someone submitted (a dot)
  color: string; // per-submitter colour; the username itself is never sent here
}

// Coloured dot for each submission. Colour identifies the submitter without
// naming them; `payload.color` is computed server-side from the login.
function renderDot(props: {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: HistoryPoint;
}) {
  const { cx, cy, index, payload } = props;
  if (cx == null || cy == null || !payload) {
    return <circle key={`dot-${index}`} r={0} />;
  }
  return (
    <circle key={`dot-${index}`} cx={cx} cy={cy} r={4} fill={payload.color} />
  );
}

export function History({ data }: { data: HistoryPoint[] }) {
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
        <Tooltip
          contentStyle={{
            background: "#181b22",
            border: "1px solid #2a2f3a",
            borderRadius: 8,
          }}
          labelFormatter={(ms) => new Date(Number(ms)).toLocaleString()}
          formatter={(v: number, name: string) => [v.toFixed(1), name]}
        />
        <Legend />
        {/* Team jubilance: the connected line. */}
        <Line
          type="monotone"
          dataKey="meter"
          name="jubilance"
          stroke="#5b8def"
          strokeWidth={2}
          dot={false}
          legendType="line"
          isAnimationActive={false}
        />
        {/* Individual submissions: dots coloured per (anonymous) submitter,
            not connected and kept out of the legend. */}
        <Line
          dataKey="value"
          name="submission"
          stroke="none"
          dot={renderDot}
          activeDot={false}
          legendType="none"
          isAnimationActive={false}
        />
        {/* Drag the handles to zoom the time window; slide it to pan. */}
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
