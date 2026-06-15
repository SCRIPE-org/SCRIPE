# SCRIPE Next-Phase Remediation Ledger

Date: 2026-06-15
Branch: development
Owner: Codex
Status: In progress

## Baseline

- `git status --short`: clean at start.
- droPrompt: attempted, blocked by `429 DAILY_LIMIT`.
- Active goal: fully remediate Next-Phase audit findings, with P0 payment correctness.
- Primary evidence source: `COMPREHENSIVE-AUDIT-REPORT-2026-06-15.md`.

## Operating Rules

- Payment truth is server/webhook truth, never browser redirect truth.
- Browser never decides amount, currency, eligibility, tenant, or provisioning state.
- Stripe webhook signature must be verified before business processing.
- Stripe Event ID idempotency must be durable, unique-index backed, and before side effects.
- Paid-but-unprovisioned customer must be detectable, retryable, and supportable.
- Existing register plus `signupRef` flow must keep working.
- No Application to Infrastructure dependency.
- No direct DbContext shortcuts or duplicated tenant provisioning logic.
- No secrets or sensitive PII in logs, metadata, or tests.

## Live Checklist

| Audit finding | Root cause | Chosen architecture | Changed files | Tests | Verification result |
|---|---|---|---|---|---|
| Direct checkout paid users do not provision tenant | `PendingSignupSession` metadata exists, webhook ignores it | Add pending-session branch in `ProcessStripeWebhookCommandHandler`; reuse existing provisioning path or existing cross-module abstraction; mark completed only after durable state commit | Pending | Pending | Pending |
| `StripeEventLog` unused | Entity/repo/migrations exist but handler dedups via payment side effects | Register event after HMAC verification and before side effects; statuses: Received, Processing, Completed, Failed, Ignored; unique Stripe Event ID | Pending | Pending | Pending |
| Crash window during webhook processing | Current controller awaits full processing and no durable acceptance queue found yet | Prefer existing durable job/outbox if present; otherwise keep synchronous path bounded/idempotent and record event status/failure | Pending | Pending | Pending |
| Client-provided success/cancel URLs | Controller forwards request URLs to Stripe service | Build URLs from trusted frontend base URL or allowlist; reject unsafe origins | Pending | Pending | Pending |
| Direct checkout metadata generic/incomplete | `pendingSessionId`, `editionId`, `billingCycle` only | Centralize namespaced metadata keys; include flow marker, pending session ID, edition ID, billing cycle, currency, safe contact ref | Pending | Pending | Pending |
| No pending session reaper/reconciler | Repository has `GetExpiredAsync`, no `IAutoRegisteredJob` consumer | Add Entitlements infrastructure job for expiry, stuck processing detection, paid-not-provisioned reconciliation, retry limits | Pending | Pending | Pending |
| Completion UI not direct-checkout aware | `/signup/complete` uses finalize/register semantics | Add safe checkout status endpoint plus polling UI states: Pending, Processing, Completed, Failed, Expired | Pending | Pending | Pending |
| Onboarding option reorder broken | Frontend `POST { orderedIds }`, backend `PUT { orderedOptionIds }` | Align endpoint constant/service contract with backend or adjust backend consistently; add typed schema and contract test | Pending | Pending | Pending |
| Onboarding option mutation UX weak | No error toasts, partial disabled states, no conflict UX | Add mutation error toasts, mutation locks, not-found/concurrency handling, typed validation | Pending | Pending | Pending |
| `signalWeight` unbounded | No traced scoring range yet | Trace scoring consumer; define min/max; enforce backend validator/domain/frontend schema | Pending | Pending | Pending |
| Signup content logos route mismatch | Frontend `/customer-logos`, backend `/logos` | Align endpoint constants/services with backend; add contract tests | Pending | Pending | Pending |
| Signup content mode payload mismatch | Frontend sends `contentMode`, backend expects `mode` | Align request schema and service payload | Pending | Pending | Pending |
| Live-mode guard frontend-only risk | UI warns, backend must enforce real content validity | Add backend validation before Live/Published mode | Pending | Pending | Pending |
| Frontend admin permission gaps | `PAGE_PERMISSIONS` missing onboarding questions and signup content routes | Add mappings; verify backend guards stay authoritative | Pending | Pending | Pending |
| Leads view mode not persisted | React state only | Use project user-preference path if present; local fallback if absent, documented | Pending | Pending | Pending |
| Lead note not optimistic | Mutation invalidates after success only | Add `onMutate` optimistic update and rollback | Pending | Pending | Pending |
| Kanban promised drag/drop | Current board read-only grouping | Implement stage update with optimistic rollback if spec still authoritative; otherwise document non-goal | Pending | Pending | Pending |
| Dev lead seed prod risk | `IncludeDevData` config-only | Add environment guard preventing production seed even if flag set | Pending | Pending | Pending |
| Pricing per-vertical ambiguity | Current implementation per-edition, vertical implied by edition/category | Trace specs/code; preserve correct taxonomy; add tests for currency and server-managed price | Pending | Pending | Pending |
| Rate limit mismatch | Docs say 100/min, app config says 300/min | Establish source of truth, update config/tests/docs consistently | Pending | Pending | Pending |

## Verification Plan

- Baseline before code: record current failures separately.
- Required after payment changes: backend build, targeted payment tests, webhook duplicate/replay tests.
- Required after frontend changes: frontend build, locale parity, route smoke where possible.
- Required before completion: `scripe arch-check`, `scripe validate-locales`, `scripe build backend`, `scripe build frontend`, `scripe test backend`, frontend tests, `scripe check`.
- DB providers: validate or generate migrations through SCRIPE CLI only for SqlServer, PostgreSQL, Oracle.

## Evidence Log

| Time | Command or check | Result |
|---|---|---|
| 2026-06-15 | `git branch --show-current` | `development` |
| 2026-06-15 | `git status --short` | Clean |
| 2026-06-15 | droPrompt brief | Blocked: `429 DAILY_LIMIT` |

