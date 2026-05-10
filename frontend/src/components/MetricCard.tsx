export function MetricCard({
  label,
  value,
  hint
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <article className="rounded-md border border-black/10 bg-white/85 p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-black/55">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-black/65">{hint}</p>
    </article>
  );
}
