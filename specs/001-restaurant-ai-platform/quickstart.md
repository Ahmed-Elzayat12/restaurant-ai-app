# Quickstart: Restaurant AI Platform

## Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Gemini API key for server-side use

## Environment

Create backend `.env` from `.env.example` with these keys:

```text
DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/restaurant_ai
GEMINI_API_KEY=replace-with-local-key
GEMINI_MODEL=gemini-1.5-flash
ADMIN_SESSION_SECRET=replace-with-local-secret
WORKER_SHARED_SECRET=replace-with-local-secret
RESTAURANT_TIMEZONE=Africa/Cairo
```

Create frontend `.env.local` with these keys:

```text
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
BACKEND_URL=http://localhost:3001
ADMIN_SESSION_SECRET=replace-with-local-secret
```

Rules:

- Do not commit `.env`.
- Do not expose `GEMINI_API_KEY` through `NEXT_PUBLIC_` variables.
- Do not expose `ADMIN_SESSION_SECRET` through `NEXT_PUBLIC_` variables.
- Keep menu priority and margin values server-side.

## Install

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Database Setup

```bash
createdb restaurant_ai

cd backend
npm run typeorm:migration:run
npm run seed:menu
```

Seed data should include:

- Menu items with ingredients, price, availability, category, and margin priority
- Active and inactive offers
- Sample chat logs for Lost Revenue and Peak Intent
- Sample cart additions linked to suggestions

## Run Locally

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

Expected local URLs:

- Backend: `http://localhost:3001`
- Frontend: `http://localhost:3000`
- Customer chat: `http://localhost:3000/chat`
- Admin dashboard: `http://localhost:3000/admin`

## Validate Chat

Send a chat request:

```bash
curl -X POST http://localhost:3001/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "local-session-1",
    "message": "I want a spicy chicken meal under $15 with any offers"
  }'
```

Expected result:

- Response includes `chatLogId`, `reply`, and `suggestions`.
- Suggestions contain only available menu items.
- Active offers appear when eligible.
- Internal margin values do not appear in the response.
- A ChatLog row records the message, tool metadata, and suggestions.

## Validate Function Calling

Use a request with price and ingredient constraints:

```bash
curl -X POST http://localhost:3001/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "local-session-2",
    "message": "Find me vegetarian food without mushrooms below $12"
  }'
```

Expected result:

- Backend validates and executes a `search_menu` tool request.
- Results exclude mushrooms before ranking.
- If no match exists, response offers alternatives and records unavailable
  intent when appropriate.

## Validate Conversion

Record a cart addition using a suggested item:

```bash
curl -X POST http://localhost:3001/orders/cart-additions \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "local-session-1",
    "items": [
      {
        "menuItemId": "replace-with-suggested-menu-item-id",
        "quantity": 1,
        "sourceChatLogId": "replace-with-chat-log-id"
      }
    ]
  }'
```

Expected result:

- Order/cart record is created.
- Matching suggestion is attributed as converted.
- Admin Conversion Rate changes for the selected period.

## Validate Admin Metrics

```bash
curl "http://localhost:3001/admin/stats/lost-revenue?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z"
curl "http://localhost:3001/admin/stats/peak-intent?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z"
curl "http://localhost:3001/admin/stats/conversion-rate?from=2026-05-05T00:00:00Z&to=2026-05-06T00:00:00Z"
```

Expected result:

- Lost Revenue lists unavailable item/category requests.
- Peak Intent groups requests by restaurant-local hour.
- Conversion Rate reflects only suggestions that became cart additions.

## Run Operational Advice Worker

```bash
cd backend
npm run worker:operational-advice
```

Expected result:

- Worker summarizes the previous 24 hours of ChatLogs.
- OperationalAdvice row is created once for the period.
- Admin advice page displays summary and recommended actions.

## Required Verification Before Release

```bash
cd backend
npm run lint
npm run typecheck
npm test

cd ../frontend
npm run lint
npm run typecheck
npm test
npm run test:e2e
```
