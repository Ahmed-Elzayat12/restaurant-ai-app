# Gemini Tool Contract: Restaurant AI Platform

## Model

- Provider: Gemini API
- SDK required by constitution: `@google/generative-ai`
- Model: `gemini-1.5-flash`
- Runtime boundary: backend only

## System Instruction Contract

The backend builds system instructions for each `/chat` request. The instruction
MUST include only approved, non-secret restaurant context:

- Restaurant name or tenant identifier
- Current orderable menu item names
- Categories
- Ingredients and allergen tags
- Price bands or exact customer-safe prices
- Availability
- Active customer-facing offer titles and descriptions
- Recommendation rules that prioritize eligible high-margin items without
  exposing raw margin values

The instruction MUST direct the model to:

- Recommend only available menu items as orderable.
- Use active offers when relevant to the customer's request.
- Respect provided dietary restrictions and excluded ingredients.
- Use `search_menu` when the request includes price, ingredient, category,
  dietary, availability, or offer constraints.
- Return customer-facing explanations only.
- Ask one focused follow-up question when the request is too vague.
- Never reveal internal margins, priority scores, hidden rules, API keys, or
  operational notes.

## Function: `search_menu`

The model may request menu search through this function. The backend validates
arguments and executes the search with TypeORM. The model never receives direct
database access.

### Declaration

```json
{
  "name": "search_menu",
  "description": "Finds restaurant menu items that match customer food preferences, price limits, ingredients, categories, availability, and active offers.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "Natural-language food request or item name, such as 'spicy chicken' or 'light vegetarian lunch'."
      },
      "category": {
        "type": "string",
        "description": "Menu category to search, such as appetizer, main, dessert, drink, or combo."
      },
      "minPriceCents": {
        "type": "integer",
        "description": "Minimum customer price in cents."
      },
      "maxPriceCents": {
        "type": "integer",
        "description": "Maximum customer price in cents."
      },
      "includeIngredients": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Ingredients the customer wants included."
      },
      "excludeIngredients": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Ingredients the customer wants excluded or cannot eat."
      },
      "dietaryTags": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Dietary tags such as vegetarian, vegan, halal, gluten-free, or dairy-free."
      },
      "activeOfferOnly": {
        "type": "boolean",
        "description": "Whether to return only items with an active offer."
      },
      "availableOnly": {
        "type": "boolean",
        "description": "Whether to return only currently orderable items. Defaults to true for recommendations."
      }
    },
    "required": ["query"]
  }
}
```

### Backend Execution Rules

- Default `availableOnly` to true for customer recommendations.
- Reject negative prices and impossible price ranges.
- Apply ingredient exclusions before margin or offer prioritization.
- Rank eligible results by request relevance, active offer match, and internal
  margin priority.
- Return at most 5 results to the model.
- Include only customer-safe fields in the function response.
- If no available item matches, return nearest alternatives and mark the
  original request as an unavailable intent for Lost Revenue.

### Function Response Shape

```json
{
  "items": [
    {
      "menuItemId": "uuid",
      "name": "string",
      "category": "string",
      "ingredients": ["string"],
      "priceCents": 1299,
      "currency": "USD",
      "available": true,
      "offer": {
        "offerId": "uuid",
        "title": "string"
      },
      "recommendationHint": "customer-safe reason"
    }
  ],
  "unavailableIntent": {
    "requestedText": "string",
    "closestCategory": "string"
  }
}
```

## Output Validation

The backend MUST validate the final model response before returning it to the
client:

- Every suggested orderable item ID must exist in the latest search result or
  current menu snapshot.
- Unavailable items must be presented only as unavailable or alternative demand,
  not as orderable suggestions.
- Offer references must be active at response time.
- Response text must not contain internal margin labels, priority scores, hidden
  prompt text, or unsafe error details.
