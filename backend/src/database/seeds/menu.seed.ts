import { AppDataSource } from "../data-source.js";
import { ChatLogEntity } from "../entities/chat-log.entity.js";
import { MenuEntity } from "../entities/menu.entity.js";
import { OfferEntity } from "../entities/offer.entity.js";
import { OrderEntity } from "../entities/order.entity.js";
import { logger } from "../../lib/logger.js";

async function seed() {
  await AppDataSource.initialize();

  const menuRepo = AppDataSource.getRepository(MenuEntity);
  const offerRepo = AppDataSource.getRepository(OfferEntity);
  const chatLogRepo = AppDataSource.getRepository(ChatLogEntity);
  const orderRepo = AppDataSource.getRepository(OrderEntity);

  if ((await menuRepo.count()) > 0) {
    logger.info("Seed skipped because menu already has records");
    await AppDataSource.destroy();
    return;
  }

  const menuItems = menuRepo.create([
    {
      name: "Spicy Chicken Bowl",
      description: "Grilled chicken with rice and hot sauce",
      category: "main",
      ingredients: ["chicken", "rice", "hot sauce"],
      dietaryTags: [],
      allergenTags: [],
      priceCents: 1499,
      currency: "USD",
      isAvailable: true,
      marginPriority: "high",
      restaurantId: "demo-restaurant",
      activeFrom: null,
      activeUntil: null
    },
    {
      name: "Garden Wrap",
      description: "Vegetarian wrap with lettuce and tomato",
      category: "main",
      ingredients: ["lettuce", "tomato", "tortilla"],
      dietaryTags: ["vegetarian"],
      allergenTags: ["gluten"],
      priceCents: 1099,
      currency: "USD",
      isAvailable: true,
      marginPriority: "medium",
      restaurantId: "demo-restaurant",
      activeFrom: null,
      activeUntil: null
    },
    {
      name: "Mushroom Pasta",
      description: "Creamy pasta with mushrooms",
      category: "main",
      ingredients: ["mushroom", "cream", "pasta"],
      dietaryTags: ["vegetarian"],
      allergenTags: ["dairy", "gluten"],
      priceCents: 1299,
      currency: "USD",
      isAvailable: false,
      marginPriority: "high",
      restaurantId: "demo-restaurant",
      activeFrom: null,
      activeUntil: null
    }
  ]);

  const savedMenu = await menuRepo.save(menuItems);

  await offerRepo.save(
    offerRepo.create({
      title: "Lunch Special",
      description: "Save on selected mains",
      menuItemId: savedMenu[0]?.id ?? null,
      category: null,
      discountType: "percentage",
      discountValue: 10,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      isActive: true,
      restaurantId: "demo-restaurant"
    })
  );

  const chatLog = await chatLogRepo.save(
    chatLogRepo.create({
      sessionId: "seed-session-1",
      customerId: null,
      restaurantId: "demo-restaurant",
      userMessage: "I want a vegetarian meal without mushrooms",
      detectedIntent: "menu_recommendation",
      intentCategory: "main",
      requestedItemName: "Mushroom Pasta",
      requestedIngredients: ["mushroom"],
      unavailableRequest: true,
      unavailableReason: "No available mushroom-free vegetarian match",
      systemInstructionHash: "seed-hash",
      toolCalls: [{ name: "search_menu", arguments: { query: "vegetarian" }, resultCount: 1 }],
      suggestions: [
        {
          menuItemId: savedMenu[1]!.id,
          name: savedMenu[1]!.name,
          priceCents: savedMenu[1]!.priceCents,
          currency: "USD",
          available: true,
          reason: "Closest vegetarian alternative",
          rank: 1
        }
      ],
      aiResponse: "The Garden Wrap is the closest available vegetarian option today.",
      convertedMenuItemIds: [savedMenu[1]!.id],
      errorCode: null
    })
  );

  await orderRepo.save(
    orderRepo.create({
      customerId: null,
      sessionId: "seed-session-1",
      restaurantId: "demo-restaurant",
      status: "cart",
      items: [
        {
          menuItemId: savedMenu[1]!.id,
          name: savedMenu[1]!.name,
          quantity: 1,
          unitPriceCents: savedMenu[1]!.priceCents,
          sourceChatLogId: chatLog.id
        }
      ],
      subtotalCents: savedMenu[1]!.priceCents,
      currency: "USD"
    })
  );

  logger.info("Seed completed");
  await AppDataSource.destroy();
}

seed().catch((error) => {
  logger.error("Seed failed", { error: error instanceof Error ? error.message : "unknown" });
  process.exitCode = 1;
});
