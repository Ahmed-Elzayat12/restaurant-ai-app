import {
  FunctionCallingMode,
  GoogleGenerativeAI,
  SchemaType,
  type FunctionDeclaration,
  type Part
} from "@google/generative-ai";
import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";

export type GeminiSuggestion = {
  menuItemId: string;
  name: string;
  priceCents: number;
  currency: string;
  available: boolean;
  reason: string;
  offerId?: string;
  offerTitle?: string;
};

export type GeminiChatResult = {
  reply: string;
  suggestions: GeminiSuggestion[];
  toolCalls: Array<{ name: string; arguments: Record<string, unknown> }>;
};

const searchMenuDeclaration: FunctionDeclaration = {
  name: "search_menu",
  description:
    "Find menu items matching a food request, price, ingredient, category, and active offer constraints.",
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      query: { type: SchemaType.STRING },
      category: { type: SchemaType.STRING },
      minPriceCents: { type: SchemaType.NUMBER },
      maxPriceCents: { type: SchemaType.NUMBER },
      includeIngredients: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
      excludeIngredients: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
      dietaryTags: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
      activeOfferOnly: { type: SchemaType.BOOLEAN },
      availableOnly: { type: SchemaType.BOOLEAN }
    },
    required: ["query"]
  }
};

export class GeminiClient {
  private readonly client = new GoogleGenerativeAI(env.GEMINI_API_KEY);

  async generateChatResponse(
    userMessage: string,
    systemInstruction: string
  ): Promise<GeminiChatResult> {
    try {
      const model = this.client.getGenerativeModel({
        model: env.GEMINI_MODEL,
        systemInstruction,
        tools: [
          {
            functionDeclarations: [searchMenuDeclaration]
          }
        ],
        toolConfig: {
          functionCallingConfig: {
            mode: FunctionCallingMode.AUTO
          }
        }
      });

      const result = await model.generateContent(userMessage);
      const response = result.response;
      const candidates = response.candidates ?? [];
      const parts = candidates[0]?.content?.parts ?? [];

      return this.parseParts(parts, userMessage);
    } catch (error) {
      logger.warn("Gemini request failed, using fallback response", {
        error: error instanceof Error ? error.message : "unknown"
      });

      return {
        reply: "I can help you pick from the menu. Tell me your budget, preferred ingredients, or dietary needs.",
        suggestions: [],
        toolCalls: []
      };
    }
  }

  parseParts(parts: Part[], userMessage: string): GeminiChatResult {
    const toolCalls = parts
      .filter((part) => "functionCall" in part && part.functionCall)
      .map((part) => ({
        name: part.functionCall!.name,
        arguments: (part.functionCall!.args as Record<string, unknown>) ?? {}
      }));

    const text = parts
      .filter((part) => "text" in part && typeof part.text === "string")
      .map((part) => part.text)
      .join("\n")
      .trim();

    return {
      reply:
        text ||
        `I reviewed your request for "${userMessage}" and I am checking the menu for the best fit.`,
      suggestions: [],
      toolCalls
    };
  }
}
