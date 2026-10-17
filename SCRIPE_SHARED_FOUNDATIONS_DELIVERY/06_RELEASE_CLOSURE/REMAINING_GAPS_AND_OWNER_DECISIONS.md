# Remaining Gaps and Owner Decisions

**Current strict DoD:** **2/37**, unchanged. The original matrix is the authority for the strict score. The dashboard reports 2 PASS, 26 PARTIAL, 7 BLOCKED, 1 NOT_IMPLEMENTED and 1 DEFERRED, which sum to 37; the visible living ledger rows should be reconciled before publishing a per-status breakdown. No gate has been promoted here.

## Release disposition by gate family

| Classification | Items |
|---|---|
| REQUIRED FOR POSTGRESQL-FIRST RELEASE | Remaining Finance durability/idempotency operation matrix; Venue capacity/booking integrity and transient retry; Search HTTP/database authorization, FLS, tenant, count/rank and bounded performance; audit/outbox/inbox transaction and redelivery requirements across module owners; final source provenance and architecture review. Stage 222 closes Finance PostgreSQL queue schema on one scratch; Stage 223 closes full frontend Vitest and Webpack build. |
| REQUIRED FOR CROSS-PROVIDER CERTIFICATION | SQL Server Finance migration corrected through CLI-generated migration and verified from a clean disposable target; remaining SQL Server facts; Oracle runtime provider acceptance and migration behavior. |
| REQUIRED FOR PARTY OWNER ADOPTION | Party-owned decision, query scope/FLS implementation, persistence/index/migration/backfill, and provider tests. No Foundation task may claim Party contact search is adopted. |
| BLOCKED BY VERIFIED EXTERNAL DEPENDENCY | Current Git metadata traversal permission prevents independent branch/baseline/full-diff proof. Oracle runtime infrastructure is not evidenced in current closure. Default Turbopack has an environment-specific process-spawn failure; Webpack build passed. |
| EXPLICITLY DEFERRED | Docker and Redis, per owner instruction. These do not justify unrelated scope expansion. |

The table groups gate families; the authoritative per-ID disposition remains the original 37-row matrix and its living ledger. The five supplementary `SEARCH-*` rows are not additional original strict gates.

## Prioritized risks

| Priority | Finding and evidence | Required action |
|---|---|---|
| P1 | Current Finance SQL Server schema-alignment migration `20261017125651_AlignFinanceSqlServerModuleOwnership` is generated and present, but runtime acceptance remains unverified. The migration does not create Finance queue tables. A bounded CLI attempt generated two empty migrations; neither contains operations, neither is applied, and the provider ownership flag remains false. | Do not use the altered Stage 220 database. First make the supported SCRIPE migration remove/design-time build path diagnosable; regenerate the snapshot transition using the proven `Ignore<T>()` pattern; produce and inspect the actual queue-table migration; then run the existing acceptance fixture on the approved Stage 227 LocalDB target only after verifying it is a disposable baseline and handles preexisting queue tables safely. Preserve queue data. |
| RESOLVED FOR FINANCE / POSTGRESQL | Finance PostgreSQL acceptance exposed missing `finance.inbox_messages` and `finance.outbox_messages`. Owner selected module-owned migrations, superseding ADR-009 with ADR-011. Stage 222 generated a snapshot transition and table migration through `scripe db add-migration`; the Finance PostgreSQL class passed 16/16 while applying them on the approved scratch. | Preserve the generated migrations. Before applying elsewhere, reconcile any manually provisioned tables against migration history; the generated Down drops queue data. SQL Server/Oracle and other module migration paths remain open. |
| P1 | Whole-worktree branch, baseline SHA and diff provenance remain unavailable due nested `.git/modules/NEXORA-Backend` access denial. | Owner exports read-only Git status, branches/SHAs, baseline comparison and changed/untracked inventory from authorized terminal. No unsafe permission bypass. |
| RESOLVED FOR CURRENT FRONTEND SUITE | Stage 223 completed the existing sequential regression script: 2,610 passed across 269 files, 0 failed/skipped. Next Webpack production build passed with TypeScript and 146 static pages. | Retain these results. Default Turbopack failure is not blocking the successful Webpack build unless release policy requires Turbopack specifically. |
| P2 | PostgreSQL evidence is selected, not a complete 37-gate release pass. | Close only release-critical original gates with tests against approved disposable PostgreSQL targets. Maintain strict gate status discipline. |
| P2 | Oracle runtime evidence is absent. | Treat as cross-provider certification blocker; do not hold unrelated PostgreSQL closure work open for speculative infrastructure work. |
| P2 | Shared Party contact search is not adopted. Generic providers fail closed pending Party-owned scope/FLS. | Party owner chooses and implements adoption separately. Preserve current fail-closed contract. |
| P2 | Core duplicate candidate scorer has no production adopter. | Review whether it is needed for the approved deliverable; do not build a consumer speculatively. |
| RESOLVED | Owner selected module-owned migration ownership and superseded ADR-009 with ADR-011. | Follow ADR-011 and root backend architecture rule; use the SCRIPE migration generator. |
| DEFERRED | Docker and Redis. | Keep deferred as directed. |

## Exact next three actions

1. **Finance SQL Server migration ownership:** resolve the SCRIPE CLI design-time build/removal failure, remove only the two empty generated migrations through the supported CLI, and generate a verified table-creation/adoption path that preserves queue rows before setting SQL Server migration ownership.
2. **PostgreSQL acceptance closure:** reconcile the exact remaining original gates against the existing test evidence, then execute only missing Finance/Venue/CatalogPricing/search/audit facts; no unchanged passing suites or new coverage without a specific gate.
3. **Provenance and owner handoffs:** obtain read-only branch/HEAD/baseline/diff evidence from an authorized terminal; retain Party isolation as unverified until then. Party search requires Party-owner adoption; Oracle runtime and Docker/Redis stay independently classified.

Once these gates are satisfied, resume only the PostgreSQL-critical acceptance gaps explicitly listed in the original matrix. Do not start another broad discovery/reporting loop.

## What must not be continued

- No broad feature/framework expansion or Party-owned source changes.
- No handwritten migration files; use the SCRIPE CLI generator and inspect its output.
- No resetting/deleting the modified Finance SQL Server scratch database without a separately authorized, verified target review.
- No repeated attempts against unchanged Git permission errors, testhost timeouts, or build lock conditions.
- No claims that skipped Oracle facts, compiled tests, or isolated frontend test passes certify cross-provider or full-suite acceptance.
- No Docker or Redis work during this release closure.

## Preservation

Current source work can be preserved and resumed after provenance review. The SQL Server scratch database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE220_TEST` is not a clean baseline. No reset, cleanup, commit, push, merge, deployment or remote Git operation was performed for this closure.

