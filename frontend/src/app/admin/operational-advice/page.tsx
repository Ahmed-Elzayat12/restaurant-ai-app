import { getAdminJson } from "@/lib/admin-api";

export default async function OperationalAdvicePage() {
  const result = await getAdminJson<{
    items: Array<{
      id: string;
      summary: string;
      recommendedActions: string[];
      status: string;
    }>;
  }>("/admin/operational-advice?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z");

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <h1 className="mb-6 font-display text-5xl">Operational Advice</h1>
      <div className="space-y-4">
        {result.items.map((item) => (
          <article key={item.id} className="rounded-md border border-black/10 bg-white/85 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-black/50">{item.status}</p>
            <p className="mt-3 text-base leading-7">{item.summary}</p>
            <ul className="mt-4 list-disc pl-5 text-sm text-black/70">
              {item.recommendedActions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}
