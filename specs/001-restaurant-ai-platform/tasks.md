---

description: "Task list for Restaurant AI Platform implementation"
---

# Tasks: Restaurant AI Platform

**Input**: Design documents from `/specs/001-restaurant-ai-platform/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include tests required by the constitution for backend business rules, authorization, data validation, TypeORM migrations, AI input/output handling, and critical frontend flows.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- **Tests**: `backend/tests/`, `frontend/tests/`
- **Restaurant AI default**: Node.js TypeScript backend, Next.js TypeScript frontend, PostgreSQL TypeORM migrations, and TailwindCSS UI

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the planned backend and frontend workspaces and baseline tooling

- [X] T001 Create backend and frontend workspace structure in `backend/` and `frontend/` per `specs/001-restaurant-ai-platform/plan.md`
- [X] T002 Initialize backend TypeScript project dependencies in `backend/package.json`
- [X] T003 [P] Initialize frontend Next.js TypeScript dependencies in `frontend/package.json`
- [X] T004 [P] Configure backend TypeScript, lint, and test scripts in `backend/tsconfig.json`, `backend/.eslintrc.*`, and `backend/package.json`
- [X] T005 [P] Configure frontend TypeScript, lint, TailwindCSS, and Playwright scripts in `frontend/tsconfig.json`, `frontend/tailwind.config.*`, `frontend/playwright.config.*`, and `frontend/package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Setup backend environment validation and `.env.example` in `backend/src/config/env.ts` and `backend/.env.example`
- [X] T007 Setup PostgreSQL TypeORM data source and migration runner in `backend/src/database/data-source.ts` and `backend/package.json`
- [X] T008 [P] Create TypeORM entities for menu, offers, orders, chat logs, and operational advice in `backend/src/database/entities/menu.entity.ts`, `backend/src/database/entities/offer.entity.ts`, `backend/src/database/entities/order.entity.ts`, `backend/src/database/entities/chat-log.entity.ts`, and `backend/src/database/entities/operational-advice.entity.ts`
- [X] T009 Create initial TypeORM migration for core tables in `backend/src/database/migrations/001-create-restaurant-ai-core.ts`
- [X] T010 [P] Implement shared request validation schemas in `backend/src/validation/schemas.ts`
- [X] T011 [P] Implement safe error handling and structured logging in `backend/src/api/error-handler.ts` and `backend/src/lib/logger.ts`
- [X] T012 [P] Implement backend Gemini wrapper and menu system-instruction builder in `backend/src/ai/gemini-client.ts` and `backend/src/ai/menu-system-instructions.ts`
- [X] T013 [P] Implement server-side `search_menu` tool execution and result validation in `backend/src/ai/search-menu.tool.ts`
- [X] T014 Implement admin authentication and authorization middleware in `backend/src/api/admin-auth.middleware.ts`
- [X] T015 Create seed scripts for menu, offers, chat logs, and orders in `backend/src/database/seeds/menu.seed.ts` and `backend/package.json`

**Checkpoint**: Foundation ready, schema exists, Gemini boundary is server-side, and user stories can now proceed

---

## Phase 3: User Story 1 - Customer Gets Meal Suggestions (Priority: P1) MVP

**Goal**: Deliver a customer chat flow that returns safe, relevant meal suggestions using menu context, ingredient constraints, active offers, and high-priority ranking

**Independent Test**: Send `/chat` requests with budget, dietary, and ingredient constraints and verify the backend returns only valid available suggestions with customer-safe reasoning and logs the interaction

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T016 [P] [US1] Add contract test for `POST /chat` in `backend/tests/contract/chat.contract.spec.ts`
- [X] T017 [P] [US1] Add unit tests for Gemini output parsing and `search_menu` argument validation in `backend/tests/unit/gemini-client.spec.ts` and `backend/tests/unit/search-menu.tool.spec.ts`
- [X] T018 [P] [US1] Add integration test for chat recommendations with offers and dietary exclusions in `backend/tests/integration/chat-recommendations.spec.ts`

### Implementation for User Story 1

- [X] T019 [US1] Implement menu query and ranking logic for price, ingredients, offers, and margin priority in `backend/src/services/menu.service.ts`
- [X] T020 [US1] Implement chat orchestration, prompt assembly, fallback handling, and ChatLog persistence in `backend/src/services/chat.service.ts`
- [X] T021 [US1] Implement `POST /chat` controller and DTO handling in `backend/src/api/chat.controller.ts`
- [X] T022 [US1] Implement chat route bootstrap and middleware wiring in `backend/src/api/index.ts`
- [X] T023 [US1] Create customer chat page and API client integration in `frontend/src/app/chat/page.tsx`, `frontend/src/lib/client-api.ts`, and `frontend/src/lib/admin-api.ts`
- [X] T024 [US1] Create presentation-only chat UI for prompts, suggestions, and unavailable alternatives in `frontend/src/components/ChatPanel.tsx`

**Checkpoint**: User Story 1 is fully functional and independently testable through `/chat` and the customer chat page

---

## Phase 4: User Story 2 - Operations Tracks Demand Gaps and Peak Intent (Priority: P2)

**Goal**: Deliver admin metrics for unavailable demand and hourly food intent patterns based on server-side ChatLog analysis

**Independent Test**: Seed unavailable requests across multiple hours, query admin metrics, and verify Lost Revenue and Peak Intent values match stored ChatLogs for the selected range

### Tests for User Story 2

- [X] T025 [P] [US2] Add contract tests for `GET /admin/stats/lost-revenue` and `GET /admin/stats/peak-intent` in `backend/tests/contract/admin-lost-revenue.contract.spec.ts` and `backend/tests/contract/admin-peak-intent.contract.spec.ts`
- [X] T026 [P] [US2] Add unit tests for Lost Revenue and Peak Intent aggregation in `backend/tests/unit/admin-metrics.service.spec.ts`
- [X] T027 [P] [US2] Add integration test for admin metrics authorization and filtering in `backend/tests/integration/admin-metrics.spec.ts`

### Implementation for User Story 2

- [X] T028 [US2] Implement Lost Revenue and Peak Intent aggregation queries in `backend/src/services/admin-metrics.service.ts`
- [X] T029 [US2] Implement admin stats controller endpoints for lost revenue and peak intent in `backend/src/api/admin-stats.controller.ts`
- [X] T030 [US2] Implement admin dashboard landing page and metric cards in `frontend/src/app/admin/page.tsx` and `frontend/src/components/MetricCard.tsx`
- [X] T031 [P] [US2] Implement Lost Revenue Recharts page in `frontend/src/app/admin/lost-revenue/page.tsx` and `frontend/src/components/charts/LostRevenueChart.tsx`
- [X] T032 [P] [US2] Implement Peak Intent Recharts page in `frontend/src/app/admin/peak-intent/page.tsx` and `frontend/src/components/charts/PeakIntentChart.tsx`

**Checkpoint**: User Story 2 is fully functional and independently testable from admin endpoints and dashboard pages

---

## Phase 5: User Story 3 - Operations Tracks Suggestion Conversion (Priority: P3)

**Goal**: Deliver chat-to-cart conversion tracking and a daily AI-generated Operational Advice worker for operations

**Independent Test**: Record chat suggestions and attributed cart additions, verify Conversion Rate calculations, run the 24-hour worker, and confirm operational advice is persisted and displayed

### Tests for User Story 3

- [X] T033 [P] [US3] Add contract tests for `POST /orders/cart-additions`, `GET /admin/stats/conversion-rate`, and `GET /admin/operational-advice` in `backend/tests/contract/orders-cart-additions.contract.spec.ts`, `backend/tests/contract/admin-conversion-rate.contract.spec.ts`, and `backend/tests/contract/admin-operational-advice.contract.spec.ts`
- [X] T034 [P] [US3] Add unit tests for conversion attribution and advice summarization inputs in `backend/tests/unit/order.service.spec.ts` and `backend/tests/unit/operational-advice.service.spec.ts`
- [X] T035 [P] [US3] Add integration test for chat-to-cart conversion and advice persistence in `backend/tests/integration/conversion-and-advice.spec.ts`

### Implementation for User Story 3

- [X] T036 [US3] Implement cart addition persistence and suggestion attribution in `backend/src/services/order.service.ts`
- [X] T037 [US3] Implement `POST /orders/cart-additions` controller in `backend/src/api/orders.controller.ts`
- [X] T038 [US3] Extend admin metrics service and controller for conversion rate in `backend/src/services/admin-metrics.service.ts` and `backend/src/api/admin-stats.controller.ts`
- [X] T039 [US3] Implement operational advice metric snapshot builder and persistence in `backend/src/services/operational-advice.service.ts`
- [X] T040 [US3] Implement 24-hour Operational Advice worker in `backend/src/ai/operational-advice.worker.ts`
- [X] T041 [P] [US3] Implement Conversion Rate Recharts page in `frontend/src/app/admin/conversion-rate/page.tsx` and `frontend/src/components/charts/ConversionRateChart.tsx`
- [X] T042 [P] [US3] Implement Operational Advice admin page in `frontend/src/app/admin/operational-advice/page.tsx`

**Checkpoint**: All user stories are independently functional, and operations can review conversion and daily advice

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T043 [P] Add Playwright end-to-end coverage for customer chat and admin dashboard flows in `frontend/tests/e2e/chat-and-admin.spec.ts`
- [X] T044 [P] Add backend regression tests for safe error responses and secret redaction in `backend/tests/integration/error-safety.spec.ts`
- [X] T045 Document local setup, seed flow, validation commands, and worker runbook updates in `specs/001-restaurant-ai-platform/quickstart.md` and `README.md`
- [X] T046 Verify no secrets are committed or exposed through frontend environment variables by auditing `backend/.env.example`, `frontend/src/lib/client-api.ts`, `frontend/src/lib/admin-api.ts`, and `frontend/src/app/**/*.tsx`
- [ ] T047 Run quickstart validation commands and fix any gaps in `backend/package.json`, `frontend/package.json`, and `specs/001-restaurant-ai-platform/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies, can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion and blocks all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion and is the MVP slice
- **User Story 2 (Phase 4)**: Depends on Foundational completion and reuses shared ChatLog infrastructure
- **User Story 3 (Phase 5)**: Depends on Foundational completion and integrates with User Story 1 suggestion logging plus shared admin services
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on other stories after foundation is complete
- **User Story 2 (P2)**: Depends only on shared ChatLog and admin auth infrastructure, remains independently testable
- **User Story 3 (P3)**: Depends on User Story 1 suggestion logging for attribution and on shared admin infrastructure for advice display

### Within Each User Story

- Tests MUST be written and fail before implementation
- Entity and migration work must exist before service logic depends on it
- Services must exist before controllers and routes
- Backend contracts must be stable before frontend integration
- Story completion must satisfy the independent test before moving on

### Parallel Opportunities

- T003, T004, and T005 can run in parallel during setup
- T008, T010, T011, T012, and T013 can run in parallel during foundational work after T006 and T007 are in place
- Contract, unit, and integration test authoring inside each story can run in parallel
- Frontend admin chart pages in T031, T032, T041, and T042 can run in parallel once their backend endpoints are stable

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Add contract test for POST /chat in backend/tests/contract/chat.contract.spec.ts"
Task: "Add unit tests for Gemini output parsing and search_menu argument validation in backend/tests/unit/gemini-client.spec.ts and backend/tests/unit/search-menu.tool.spec.ts"
Task: "Add integration test for chat recommendations with offers and dietary exclusions in backend/tests/integration/chat-recommendations.spec.ts"

# Launch implementation tasks that do not share files:
Task: "Implement menu query and ranking logic in backend/src/services/menu.service.ts"
Task: "Create customer chat page and API client integration in frontend/src/app/chat/page.tsx, frontend/src/lib/client-api.ts, and frontend/src/lib/admin-api.ts"
Task: "Create presentation-only chat UI in frontend/src/components/ChatPanel.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate `/chat` plus the customer chat page independently
5. Demo the digital waiter before building analytics

### Incremental Delivery

1. Complete Setup and Foundational work to stabilize schema, Gemini access, and validation
2. Deliver User Story 1 for customer-facing value and operational telemetry generation
3. Deliver User Story 2 for demand-gap and intent analytics
4. Deliver User Story 3 for conversion tracking and daily operational advice
5. Finish with cross-cutting verification and end-to-end coverage

### Parallel Team Strategy

1. One developer handles backend foundation while another initializes the frontend shell
2. After foundation, one developer can own User Story 1 backend while another prepares admin UI scaffolding
3. User Story 2 chart pages and User Story 3 advice pages can proceed in parallel after admin contracts stabilize

---

## Notes

- Total tasks: 47
- User Story task counts: US1 = 9, US2 = 8, US3 = 10
- Suggested MVP scope: Phase 1, Phase 2, and Phase 3 only
- All tasks follow the required checklist format with task ID, optional parallel marker, story label where applicable, and exact file paths
