# Handoff Prompt — paste this into the fresh chat

I'm continuing work that was fully designed and reviewed in a previous session. Do NOT redesign or re-discuss decisions — everything is already decided, reviewed, and approved. Your job is implementation only.

Read these two documents first, in this order:

1. `docs/signup-flow-redesign.md` (v1.4) — the DECISION RECORD. A complete redesign of SCRIPE's self-service signup flow that went through a 4-agent adversarial review (Skeptic → Constraint Guardian → User Advocate → Arbiter) and was APPROVED. It contains the understanding summary, 32 locked decisions in the decision log, and §5 review amendments that OVERRIDE its §2–§4 wherever they conflict. Treat every decision in it as locked — do not re-litigate (e.g., Stripe Hosted Checkout with pending-tenant saga + webhook activation; promo codes synced from EditionPromotion to Stripe and entered only on Stripe's page; 12-edition catalog = Free/Standard/Enterprise/Ultimate × General/ERP/Healthcare; lean PlatformLead pipeline; monolith-only v1).

2. `docs/signup-flow-implementation-spec.md` — the BUILD ORDER. The exhaustive implementation blueprint: current-state file map for both repos, exact schema changes (SignupSession, PromotionRedemption, OperationalAlert, Stripe ID columns) with the per-provider index strategy (SqlServer/Oracle/PostgreSql), seeder data tables (12 editions with en/ar names, flags, prices), API endpoint contracts with JSON shapes, the webhook event matrix with failure classification, background-job specs, email content contracts, frontend design tokens, per-step UI specs, the finalize-page state machine, and the full en/ar locale copy. Values marked [PROPOSED] are confirmed defaults — build them as written. If the spec ever conflicts with the redesign doc, the redesign doc wins; surface the conflict instead of choosing silently.

Context you need:
- Monorepo at D:\01_PROJECTS\SCRIPE — backend is .NET 10 modular monolith (Identity + Entitlements modules involved; CLAUDE.md describes architecture and the `scripe` CLI), frontend is Next.js 16 MVVM under SCRIPE-Frontend.
- The database was already dropped; we reseed as part of this work (seeder must still be upsert-by-key per the spec).
- Work phase by phase, in the spec's order (Phase 1: seeders + catalog → 2: Stripe sync → 3: backend orchestration → 4: frontend wizard → 5: leads → 6: tests). Finish and build/test each phase before starting the next. Use `scripe db add-migration <Name> -m <Module>` for migrations (generates all 3 providers).
- Follow existing codebase patterns exactly: Result pattern (no business exceptions), CQRS via AstraFlow, repository interfaces in Domain, views never import the data layer, ViewModels own logic, all business logic backend-side (frontend branches only on the server-provided `checkoutMode`).
- Security non-negotiables from the review: webhook is the only activation truth; signupRef is DB-backed, single-use (atomic conditional UPDATE), never sent to Stripe; emails always via the existing outbox, never inline in webhooks; secrets (SignupSecurity:HmacKey, live Stripe keys) from environment — never committed to appsettings.json.

Start with Phase 1. Before writing code, read the actual files listed in the spec's §0 current-state map to ground yourself, then implement.
