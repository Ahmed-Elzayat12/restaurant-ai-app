import { executeSearchMenu, parseSearchMenuArgs } from "../../src/ai/search-menu.tool";

describe("search_menu tool", () => {
  const menu = [
    {
      id: "11111111-1111-1111-1111-111111111111",
      name: "Spicy Chicken Bowl",
      category: "main",
      ingredients: ["chicken", "rice", "hot sauce"],
      dietaryTags: [],
      allergenTags: [],
      priceCents: 1499,
      currency: "USD",
      isAvailable: true,
      marginPriority: "high",
      activeFrom: null,
      activeUntil: null,
      restaurantId: "demo-restaurant",
      description: null,
      offers: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const offers = [
    {
      id: "22222222-2222-2222-2222-222222222222",
      title: "Lunch Special",
      description: null,
      menuItemId: "11111111-1111-1111-1111-111111111111",
      category: null,
      discountType: "percentage",
      discountValue: 10,
      startsAt: new Date(Date.now() - 1000),
      endsAt: new Date(Date.now() + 1000),
      isActive: true,
      restaurantId: "demo-restaurant",
      menuItem: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  it("parses valid arguments", () => {
    expect(parseSearchMenuArgs({ query: "spicy chicken", maxPriceCents: 1500 })).toMatchObject({
      query: "spicy chicken",
      maxPriceCents: 1500
    });
  });

  it("returns ranked menu items", () => {
    const result = executeSearchMenu(
      {
        query: "spicy chicken",
        includeIngredients: [],
        excludeIngredients: [],
        dietaryTags: [],
        availableOnly: true
      },
      menu as never,
      offers as never
    );

    expect(result.items[0]?.name).toBe("Spicy Chicken Bowl");
    expect(result.items[0]?.offer?.title).toBe("Lunch Special");
  });
});
