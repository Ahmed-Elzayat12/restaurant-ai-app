"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";

export function ConversionRateChart({
  data
}: {
  data: Array<{ metric: string; value: number }>;
}) {
  return (
    <div className="h-80 rounded-md border border-black/10 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="metric" />
          <Radar dataKey="value" fill="#cb5c2c" fillOpacity={0.5} stroke="#cb5c2c" />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
