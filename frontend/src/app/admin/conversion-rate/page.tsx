import { ConversionRateChart } from "@/components/charts/ConversionRateChart";
import { getAdminJson } from "@/lib/admin-api";

export default async function ConversionRatePage() {
  const result = await getAdminJson<{
    suggestedCount: number;
    convertedCount: number;
    conversionRate: number;
  }>("/admin/stats/conversion-rate?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z");

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <h1 className="mb-6 font-display text-5xl">Conversion Rate</h1>
      <ConversionRateChart
        data={[
          { metric: "Suggested", value: result.suggestedCount },
          { metric: "Converted", value: result.convertedCount },
          { metric: "Rate x100", value: Number((result.conversionRate * 100).toFixed(1)) }
        ]}
      />
    </main>
  );
}
