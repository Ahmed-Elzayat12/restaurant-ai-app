import { createHash } from "node:crypto";
import { GeminiClient, type GeminiSuggestion } from "../ai/gemini-client.js";
import { buildMenuSystemInstruction } from "../ai/menu-system-instructions.js";
import { parseSearchMenuArgs } from "../ai/search-menu.tool.js";
import { AppDataSource } from "../database/data-source.js";
import { ChatLogEntity, type ChatSuggestion, type ToolCallRecord } from "../database/entities/chat-log.entity.js";
import { logger } from "../lib/logger.js";
import type { ChatRequest } from "../validation/schemas.js";
import { MenuService } from "./menu.service.js";

export class ChatService {
  private readonly geminiClient = new GeminiClient();
  private readonly menuService = new MenuService();
  private readonly chatLogRepo = AppDataSource.getRepository(ChatLogEntity);

  async createChat(request: ChatRequest) {
    const [menu, offers] = await Promise.all([
      this.menuService.getCurrentMenu(),
      this.menuService.getActiveOffers()
    ]);

    const systemInstruction = buildMenuSystemInstruction(menu, offers);
    const geminiResult = await this.geminiClient.generateChatResponse(request.message, systemInstruction);

    const toolCalls: ToolCallRecord[] = [];
    let suggestions: GeminiSuggestion[] = [...geminiResult.suggestions];
    let unavailableIntent: { requestedText: string; closestCategory: string } | undefined;

    for (const toolCall of geminiResult.toolCalls) {
      if (toolCall.name !== "search_menu") {
        continue;
      }

      const args = parseSearchMenuArgs({
        query: request.message,
        availableOnly: true,
        ...(request.preferences ?? {}),
        ...toolCall.arguments
      });
      const result = await this.menuService.searchMenu(args);

      toolCalls.push({
        name: toolCall.name,
        arguments: args,
        resultCount: result.items.length
      });

      if (result.unavailableIntent) {
        unavailableIntent = result.unavailableIntent;
      }

      suggestions = result.items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        priceCents: item.priceCents,
        currency: item.currency,
        available: item.available,
        reason: item.recommendationHint,
        offerId: item.offer?.offerId,
        offerTitle: item.offer?.title
      }));
    }

    if (suggestions.length === 0) {
      const fallback = await this.menuService.searchMenu({
        query: request.message,
        category: request.preferences?.category,
        maxPriceCents: request.preferences?.maxPriceCents,
        excludeIngredients: request.preferences?.excludedIngredients ?? [],
        dietaryTags: request.preferences?.dietaryTags ?? [],
        includeIngredients: [],
        availableOnly: true
      });

      unavailableIntent = unavailableIntent ?? fallback.unavailableIntent;
      suggestions = fallback.items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        priceCents: item.priceCents,
        currency: item.currency,
        available: item.available,
        reason: item.recommendationHint,
        offerId: item.offer?.offerId,
        offerTitle: item.offer?.title
      }));
    }

    const persistedSuggestions: ChatSuggestion[] = suggestions.map((suggestion, index) => ({
      ...suggestion,
      rank: index + 1
    }));

    const chatLog = this.chatLogRepo.create({
      sessionId: request.sessionId,
      customerId: request.customerId ?? null,
      restaurantId: "demo-restaurant",
      userMessage: request.message,
      detectedIntent: "menu_recommendation",
      intentCategory: request.preferences?.category ?? null,
      requestedItemName: unavailableIntent?.requestedText ?? null,
      requestedIngredients: request.preferences?.excludedIngredients ?? [],
      unavailableRequest: Boolean(unavailableIntent),
      unavailableReason: unavailableIntent ? "No exact available match" : null,
      systemInstructionHash: createHash("sha256").update(systemInstruction).digest("hex"),
      toolCalls,
      suggestions: persistedSuggestions,
      aiResponse:
        geminiResult.reply ||
        (suggestions.length > 0
          ? `Here are some options that fit your request: ${suggestions.map((item) => item.name).join(", ")}`
          : "I could not find an exact match, but I can help you explore alternatives."),
      convertedMenuItemIds: [],
      errorCode: null
    });

    const saved = await this.chatLogRepo.save(chatLog);
    logger.info("Chat request processed", {
      chatLogId: saved.id,
      sessionId: saved.sessionId,
      suggestionCount: saved.suggestions.length
    });

    return {
      chatLogId: saved.id,
      sessionId: saved.sessionId,
      reply: saved.aiResponse,
      suggestions: persistedSuggestions.map((suggestion) => ({
        menuItemId: suggestion.menuItemId,
        name: suggestion.name,
        priceCents: suggestion.priceCents,
        currency: suggestion.currency,
        available: suggestion.available,
        reason: suggestion.reason,
        offerId: suggestion.offerId,
        offerTitle: suggestion.offerTitle
      })),
      unavailableIntent
    };
  }
}
