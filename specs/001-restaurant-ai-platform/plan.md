# Implementation Plan: Restaurant AI Platform

**Branch**: `001-restaurant-ai-platform` | **Date**: 2026-05-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-restaurant-ai-platform/spec.md`

## Summary

Build a restaurant AI platform with a customer chat endpoint, server-side Gemini
meal recommendation orchestration, menu search function calling, admin metrics,
and a daily operational advice worker. The backend owns all business decisions:
it loads menu, ingredient, offer, margin priority, order, and chat data from
PostgreSQL through TypeORM, calls Gemini 1.5 Flash from a server-side wrapper,
executes `search_menu` tool calls itself, records ChatLogs, and exposes typed
admin endpoints consumed by Next.js pages rendered with Recharts.

## Technical Context

**Language/Version**: TypeScript on Node.js 20+ backend and Next.js frontend  
**Primary Dependencies**: Next.js, TailwindCSS, Recharts, TypeORM, pg, @google/generative-ai with Gemini 1.5 Flash  
**Storage**: PostgreSQL through TypeORM entities and migrations  
**Testing**: Jest for backend unit/integration tests, Supertest for API contracts, Playwright for critical frontend flows  
**Target Platform**: Node.js web service plus Next.js web app  
**Project Type**: Restaurant AI web platform  
**Performance Goals**: 90% of customer meal requests receive suggestions within 5 seconds; dashboard period filters return same-day metrics in under 2 seconds for normal restaurant volume  
**Constraints**: All Gemini, pricing, margin priority, offer eligibility, metric calculation, worker summarization, and authorization logic must run server-side; secrets must load from `.env`; Gemini free-tier usage must be rate-limited and have deterministic fallbacks  
**Scale/Scope**: Single restaurant or tenant-scoped v1; core tables for Menu, Orders, Offers, and ChatLogs, plus operational advice output; customer chat, admin dashboard, and 24-hour summarization worker

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Server-authoritative business logic**: PASS. `/chat`, `search_menu`,
  offer eligibility, high-margin prioritization, conversion attribution, Lost
  Revenue, Peak Intent, Conversion Rate, and Operational Advice all execute in
  backend services or scheduled workers. Next.js pages only render returned
  data and capture user input.
- **Secrets are server-only**: PASS. `GEMINI_API_KEY`, database credentials,
  session secrets, and worker secrets are loaded from `.env`; no Gemini key or
  margin data is exposed through `NEXT_PUBLIC_` variables.
- **TypeScript contracts throughout**: PASS. Backend DTOs, TypeORM entities,
  Gemini response parsing, function call arguments, worker outputs, and
  frontend props are typed. Unknown model output is validated before use.
- **PostgreSQL through TypeORM**: PASS. Tables are represented as TypeORM
  entities and generated migrations. Aggregations use TypeORM query builder;
  raw SQL requires a documented plan exception.
- **Secure AI boundaries and observability**: PASS. Prompts use approved menu
  context, model output is constrained to structured recommendations, tool
  calls are executed by backend code, and logs store non-sensitive metadata.
- **TailwindCSS and functional Next.js components**: PASS. Admin pages and chat
  components use functional components, TailwindCSS, and Recharts without
  embedding business logic.

## Project Structure

### Documentation (this feature)

```text
specs/001-restaurant-ai-platform/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- openapi.yaml
|   `-- gemini-tools.md
`-- checklists/
    `-- requirements.md
```

### Source Code (repository root)

```text
backend/
|-- src/
|   |-- api/
|   |   |-- chat.controller.ts
|   |   |-- admin-stats.controller.ts
|   |   `-- orders.controller.ts
|   |-- ai/
|   |   |-- gemini-client.ts
|   |   |-- menu-system-instructions.ts
|   |   |-- search-menu.tool.ts
|   |   `-- operational-advice.worker.ts
|   |-- database/
|   |   |-- data-source.ts
|   |   |-- entities/
|   |   |   |-- menu.entity.ts
|   |   |   |-- order.entity.ts
|   |   |   |-- offer.entity.ts
|   |   |   |-- chat-log.entity.ts
|   |   |   `-- operational-advice.entity.ts
|   |   `-- migrations/
|   |-- services/
|   |   |-- chat.service.ts
|   |   |-- menu.service.ts
|   |   |-- order.service.ts
|   |   |-- admin-metrics.service.ts
|   |   `-- operational-advice.service.ts
|   |-- config/
|   |   `-- env.ts
|   `-- validation/
|       `-- schemas.ts
|-- tests/
|   |-- contract/
|   |-- integration/
|   `-- unit/

frontend/
|-- src/
|   |-- app/
|   |   |-- chat/
|   |   |   `-- page.tsx
|   |   `-- admin/
|   |       |-- page.tsx
|   |       |-- lost-revenue/page.tsx
|   |       |-- peak-intent/page.tsx
|   |       |-- conversion-rate/page.tsx
|   |       `-- operational-advice/page.tsx
|   |-- components/
|   |   |-- ChatPanel.tsx
|   |   |-- MetricCard.tsx
|   |   `-- charts/
|   |       |-- LostRevenueChart.tsx
|   |       |-- PeakIntentChart.tsx
|   |       `-- ConversionRateChart.tsx
|   `-- lib/
|       |-- admin-api.ts
|       `-- client-api.ts
`-- tests/
    |-- e2e/
    `-- components/
```

**Structure Decision**: Use separate `backend/` and `frontend/` directories to
keep server-owned restaurant logic isolated from presentation code. Shared
business rules stay in backend services; the frontend consumes typed responses.

## Phase 0: Research Summary

Research decisions are documented in [research.md](./research.md). Key outcomes:

- Use a backend Gemini wrapper around `@google/generative-ai` and isolate SDK
  calls because Google docs now emphasize `@google/genai`, while the project
  constitution requires `@google/generative-ai`.
- Send approved menu context through system instructions, but keep margin scores
  and raw operational notes out of customer-facing responses.
- Model `search_menu` as a server-executed function declaration with price,
  ingredient, category, availability, and offer filters. The model may request
  the tool; the backend validates arguments and performs the database search.
- Store required operational telemetry in ChatLogs so Lost Revenue, Peak Intent,
  Conversion Rate, and daily advice can be derived without client logic.

## Phase 1: Design and Contracts

Design artifacts:

- [data-model.md](./data-model.md): TypeORM entity fields, relationships,
  validation rules, and metric derivation.
- [contracts/openapi.yaml](./contracts/openapi.yaml): Backend API contract for
  `/chat`, order/cart attribution, admin metrics, and operational advice.
- [contracts/gemini-tools.md](./contracts/gemini-tools.md): Gemini system
  instruction and `search_menu` function calling contract.
- [quickstart.md](./quickstart.md): Local setup, environment variables,
  migrations, seed data, worker run, and validation path.

## Post-Design Constitution Check

- **Server-authoritative business logic**: PASS. Data model and contracts keep
  chat orchestration, search, cart attribution, metrics, and worker summaries in
  backend services.
- **Secrets are server-only**: PASS. Quickstart requires `.env` and uses only
  server-side `GEMINI_API_KEY`.
- **TypeScript contracts throughout**: PASS. OpenAPI, data model, and Gemini
  tool contract define typed request/response and tool payloads.
- **PostgreSQL through TypeORM**: PASS. Data model requires migrations and
  TypeORM repositories/query builder for all persistence.
- **Secure AI boundaries and observability**: PASS. ChatLogs store sanitized
  prompts, structured outputs, tool metadata, and non-sensitive errors.
- **TailwindCSS and functional Next.js components**: PASS. Admin UI plan uses
  functional components and Recharts for display only.

## Complexity Tracking

No constitution violations. No complexity exceptions are required.
