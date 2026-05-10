import { LostRevenueChart } from "@/components/charts/LostRevenueChart";
import { getAdminJson } from "@/lib/admin-api";

export default async function LostRevenuePage() {
  const result = await getAdminJson<{
    items: Array<{ label: string; requestCount: number; estimatedOpportunityCents: number }>;
  }>("/admin/stats/lost-revenue?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z");

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <h1 className="mb-6 font-display text-5xl">Lost Revenue</h1>
      <LostRevenueChart data={result.items} />
    </main>
  );
}
