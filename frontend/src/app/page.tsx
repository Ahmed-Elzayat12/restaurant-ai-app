import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-[0.35em] text-black/55">Restaurant AI Platform</p>
        <h1 className="max-w-3xl font-display text-6xl leading-none">
          Customer suggestions and operational demand signals in one workflow.
        </h1>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link className="rounded-md bg-accent px-5 py-3 text-white" href="/chat">
          Open customer chat
        </Link>
        <Link className="rounded-md border border-black/15 bg-white px-5 py-3" href="/admin">
          Open admin dashboard
        </Link>
      </div>
    </main>
  );
}
