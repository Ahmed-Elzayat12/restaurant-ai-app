# Data Model: Restaurant AI Platform

## Overview

The v1 database uses PostgreSQL through TypeORM. The required core tables are
Menu, Orders, Offers, and ChatLogs. `OperationalAdvice` is added as a derived
output table for the 24-hour worker.

## Entity: Menu

Represents a menu item that can be suggested, ordered, or logged as unavailable.

**Table**: `menu_items`

**Fields**:

- `id`: UUID primary key
- `name`: required string, unique per restaurant
- `description`: optional string
- `category`: required string
- `ingredients`: required string array or JSON array
- `dietaryTags`: string array, such as vegetarian, vegan, gluten-free
- `allergenTags`: string array
- `priceCents`: required integer, minimum 0
- `currency`: required string, default `USD`
- `isAvailable`: required boolean
- `marginPriority`: required enum `low | medium | high`
- `activeFrom`: optional timestamp
- `activeUntil`: optional timestamp
- `restaurantId`: required string or UUID
- `createdAt`: timestamp
- `updatedAt`: timestamp

**Relationships**:

- One Menu item can be referenced by many Offers.
- One Menu item can be referenced in many Orders.
- One Menu item can appear in many ChatLogs suggestions.

**Validation Rules**:

- `name`, `category`, `priceCents`, `currency`, and `restaurantId` are required.
- `priceCents` must be non-negative.
- Unavailable items may be used for Lost Revenue matching but must not be
  returned as orderable recommendations.
- `marginPriority` may influence ranking but must not be exposed to customers.

## Entity: Offer

Represents a time-bound promotion attached to a menu item or category.

**Table**: `offers`

**Fields**:

- `id`: UUID primary key
- `title`: required string
- `description`: optional string
- `menuItemId`: optional UUID
- `category`: optional string
- `discountType`: enum `percentage | fixed | bundle | message_only`
- `discountValue`: optional integer
- `startsAt`: required timestamp
- `endsAt`: required timestamp
- `isActive`: required boolean
- `restaurantId`: required string or UUID
- `createdAt`: timestamp
- `updatedAt`: timestamp

**Relationships**:

- Offer may target one Menu item.
- Offer may target a category when `menuItemId` is empty.
- ChatLogs store offer IDs included in suggestions.

**Validation Rules**:

- `endsAt` must be after `startsAt`.
- Active offers are eligible only inside their time window.
- At least one of `menuItemId` or `category` must be present.

## Entity: Order

Represents cart additions and order activity needed for conversion attribution.

**Table**: `orders`

**Fields**:

- `id`: UUID primary key
- `customerId`: optional string or UUID
- `sessionId`: required string
- `restaurantId`: required string or UUID
- `status`: enum `cart | placed | cancelled`
- `items`: JSON array of order items with `menuItemId`, `name`, `quantity`,
  `unitPriceCents`, and optional `sourceChatLogId`
- `subtotalCents`: required integer
- `currency`: required string, default `USD`
- `createdAt`: timestamp
- `updatedAt`: timestamp

**Relationships**:

- Order item entries reference Menu item IDs.
- Order item entries may reference the ChatLog that suggested the item.

**Validation Rules**:

- Cart additions must include `sessionId` and at least one item.
- Conversion attribution is valid only when `sourceChatLogId` belongs to the
  same session and includes the added menu item in suggestions.
- `subtotalCents` must be non-negative.

## Entity: ChatLog

Represents customer chat requests, AI output, function calls, detected intents,
suggestions, and conversion metadata.

**Table**: `chat_logs`

**Fields**:

- `id`: UUID primary key
- `sessionId`: required string
- `customerId`: optional string or UUID
- `restaurantId`: required string or UUID
- `userMessage`: required string, sanitized
- `detectedIntent`: optional string
- `intentCategory`: optional string
- `requestedItemName`: optional string
- `requestedIngredients`: string array
- `unavailableRequest`: required boolean, default false
- `unavailableReason`: optional string
- `systemInstructionHash`: required string
- `toolCalls`: JSON array of tool call names, arguments, and result counts
- `suggestions`: JSON array of menu item IDs, offer IDs, customer-facing
  reasons, and rank
- `aiResponse`: required string, sanitized
- `convertedMenuItemIds`: string array
- `errorCode`: optional string
- `createdAt`: timestamp

**Relationships**:

- Suggestions reference Menu item IDs and Offer IDs.
- Converted item IDs correspond to Order item additions from the same session.

**Validation Rules**:

- `userMessage` and `aiResponse` must be sanitized before persistence.
- Tool call arguments must match the `search_menu` contract.
- `unavailableRequest` is true only when customer intent refers to an item or
  category not currently orderable.
- Logs must not store API keys, raw stack traces, or full hidden prompt text.

## Entity: OperationalAdvice

Represents the daily AI worker summary generated from ChatLogs and metrics.

**Table**: `operational_advice`

**Fields**:

- `id`: UUID primary key
- `restaurantId`: required string or UUID
- `periodStart`: required timestamp
- `periodEnd`: required timestamp
- `summary`: required string
- `recommendedActions`: JSON array of action items
- `sourceMetricSnapshot`: JSON object with Lost Revenue, Peak Intent, and
  Conversion Rate inputs
- `status`: enum `generated | reviewed | archived`
- `createdAt`: timestamp
- `reviewedAt`: optional timestamp

**Relationships**:

- Advice is derived from ChatLogs, Orders, Menu, and Offers for the period.

**Validation Rules**:

- `periodEnd` must be after `periodStart`.
- Worker must not include customer personal data in `summary` or actions.
- Advice generation must be idempotent per restaurant and period.

## Metric Derivation

### Lost Revenue

Source: `chat_logs` where `unavailableRequest = true`.

Group by requested item name or intent category. Estimate opportunity as request
count multiplied by closest matching available item price or category average.
This is an operational estimate, not accounting revenue.

### Peak Intent

Source: all food-related `chat_logs`.

Group by restaurant-local hour of `createdAt`. Return hourly counts for the
selected date range and optional category filter.

### Conversion Rate

Source: `chat_logs.suggestions` and `orders.items.sourceChatLogId`.

Formula: converted suggested items divided by suggested items for the selected
period. A conversion counts only when the order item references a ChatLog from
the same active customer journey.

## State Transitions

- `Order.status`: `cart -> placed`, `cart -> cancelled`
- `OperationalAdvice.status`: `generated -> reviewed -> archived`
- `Offer.isActive`: eligible only when true and current time is within
  `startsAt` and `endsAt`
