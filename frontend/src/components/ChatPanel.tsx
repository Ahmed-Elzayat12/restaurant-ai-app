"use client";

import { useState, useTransition } from "react";
import { postJson } from "../lib/client-api";

type ChatResponse = {
  chatLogId: string;
  sessionId: string;
  reply: string;
  suggestions: Array<{
    menuItemId: string;
    name: string;
    priceCents: number;
    currency: string;
    available: boolean;
    reason: string;
    offerTitle?: string;
  }>;
  unavailableIntent?: {
    requestedText: string;
    closestCategory: string;
  };
};

export function ChatPanel() {
  const [message, setMessage] = useState("I want a spicy chicken meal under $15 with offers");
  const [result, setResult] = useState<ChatResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 rounded-lg border border-black/10 bg-white/80 p-6 shadow-sm">
      <div className="space-y-2">
        <h1 className="font-display text-4xl">Digital Waiter</h1>
        <p className="max-w-2xl text-sm text-black/70">
          Ask for ingredients, budget, dietary needs, or current offers. Suggestions come from the backend menu and offer data.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="min-h-32 rounded-md border border-black/10 bg-canvas px-4 py-3 text-base"
        />
        <button
          type="button"
          className="w-fit rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white"
          onClick={() =>
            startTransition(async () => {
              try {
                setError(null);
                const response = await postJson<ChatResponse>("/chat", {
                  sessionId: "browser-session-1",
                  message
                });
                setResult(response);
              } catch (requestError) {
                setError(requestError instanceof Error ? requestError.message : "Request failed");
              }
            })
          }
          disabled={isPending}
        >
          {isPending ? "Checking menu..." : "Ask the waiter"}
        </button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {result ? (
        <div className="grid gap-4 lg:grid-cols-[1.2fr,0.8fr]">
          <article className="rounded-md bg-sand p-4">
            <h2 className="mb-2 text-lg font-semibold">Assistant reply</h2>
            <p className="text-sm leading-6">{result.reply}</p>
          </article>

          <aside className="rounded-md bg-olive/10 p-4">
            <h2 className="mb-2 text-lg font-semibold">Suggested items</h2>
            <div className="space-y-3">
              {result.suggestions.map((suggestion) => (
                <div key={suggestion.menuItemId} className="rounded-md border border-black/10 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{suggestion.name}</p>
                      <p className="text-sm text-black/70">{suggestion.reason}</p>
                    </div>
                    <span className="text-sm font-semibold">
                      {(suggestion.priceCents / 100).toFixed(2)} {suggestion.currency}
                    </span>
                  </div>
                  {suggestion.offerTitle ? (
                    <p className="mt-2 text-xs uppercase tracking-wide text-accent">{suggestion.offerTitle}</p>
                  ) : null}
                </div>
              ))}
            </div>
            {result.unavailableIntent ? (
              <p className="mt-4 text-sm text-black/70">
                Original unavailable request: {result.unavailableIntent.requestedText}
              </p>
            ) : null}
          </aside>
        </div>
      ) : null}
    </section>
  );
}
