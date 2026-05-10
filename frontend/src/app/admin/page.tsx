import Link from "next/link";
import { MetricCard } from "@/components/MetricCard";
import { getAdminJson } from "@/lib/admin-api";

type LostRevenueResponse = { items: Array<{ estimatedOpportunityCents: number }> };
type PeakIntentResponse = { hours: Array<{ requestCount: number }> };
type ConversionRateResponse = { conversionRate: number };

export default async function AdminPage() {
  const [lostRevenue, peakIntent, conversion] = await Promise.all([
    getAdminJson<LostRevenueResponse>("/admin/stats/lost-revenue?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z"),
    getAdminJson<PeakIntentResponse>("/admin/stats/peak-intent?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z"),
    getAdminJson<ConversionRateResponse>("/admin/stats/conversion-rate?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z")
  ]);

  const lostRevenueTotal = lostRevenue.items.reduce(
    (sum, item) => sum + item.estimatedOpportunityCents,
    0
  );
  const peakIntentTotal = peakIntent.hours.reduce((sum, item) => sum + item.requestCount, 0);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-black/55">Operations</p>
          <h1 className="font-display text-5xl">Demand Control Room</h1>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href="/admin/lost-revenue">Lost Revenue</Link>
          <Link href="/admin/peak-intent">Peak Intent</Link>
          <Link href="/admin/conversion-rate">Conversion Rate</Link>
          <Link href="/admin/operational-advice">Operational Advice</Link>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Lost Revenue"
          value={`$${(lostRevenueTotal / 100).toFixed(2)}`}
          hint="Estimated missed opportunity from unavailable requests"
        />
        <MetricCard
          label="Peak Intent"
          value={String(peakIntentTotal)}
          hint="Food-related requests captured in the selected range"
        />
        <MetricCard
          label="Conversion Rate"
          value={`${(conversion.conversionRate * 100).toFixed(1)}%`}
          hint="Suggestions that turned into cart additions"
        />
      </section>
    </main>
  );
}
