# SCRIPE Shared Foundations — Progress Dashboard

**Updated:** 2026-10-14
**Current stage:** 32 — Idempotency and Axios owner acceptance
**Overall status:** IN PROGRESS — not enterprise-ready and not complete.
## Direct answer: idempotency keys and Axios

**No — the evidence does not support saying every idempotency path is complete or “perfect.”** Backend identity and selected module-owned durable replay paths exist, but complete durable atomicity and coverage across all business mutations are still unverified. On the frontend, selected callers own and reuse intent keys; the shared Axios service preserves an explicit key across tested retries and refreshes a separate per-attempt `X-Request-Nonce`. Axios is the established project transport; no comparative study establishes a universal “best” client. Overall status remains **PARTIAL**, with strict DoD at **2/37 (5%)**. See the owner acceptance table below and the living ledger for scope and evidence.

## Current DoD

The living acceptance ledger has 37 explicit gates. A gate counts toward DoD only when its status is `PASS`; partial implementation or historical evidence does not count as complete.

| Measure | Current result |
|---|---:|
| Verified DoD gates | **2 / 37 — 5%** |
| Partial | 23 / 37 |
| Blocked | 10 / 37 |
| Not implemented | 1 / 37 |
| Deferred | 1 / 37 |

This percentage is a strict acceptance-gate ratio. It is not an estimate of code volume or engineering effort.

## Progress by area

| Area | Status | Latest evidence | Remaining DoD |
|---|---|---|---|
| Core lookup paging/security gates | ✅ Implemented and focused-tested | 39/39 `EntityLookupRegistryTests` pass; paging is bounded before provider calls, providers must opt in to query-level scope before count/page and field-safe by-id projection, and contradictory out-of-scope pages fail without revealing their count. Identity 48/48, HRMS 16/16 and OrganizationCore 49/49 adopter suites pass. | Full solution/API contract tests, live provider attack tests, and the remaining FLS matrix are open. |
| Frontend tests and locale parity | ✅ Selected checks verified | Full Vitest suite: 267 files, 2,579 tests passed, 0 failed; duration 940.60 seconds. Stages 20–21 and 23 pass focused retry suites, typecheck, and changed-file ESLint; Stage 23 updates the docs portal with the quote retry contract; Stage 24 ClickToBookModal retry test passes 1/1 with changed-file ESLint and whole-frontend typecheck. | Production build remains unverified: `pnpm build` wrapper fails to open its DB; direct Turbopack failed to spawn its CSS worker; direct Webpack run produced no captured terminal result. |
| PostgreSQL OrgCore search | ⚠️ Partial / blocked | Earlier 270/270 suite and PostgreSQL search scenarios passed before the latest regression assertion. The 2026-10-14 filtered invocation exited 1 and emitted no test output; current read-only probe also found the PostgreSQL 18 service stopped and no loopback listener. | Start the existing service from an elevated owner terminal, then execute the latest same-name foreign-tenant fuzzy-search assertion on the approved scratch database. |
| Idempotency and persistence | ⚠️ Partial | Stage 28 fixes a reproducible Core in-memory collision between distinct operation/key segments. Focused tests cover delimiter separation, tenant separation, and concurrent convergence (3/3); Core suite passes 303/303. Selected CatalogPricing, Finance, Venue lifecycle, Venue T01, and Stage 23 caller paths also have evidence. | PostgreSQL race/replay, cross-module atomicity, quotas/outbox, other providers, retention, and complete caller key lifecycle remain open. |
| Finance payment/allocation recovery | ⚠️ Partial | Stages 29–31 clear failed tracked writes; payment, receipt, and refund recovery checks same-key winner semantics and preserves unrelated persistence failures. Focused suite passes 8/8; full Finance suite passes 31 tests with 3 PostgreSQL facts skipped. | PostgreSQL two-context races, live rollback/cancellation behavior, and provider persistence behavior remain unverified. |
| Audit, outbox and inbox | ⚠️ Partial / blocked | Stage 27 adds a real Finance receiver duplicate-delivery PostgreSQL test using existing tenant/reservation idempotency; test source compiles, but its assertions were skipped without the PG connection. | REL-01 remains blocked: live receiver redelivery, OutboxProcessor crash-after-publish, worker concurrency and InboxMessage semantics are unverified. |
| Party/Contacts Search | ⏸️ Fail-closed owner handoff | Party providers do not opt into the new Core scope or field-safe-resolution contracts, so generic Party lookup search and label resolution fail before provider invocation; Party source remains untouched. | Party owner must implement scope-before-count/page and FLS restrictions, add PostgreSQL negative tests, then opt in. |
| Backend idempotency | ⚠️ Partial | Core defines tenant + operation + caller-key identity; Stage 28 closes a verified delimiter-collision bug and tests tenant isolation/concurrent same-key convergence (Core tests 303/303). Selected CatalogPricing/Finance PostgreSQL paths and Venue lifecycle evidence exist. Stage 19 adds Venue T01 durable receipt/replay code and unit tests; Stage 25 fixes Finance allocation same-key winner recovery (13/13 handler tests pass). Stage 31 hardens payment/receipt unique-error classification and refund concurrency winner recovery; Finance passes 31 tests with 3 PG facts skipped. | No universal persistent Core guarantee. Receipt/mutation/quota/outbox atomicity, every operation's stable key lifecycle, response-loss replay, provider parity, retention, and all owning-module consumers remain unproven end to end. Finance PostgreSQL facts remain unrun because service access is unavailable. |
| Backend Release build | ⏸️ Unverified | Normal solution output copies were locked by existing API PID 30956. A temporary per-project output attempt was canceled during Core.Domain compilation (`MSB5021`, 0 errors reported); cause is unknown. Neither attempt is a passing build. | Resolve the output lock/cancellation and capture one clean Release solution result. |
| Frontend idempotency and Axios | ⚠️ Selected behavior verified | Shared Axios `ApiService` adapter tests verify stable explicit key + rotating transport nonce across 503/network retries and 401 refresh. Stages 18–21 cover Venue hold/draft/confirm/payment/allocation/receipt/refund/customer creation. Stage 23 covers quote calculation/override and price configuration; 40 focused tests pass across four suites, plus typecheck/ESLint and a docs portal quote example. Stage 24 adds a direct ClickToBookModal quote retry test (1/1) and changed-file ESLint (exit 0). | Axios is the established transport and selected behavior is tested; production module code currently does not call `postWithRetry`/`putWithRetry`, so their adapter tests are helper-contract evidence only. Selected Venue flows send stable keys through ordinary `post` calls. No objective “best library” comparison or universal consumer proof exists. Browser reload recovery, live server replay, and untested mutation callers remain incomplete. |
| Provider matrix | ⚠️ Incomplete | PostgreSQL has selected real scratch coverage; SQL Server coverage is narrow. | Full PostgreSQL acceptance, broader SQL Server runtime coverage, and live Oracle verification. |
| Provenance and isolation | ⚠️ Unverified | Prior captured status evidence exists; no Git mutations were made during current work. | Current isolated-worktree overlap and baseline provenance still need owner-exported Git evidence. |

## Three highest-value next actions

1. Restore authorized service-control access for `postgresql-x64-18` (the elevated start attempt from this execution context was denied), then run Finance PostgreSQL allocation, duplicate-receivable, and payment acceptance tests on `SCRIPE_SHARED_SF_API_20261014_TEST`.
2. Obtain inspectable Venue T01 PostgreSQL acceptance on `SCRIPE_SHARED_SF_VENUE_TEST` for same-key concurrency, replay, payload conflict, and atomic persistence.
3. Re-run the latest OrganizationCore PostgreSQL fuzzy-search acceptance through a working test-output path against its approved scratch database; then address frontend production build and remaining provider compatibility gates.

## Idempotency and Axios: owner follow-up, 2026-10-14

The frontend uses the project's shared Axios `ApiService`, with authenticated and public instances, shared interceptors, cancellation signals, token refresh, and typed error mapping. Axios is already the established transport; current evidence does not establish that any library is objectively “best,” and a transport choice by itself does not provide idempotency. The service keeps an explicit `Idempotency-Key` stable across tested retries and refreshes its separate replay-protection nonce for each transport attempt. Its `postWithRetry` and `putWithRetry` helpers refuse automatic retries when the caller supplies no non-empty business key. Focused Axios-adapter tests cover actual 503 retry, network-failure retry, 401 refresh, stable-key preservation, and nonce rotation; the frontend suite passed 2,579/2,579 on 2026-10-14.

Backend identity is tenant- and operation-scoped in `Core.Application.Idempotency.IdempotencyKey`; however, the shared in-memory store is process-local and explicitly does not survive restarts or coordinate multiple hosts. Durable guarantees remain module-owned. CatalogPricing and Finance have selected PostgreSQL receipt/replay/concurrency evidence, with narrower Venue lifecycle evidence; this does not prove all SCRIPE mutations use stable keys or atomically persist receipts with business mutations, quotas, audit, and outbox effects. Existing tests establish selected paths only. Overall backend/frontend idempotency is **PARTIAL**, not complete or enterprise-ready. End-to-end response-loss replay, UI intent-key creation/reuse/retirement across every relevant mutation, all-module coverage, and the SQL Server/Oracle matrix remain open.

Stage 19 closes the previously documented T01 draft gap for the first-party Venue booking workspace and operations-calendar modal. The request key is optional at the backend boundary for compatibility, while the updated first-party callers send a stable intent key. Venue stores the fingerprint and encrypted reservation ID in the existing idempotency receipt record in the same unit-of-work save as the Reservation and history row. Focused unit tests and API build pass; the live PostgreSQL concurrency test did not yield an inspectable result. See Stage 19 for exact commands and limits.

The OrgCore fuzzy PostgreSQL test attempt is captured at `05_EVIDENCE/stage17-orgcore-fuzzy-postgres.log`: exit code 1, with no emitted test output or assertion counts. The latest Stage 19 T01 attempt is captured at `05_EVIDENCE/stage19-venue-t01-postgres-testhost.log`: VSTest found the assembly but could not connect to its testhost after 90 seconds; no assertions ran. Neither is a pass and neither changes DoD (**2/37, 5%**). See the corresponding stage reports for the bounded results.

## Stage 32 owner acceptance

The owner asked for a direct confirmation that backend idempotency, frontend business keys, Axios behavior, and the broader foundations are complete. Current evidence says **PARTIAL**, not complete: selected backend module paths and frontend key-preservation behaviors are tested, but universal caller adoption, durable atomic replay across all effects, live PostgreSQL verification for recent changes, provider parity, and several other gates remain open. Axios is the established transport with selected adapter tests; there is no comparative evidence for an objective “best” claim. No gate was promoted; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_32_IDEMPOTENCY_AND_AXIOS_OWNER_ACCEPTANCE_2026-10-14/STAGE_32_IDEMPOTENCY_AND_AXIOS_OWNER_ACCEPTANCE_2026-10-14.md`.

## Current stage evidence

- Stage 15 report: `01_STAGE_REPORTS/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14.md`
- Stage 16 report: `01_STAGE_REPORTS/STAGE_16_LOOKUP_SCOPE_FAIL_CLOSED_2026-10-14/STAGE_16_LOOKUP_SCOPE_FAIL_CLOSED_2026-10-14.md`
- Stage 17 report: `01_STAGE_REPORTS/STAGE_17_IDEMPOTENCY_AXIOS_AND_POSTGRES_RESULT_2026-10-14/STAGE_17_IDEMPOTENCY_AXIOS_AND_POSTGRES_RESULT_2026-10-14.md`
- Stage 18 report: `01_STAGE_REPORTS/STAGE_18_VENUE_HOLD_INTENT_RETRY_2026-10-14/STAGE_18_VENUE_HOLD_INTENT_RETRY_2026-10-14.md`
- Stage 19 report: `01_STAGE_REPORTS/STAGE_19_VENUE_DRAFT_IDEMPOTENCY_2026-10-14/STAGE_19_VENUE_DRAFT_IDEMPOTENCY_2026-10-14.md`
- Stage 20 report: `01_STAGE_REPORTS/STAGE_20_FINANCE_PAYMENT_INTENT_KEYS_2026-10-14/STAGE_20_FINANCE_PAYMENT_INTENT_KEYS_2026-10-14.md`
- Stage 21 report: `01_STAGE_REPORTS/STAGE_21_VENUE_CUSTOMER_CREATE_INTENT_KEY_2026-10-14/STAGE_21_VENUE_CUSTOMER_CREATE_INTENT_KEY_2026-10-14.md`
- Stage 22 report: `01_STAGE_REPORTS/STAGE_22_FRONTEND_PRODUCTION_BUILD_GATE_2026-10-14/STAGE_22_FRONTEND_PRODUCTION_BUILD_GATE_2026-10-14.md`
- Stage 23 report: `01_STAGE_REPORTS/STAGE_23_VENUE_COMMERCIAL_INTENT_REPLAY_2026-10-14/STAGE_23_VENUE_COMMERCIAL_INTENT_REPLAY_2026-10-14.md`
- Stage 24 report: `01_STAGE_REPORTS/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14.md`
- Stage 25 report: `01_STAGE_REPORTS/STAGE_25_FINANCE_ALLOCATION_CONCURRENCY_REPLAY_2026-10-14/STAGE_25_FINANCE_ALLOCATION_CONCURRENCY_REPLAY_2026-10-14.md`
- Stage 26 report: `01_STAGE_REPORTS/STAGE_26_FINANCE_ALLOCATION_POSTGRES_ACCEPTANCE_2026-10-14/STAGE_26_FINANCE_ALLOCATION_POSTGRES_ACCEPTANCE_2026-10-14.md`
- Stage 27 report: `01_STAGE_REPORTS/STAGE_27_FINANCE_OUTBOX_RECEIVER_REDELIVERY_2026-10-14/STAGE_27_FINANCE_OUTBOX_RECEIVER_REDELIVERY_2026-10-14.md`
- Stage 28 report: `01_STAGE_REPORTS/STAGE_28_CORE_IDEMPOTENCY_KEY_COLLISION_2026-10-14/STAGE_28_CORE_IDEMPOTENCY_KEY_COLLISION_2026-10-14.md`
- Stage 29 report: `01_STAGE_REPORTS/STAGE_29_FINANCE_ALLOCATION_TRACKER_RECOVERY_2026-10-14/STAGE_29_FINANCE_ALLOCATION_TRACKER_RECOVERY_2026-10-14.md`
- Stage 30 report: `01_STAGE_REPORTS/STAGE_30_FINANCE_PAYMENT_ERROR_RECOVERY_2026-10-14/STAGE_30_FINANCE_PAYMENT_ERROR_RECOVERY_2026-10-14.md`
- Stage 31 report: `01_STAGE_REPORTS/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14.md`
- Acceptance ledger: `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`
- Party/Contacts handoff: `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`


## Owner acceptance request: backend keys, frontend keys, and Axios

| Acceptance question | Current evidence-based answer | DoD |
|---|---|---:|
| Does the backend define a business idempotency key identity? | Yes: tenant + operation + caller key. Selected CatalogPricing and Finance PostgreSQL receipt/replay cases pass. The shared Core store is in-memory only; persistence guarantees remain with each owning module. | PARTIAL |
| Does the frontend preserve keys for selected retries? | Yes: shared Axios adapter tests preserve explicit `Idempotency-Key` across tested network/503 retries and 401 refresh while rotating the transport nonce. Selected Venue callers now reuse intent keys; Stage 24 directly tests ClickToBookModal key/expiry reuse after quote failure. | PARTIAL |
| Is Axios the “best”? | Axios is the established shared transport and passes selected interceptor/retry checks. No comparative performance or capability study was performed, and the choice of transport cannot guarantee server-side replay. | ACCEPTED PROJECT TRANSPORT; no comparative claim |
| Are all idempotency and architecture requirements “super complete”? | No. All consumers, durable atomic receipts, quotas/audit/outbox coupling, reload recovery, PG races for remaining paths, SQL Server/Oracle parity, and the production build are not accepted. | Overall DoD remains **2/37 — 5%** |

Stage 24 report: `01_STAGE_REPORTS/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14.md`. Detailed command output: `05_EVIDENCE/stage24-idempotency-axios-acceptance.log`.

**Key ownership boundary:** `ApiService` does not create a business `Idempotency-Key`; the mutation owner must generate and reuse one key for the same user intent, and pass it in request headers. The service-generated `X-Request-Nonce` is per-attempt replay protection and is deliberately different. Transport tests prove preservation for selected calls, not correct key creation, lifecycle, or use by every caller. Relevant code: `SCRIPE-Frontend/src/core/services/api.service.ts` (`hasExplicitIdempotencyKey`, `postWithRetry`, `putWithRetry`, and the mutation request interceptor); adapter tests: `SCRIPE-Frontend/src/core/services/__tests__/api-service-business-intent.test.ts`.

**Completion answer:** No, the evidence does not show that every requested capability is complete or flawless. Selected backend and frontend paths are implemented and tested; durable cross-host backend receipts, complete caller key lifecycles, response-loss replay, provider parity, and other acceptance gates remain open. Keep the DoD at **2/37 — 5%**.







