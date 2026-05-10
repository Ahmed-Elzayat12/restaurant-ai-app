import { PeakIntentChart } from "@/components/charts/PeakIntentChart";
import { getAdminJson } from "@/lib/admin-api";

export default async function PeakIntentPage() {
  const result = await getAdminJson<{
    hours: Array<{ hourLocal: string; requestCount: number }>;
  }>("/admin/stats/peak-intent?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z");

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <h1 className="mb-6 font-display text-5xl">Peak Intent</h1>
      <PeakIntentChart data={result.hours} />
    </main>
  );
}
