describe("GeminiClient", () => {
  it("extracts tool calls and text from response parts", async () => {
    process.env.DATABASE_URL = "postgres://localhost/test";
    process.env.GEMINI_API_KEY = "test-key";
    process.env.ADMIN_SESSION_SECRET = "admin-secret";
    process.env.WORKER_SHARED_SECRET = "worker-secret";

    const { GeminiClient } = await import("../../src/ai/gemini-client");
    const client = new GeminiClient();
    const result = client.parseParts(
      [
        {
          functionCall: {
            name: "search_menu",
            args: { query: "vegetarian lunch" }
          }
        } as never,
        { text: "Here are some ideas." } as never
      ],
      "vegetarian lunch"
    );

    expect(result.reply).toContain("Here are some ideas.");
    expect(result.toolCalls[0]?.name).toBe("search_menu");
  });
});
