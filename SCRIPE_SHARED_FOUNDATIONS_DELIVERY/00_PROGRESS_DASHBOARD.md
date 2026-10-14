# SCRIPE Shared Foundations — Progress Dashboard

**Updated:** 2026-10-14  
**Current stage:** 15 — Shared lookup paging guards and full frontend suite  
**Overall status:** IN PROGRESS — not enterprise-ready and not complete.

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
| Core lookup paging | ✅ Implemented and unit-tested | 37/37 `EntityLookupRegistryTests` pass; inputs are normalized before provider calls and overflowing offsets are rejected before querying. | Full solution/API contract tests and provider behavior remain. |
| Frontend tests and locale parity | ✅ Verified | Full Vitest suite: 267 files, 2,579 tests passed, 0 failed; duration 940.60 seconds. | Production build and complete frontend compatibility gates remain. |
| PostgreSQL OrgCore search | ⚠️ Partial | Earlier 270/270 suite and PostgreSQL search scenarios passed before the latest regression assertion. | Latest same-name foreign-tenant fuzzy-search assertion has no inspectable result; rerun with reliable output capture. |
| Idempotency and persistence | ⚠️ Partial | CatalogPricing and Finance PostgreSQL acceptance reported in the ledger. | Cross-module atomicity, Venue breadth, other providers, migrations and all replay boundaries. |
| Audit, outbox and inbox | ⚠️ Partial / blocked | Selected commit/rollback evidence exists. | Durable audit retry, consumer deduplication, crash/retry and multi-host behavior. |
| Party/Contacts Search | ⏸️ Owner handoff | Read-only compatibility/security handoff exists; Party source was not edited. | Party-owned scope-before-count/page and FLS restrictions require Party owner implementation and tests. |
| Backend idempotency | ⚠️ Partial | PostgreSQL acceptance exists for CatalogPricing and Finance payment replay/concurrency; Core and module-specific tests cover selected key/fingerprint behavior. | The acceptance ledger's idempotency gates remain PARTIAL/BLOCKED: receipts, transactions, quota/outbox atomicity, retry boundaries, and all module/provider consumers are not proven end to end. |
| Frontend idempotency and Axios | ⚠️ Selected behavior verified | The shared `ApiService` uses Axios. Full Vitest passes. Focused tests exercise explicit `Idempotency-Key` preservation across 503/network retries and 401 refresh while the transport nonce rotates. | Axios adapter tests do not establish every UI intent-key lifecycle or server receipt semantics. Venue/other mutation paths and full live API/backend replay compatibility remain incomplete. |
| Provider matrix | ⚠️ Incomplete | PostgreSQL has selected real scratch coverage; SQL Server coverage is narrow. | Full PostgreSQL acceptance, broader SQL Server runtime coverage, and live Oracle verification. |
| Provenance and isolation | ⚠️ Unverified | Prior captured status evidence exists; no Git mutations were made during current work. | Current isolated-worktree overlap and baseline provenance still need owner-exported Git evidence. |

## Three highest-value next actions

1. Obtain a clean, inspectable run of the changed OrganizationCore PostgreSQL fuzzy-search acceptance against `SCRIPE_SHARED_SF_ORGCORE_TEST`; preserve its exit code and sanitized output.
2. Complete the remaining backend provider and reliability acceptance gates, fixing only defects reproduced by those tests.
3. Run the frontend production build and complete API/Party consumer compatibility checks; keep Party changes with its owner.

## Idempotency and Axios: direct answer

The frontend is already built around the project's shared Axios `ApiService`; there is no evidence that replacing Axios would improve correctness. The service has separate authenticated/public instances, request/response interceptors, token refresh, and distinct business idempotency keys and per-attempt replay nonces. Its retry helpers require an explicit business key before retrying a POST or PUT. Focused mocked-adapter tests and the full 2,579-test suite pass.

That does **not** prove every backend/frontend mutation is complete. A selected CatalogPricing receipt path and Finance payment concurrency path have PostgreSQL evidence, while the broader backend idempotency acceptance gates remain partial or blocked. UI tests cover selected Venue intent retries; complete mutation coverage, server receipt atomicity with quotas/outbox, provider parity, and end-to-end replay after response loss are still open. No blanket claim that all idempotency or API behavior is perfect is supported.

## Current stage evidence

- Stage 15 report: `01_STAGE_REPORTS/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14.md`
- Acceptance ledger: `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`
- Party/Contacts handoff: `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`

