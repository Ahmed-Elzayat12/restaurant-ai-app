"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function PeakIntentChart({
  data
}: {
  data: Array<{ hourLocal: string; requestCount: number }>;
}) {
  return (
    <div className="h-80 rounded-md border border-black/10 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hourLocal" minTickGap={18} />
          <YAxis />
          <Tooltip />
          <Line dataKey="requestCount" stroke="#5d6b2d" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
