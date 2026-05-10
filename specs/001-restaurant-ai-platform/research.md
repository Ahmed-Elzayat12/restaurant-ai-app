# Research: Restaurant AI Platform

## Decision: Isolate Gemini Access in a Backend Wrapper

Use a backend-only `gemini-client.ts` wrapper around `@google/generative-ai`
with the Gemini 1.5 Flash model. The wrapper owns model creation, system
instructions, function declarations, response parsing, retry policy, and safe
fallback behavior.

**Rationale**: The constitution mandates `@google/generative-ai` and Gemini 1.5
Flash. Google's current Gemini docs show system instructions and function
calling patterns in the newer `@google/genai` SDK, so isolating the wrapper
keeps the rest of the codebase independent if the SDK syntax needs adjustment
or migration later.

**Alternatives considered**:

- Direct Gemini calls from controllers: rejected because it scatters prompt,
  safety, and parsing logic.
- Gemini calls from Next.js client components: rejected by the constitution and
  because it would expose secrets and business rules.
- Migrating to `@google/genai` immediately: rejected because the user and
  constitution explicitly require `@google/generative-ai`.

## Decision: Use System Instructions for Menu Context

Construct server-side system instructions containing a compact, approved menu
snapshot: item names, category, ingredients, availability, price bands, active
offer labels, and internal priority hints expressed as rules rather than raw
margin values.

**Rationale**: Google documents system instructions as the way to guide Gemini
behavior. Keeping menu context in server-built instructions lets the model make
restaurant-specific recommendations while the backend controls exactly which
data is shared.

**Alternatives considered**:

- Put all menu data in the user message: rejected because it mixes customer
  text with trusted restaurant context.
- Let the model query the database directly: rejected because the backend must
  remain the trusted execution boundary.
- Expose raw margin values in prompts: rejected because logs and model output
  could leak sensitive operational information.

## Decision: Implement `search_menu` as Server-Executed Function Calling

Declare one Gemini tool named `search_menu`. It accepts optional filters for
maximum price, minimum price, ingredients to include, ingredients to exclude,
category, dietary tags, offer-only results, and availability. The model can ask
for the function; backend code validates the arguments, executes a TypeORM menu
query, and sends the sanitized results back to the model or formats a fallback.

**Rationale**: Google describes function calling as a structured way for the
model to request application functions while application code remains
responsible for executing them. That matches the constitution: the AI proposes
a search, but the backend enforces data access, filters, offer eligibility, and
margin-priority sorting.

**Alternatives considered**:

- Keyword search only before calling Gemini: rejected because the model needs
  flexible interpretation of price and ingredient constraints.
- Multiple tools for price, ingredient, and offer searches: rejected for v1
  because a single typed search tool is simpler to validate and test.
- Force a tool call for every message: rejected because greetings and simple
  follow-up questions may not need a database search.

## Decision: Use ChatLogs as the Operational Telemetry Source

Persist every chat request, detected intent, tool call metadata, suggestions,
unavailable requests, and conversion attribution in `chat_logs`. Derive Lost
Revenue, Peak Intent, Conversion Rate, and daily Operational Advice from
ChatLogs plus Orders, Menu, and Offers.

**Rationale**: ChatLogs are the common event stream connecting customer demand,
AI suggestions, unavailable requests, and cart additions. Keeping telemetry
server-side avoids client-calculated metrics and gives operations auditable
inputs.

**Alternatives considered**:

- Separate analytics event bus: rejected for v1 because it adds infrastructure
  before the product proves the metric shape.
- Client-side analytics-only tracking: rejected because conversion and demand
  metrics must be authoritative and tamper-resistant.
- Storing only raw transcripts: rejected because metrics need structured intent,
  suggestion, and attribution fields.

## Decision: Add OperationalAdvice as a Derived Output Table

Use the required Menu, Orders, Offers, and ChatLogs tables as the core model,
and add `operational_advice` to persist the 24-hour AI worker output.

**Rationale**: The worker produces durable advice that operations users need to
read after the job runs. Persisting the advice separately avoids overloading
ChatLogs with generated summaries and gives each advice item status, period,
source metrics, and review metadata.

**Alternatives considered**:

- Store advice as a special ChatLog row: rejected because worker summaries are
  not customer chat events.
- Generate advice on every dashboard request: rejected because it wastes
  Gemini free-tier usage and slows the admin portal.
- Store advice only in logs: rejected because operations needs a queryable
  dashboard surface.

## Decision: Use Recharts Only for Admin Presentation

Render Lost Revenue, Peak Intent, Conversion Rate, and advice trend displays in
Next.js functional components with Recharts. Backend endpoints return already
calculated metric values.

**Rationale**: Recharts is suitable for charting but must not own metric
calculations. This keeps the frontend presentation-focused while allowing
operations users to scan the data quickly.

**Alternatives considered**:

- Calculate metrics in chart components: rejected by the constitution.
- Server-render static charts only: rejected because operations needs date and
  category filtering.
- Build custom SVG charts: rejected because Recharts satisfies the requested
  dashboard need with less custom code.

## Decision: Test Backend Behavior First Around AI Boundaries

Use unit tests for `search_menu`, prompt building, output validation, and metric
calculation; contract tests for API responses; integration tests for chat to
cart conversion; Playwright tests for key admin dashboard flows.

**Rationale**: The riskiest behavior is server-side: safety, attribution,
metrics, and model fallback. Focused tests keep the implementation aligned with
the constitution.

**Alternatives considered**:

- Only manual Gemini testing: rejected because model behavior and fallback
  paths need repeatable coverage.
- End-to-end tests only: rejected because failures would be slower to diagnose.
