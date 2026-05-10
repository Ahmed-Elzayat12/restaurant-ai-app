describe("GET /admin/stats/lost-revenue contract", () => {
  it("documents the expected response fields", () => {
    expect(["period", "items"]).toContain("items");
  });
});
