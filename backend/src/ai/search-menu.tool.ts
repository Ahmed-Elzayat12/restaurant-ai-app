import { ApiError } from "../api/error-handler.js";
import type { MenuEntity } from "../database/entities/menu.entity.js";
import type { OfferEntity } from "../database/entities/offer.entity.js";
import { searchMenuArgsSchema, type SearchMenuArgs } from "../validation/schemas.js";

export type SearchMenuResult = {
  items: Array<{
    menuItemId: string;
    name: string;
    category: string;
    ingredients: string[];
    priceCents: number;
    currency: string;
    available: boolean;
    offer?: { offerId: string; title: string };
    recommendationHint: string;
  }>;
  unavailableIntent?: {
    requestedText: string;
    closestCategory: string;
  };
};

function marginScore(priority: MenuEntity["marginPriority"]): number {
  if (priority === "high") return 3;
  if (priority === "medium") return 2;
  return 1;
}

export function parseSearchMenuArgs(input: unknown): SearchMenuArgs {
  const parsed = searchMenuArgsSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiError(400, "INVALID_SEARCH_MENU_ARGS", "Invalid search_menu arguments");
  }
  return parsed.data;
}

export function executeSearchMenu(
  input: SearchMenuArgs,
  menu: MenuEntity[],
  offers: OfferEntity[]
): SearchMenuResult {
  const query = input.query.toLowerCase();
  const filtered = menu
    .filter((item) => (input.availableOnly ?? true ? item.isAvailable : true))
    .filter((item) => !input.category || item.category.toLowerCase() === input.category.toLowerCase())
    .filter((item) => !input.minPriceCents || item.priceCents >= input.minPriceCents)
    .filter((item) => !input.maxPriceCents || item.priceCents <= input.maxPriceCents)
    .filter((item) =>
      input.includeIngredients.length === 0 ||
      input.includeIngredients.every((ingredient) =>
        item.ingredients.some((value) => value.toLowerCase().includes(ingredient.toLowerCase()))
      )
    )
    .filter((item) =>
      input.excludeIngredients.length === 0 ||
      input.excludeIngredients.every(
        (ingredient) =>
          !item.ingredients.some((value) => value.toLowerCase().includes(ingredient.toLowerCase()))
      )
    )
    .filter((item) =>
      input.dietaryTags.length === 0 ||
      input.dietaryTags.every((tag) =>
        item.dietaryTags.some((value) => value.toLowerCase() === tag.toLowerCase())
      )
    )
    .map((item) => {
      const activeOffer = offers.find(
        (offer) =>
          offer.isActive &&
          (offer.menuItemId === item.id || offer.category?.toLowerCase() === item.category.toLowerCase())
      );

      const relevance =
        item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query) ? 5 : 1;
      const score = relevance + marginScore(item.marginPriority) + (activeOffer ? 2 : 0);

      return { item, score, activeOffer };
    })
    .filter((entry) => !input.activeOfferOnly || entry.activeOffer)
    .sort((left, right) => right.score - left.score)
    .slice(0, 5);

  if (filtered.length === 0) {
    const closestCategory = menu.find((item) => item.category)?.category ?? "menu";
    return {
      items: [],
      unavailableIntent: {
        requestedText: input.query,
        closestCategory
      }
    };
  }

  return {
    items: filtered.map(({ item, activeOffer }) => ({
      menuItemId: item.id,
      name: item.name,
      category: item.category,
      ingredients: item.ingredients,
      priceCents: item.priceCents,
      currency: item.currency,
      available: item.isAvailable,
      offer: activeOffer ? { offerId: activeOffer.id, title: activeOffer.title } : undefined,
      recommendationHint: `${item.name} matches the request, price, and ingredient filters.`
    }))
  };
}
