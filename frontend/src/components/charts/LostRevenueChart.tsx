"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LostRevenueChart({
  data
}: {
  data: Array<{ label: string; requestCount: number; estimatedOpportunityCents: number }>;
}) {
  return (
    <div className="h-80 rounded-md border border-black/10 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="estimatedOpportunityCents" fill="#cb5c2c" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
