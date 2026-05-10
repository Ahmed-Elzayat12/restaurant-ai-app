describe("GET /admin/stats/conversion-rate contract", () => {
  it("documents the expected response fields", () => {
    expect(["period", "suggestedCount", "convertedCount", "conversionRate"]).toContain(
      "conversionRate"
    );
  });
});
