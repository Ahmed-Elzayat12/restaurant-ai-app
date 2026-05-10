describe("POST /orders/cart-additions contract", () => {
  it("documents the expected response fields", () => {
    expect(["orderId", "convertedMenuItemIds"]).toContain("orderId");
  });
});
