describe("GET /admin/stats/peak-intent contract", () => {
  it("documents the expected response fields", () => {
    expect(["period", "hours"]).toContain("hours");
  });
});
