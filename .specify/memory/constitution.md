<!--
Sync Impact Report
Version change: template -> 1.0.0
Modified principles:
- Placeholder Principle 1 -> I. Server-Authoritative Business Logic
- Placeholder Principle 2 -> II. Secrets Stay Out of Source and Client Bundles
- Placeholder Principle 3 -> III. TypeScript Contracts Throughout
- Placeholder Principle 4 -> IV. PostgreSQL Access Through TypeORM
- Placeholder Principle 5 -> V. Secure AI Boundaries and Observability
Added sections:
- Technology Standards
- Security and Data Rules
- Delivery Workflow and Quality Gates
Removed sections:
- Placeholder Section 2
- Placeholder Section 3
Templates requiring updates:
- .specify/templates/plan-template.md: updated
- .specify/templates/spec-template.md: updated
- .specify/templates/tasks-template.md: updated
- .specify/templates/commands/*.md: not present
Follow-up TODOs: None
-->
# Restaurant AI Platform Constitution

## Core Principles

### I. Server-Authoritative Business Logic

All restaurant operations, AI orchestration, authorization, data validation,
pricing, recommendations, order flows, and tenant boundaries MUST live in the
Node.js backend or trusted Next.js server runtime. Client components MAY manage
presentation state, user input, and optimistic UI only when the backend remains
the source of truth. The frontend MUST NOT contain business rules that could
alter persisted data, leak tenant context, call Gemini directly, or decide
privileged outcomes.

Rationale: Restaurant data, AI prompts, and operational decisions are sensitive.
Keeping decision logic server-side prevents tampering, simplifies auditability,
and protects credentials.

### II. Secrets Stay Out of Source and Client Bundles

All API keys, database credentials, JWT secrets, Gemini configuration, and
environment-specific values MUST be loaded from `.env` or the deployment secret
store. No secret MAY be committed, hard-coded, logged, or exposed through
`NEXT_PUBLIC_` variables unless it is intentionally public. Gemini access MUST
use `@google/generative-ai` from server-side code with the Gemini 1.5 Flash
model unless this constitution is amended.

Rationale: The free-tier Gemini key, database credentials, and production
secrets must remain rotatable and unavailable to browsers.

### III. TypeScript Contracts Throughout

All application code MUST be TypeScript. Backend APIs, DTOs, database entities,
service inputs, and frontend props MUST be typed. Use functional React
components in Next.js. Avoid `any` except at explicit trust-boundary parsing
points with immediate validation. Shared contract changes MUST be reflected in
API schemas or typed modules before implementation tasks are complete.

Rationale: Type contracts reduce runtime failures across the backend, frontend,
and AI response handling.

### IV. PostgreSQL Access Through TypeORM

Persistent data MUST be modeled through TypeORM entities, repositories, and
migrations against PostgreSQL. Application code MUST NOT bypass TypeORM with ad
hoc SQL unless a documented performance or PostgreSQL feature need exists in the
plan. Every schema change MUST include a migration and a rollback or reversal
strategy.

Rationale: Consistent database access keeps restaurant, menu, order, customer,
and AI audit data traceable and deployable.

### V. Secure AI Boundaries and Observability

AI features MUST treat prompts, model output, and tool responses as untrusted
data. Backend code MUST validate and sanitize user input before prompt
construction, constrain model output before persistence or display, and record
enough non-sensitive metadata to debug requests. Logs MUST NOT contain API keys,
raw secrets, full payment data, or unnecessary personal data.

Rationale: Generative output can be malformed or unsafe, and restaurant
platforms need traceable behavior without leaking sensitive information.

## Technology Standards

- Backend MUST use Node.js with TypeScript.
- Frontend MUST use Next.js with TypeScript, functional components, and
  TailwindCSS for styling.
- Database MUST be PostgreSQL accessed through TypeORM.
- AI integration MUST use `@google/generative-ai` with Gemini 1.5 Flash from
  server-side code.
- Frontend code MUST call backend routes or server actions rather than direct
  database or Gemini APIs.
- Styling MUST use TailwindCSS utilities or project-approved Tailwind
  abstractions; new styling systems require plan justification.

## Security and Data Rules

- `.env` files MUST be gitignored; `.env.example` MAY document required keys
  without values.
- Server-side validation MUST be present for every mutation and AI request path.
- Authorization checks MUST happen server-side before database reads or writes
  that depend on user, role, restaurant, or tenant context.
- Generated AI content MUST be reviewed, constrained, or flagged according to
  feature risk before it affects menus, orders, pricing, customer messages, or
  analytics.
- Database migrations and seed data MUST avoid real customer, employee,
  payment, or secret values.
- Error responses MUST be actionable for users without exposing stack traces,
  prompts, credentials, or internal SQL details.

## Delivery Workflow and Quality Gates

- Every feature spec MUST identify server-side business rules, affected data
  entities, AI involvement, and security implications.
- Every implementation plan MUST pass the constitution check before research and
  again after design.
- Tasks MUST include environment configuration, TypeORM migration work, backend
  validation, and tests for critical server-side behavior when applicable.
- AI features MUST include tests or documented manual validation for prompt
  inputs, output constraints, and failure paths.
- Frontend work MUST remain presentation-focused and must document any use of
  Next.js server components, route handlers, or server actions that enforce
  business logic.
- Before release, the team MUST run the project lint, type check, and relevant
  tests defined by the implementation plan.

## Governance

This constitution is the highest-priority project guidance for specifications,
plans, tasks, and implementation reviews. If a feature conflicts with this
constitution, the feature MUST be changed or the constitution MUST be amended
first.

Amendments require a documented rationale, a version bump, updated templates
when needed, and review of active specs or plans for impact. Versioning follows
semantic versioning: MAJOR for incompatible principle or governance changes,
MINOR for new or materially expanded principles or sections, and PATCH for
clarifications that do not change obligations.

Compliance MUST be checked during `/speckit.plan`, `/speckit.tasks`, code
review, and release readiness. Any intentional exception MUST be listed in the
plan's Complexity Tracking section with a reason, risk, and simpler alternative
considered.

**Version**: 1.0.0 | **Ratified**: 2026-05-05 | **Last Amended**: 2026-05-05
