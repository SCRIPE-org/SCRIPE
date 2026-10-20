# SCRIPE Shared Foundations — Release Status

## Latest checkpoint — 2026-10-20 (Stages 277–280)

| Dimension | Current status |
|---|---|
| Functional implementation | **PARTIAL** — Venue row-version and AuditService PostgreSQL schema routing are corrected. Venue pricing retries preserve the full business-intent payload after an uncertain response. SCRIPE CLI migration status now represents unverifiable EF history as unknown and exits nonzero. Other idempotency, search, audit/outbox and adopter gates remain open. |
| PostgreSQL release acceptance | **PARTIAL** — Venue acceptance 14/14; full Venue Application suite 592 passed, 13 skipped; focused AuditService facts 2/2. OrganizationCore HTTP Search remains unverified because API test startup fails before assertions; an elevated read-only EF check confirms the configured loopback listener refuses the connection. These selected tests do not constitute full release acceptance. |
| SQL Server / Oracle | **NOT CERTIFIED** for the Stage 277 row-version change; runtime checks were not executed. |
| Deployment and operations | **PARTIAL** — Current backend Release solution build passes on stable SDK 10.0.400 (exit 0, 433 warnings, 0 errors); frontend regression is **2,774/2,774**, production build and TypeScript passed; SCRIPE CLI regression is **254/254** with build passing. API HTTP Search startup still fails before assertions (`42P07` on one scratch; connection refusal on another). Docker and Redis remain deferred. |
| Party/Contacts | Shared handoff exists; Party owner adoption remains pending. No Party source was changed in these stages. |
| Historical strict DoD | **2/37**, unchanged. |
| Git provenance | Backend submodule metadata access failed with permission denied; branch/diff provenance is unverified. No Git mutation or commit was performed. |

Details: [Stage 277](../01_STAGE_REPORTS/STAGE_277_VENUE_POSTGRESQL_ROWVERSION_ACCEPTANCE_2026-10-20/STAGE_277_VENUE_POSTGRESQL_ROWVERSION_ACCEPTANCE_2026-10-20.md), [Stage 278](../01_STAGE_REPORTS/STAGE_278_AUDITSERVICE_POSTGRESQL_SCHEMA_ROUTING_2026-10-20/STAGE_278_AUDITSERVICE_POSTGRESQL_SCHEMA_ROUTING_2026-10-20.md), [Stage 279](../01_STAGE_REPORTS/STAGE_279_FRONTEND_FINAL_REGRESSION_AND_PRICING_RETRY_2026-10-20/STAGE_279_FRONTEND_FINAL_REGRESSION_AND_PRICING_RETRY_2026-10-20.md), [Stage 280](../01_STAGE_REPORTS/STAGE_280_API_SEARCH_AND_CLI_MIGRATION_STATUS_GATE_2026-10-20/STAGE_280_API_SEARCH_AND_CLI_MIGRATION_STATUS_GATE_2026-10-20.md), and the [current progress dashboard](../00_PROGRESS_DASHBOARD.md). The assessment below is the historical 2026-10-17 snapshot and its worktree statements are not current verification.

**Checkpoint:** 2026-10-17, Stage 236 plus isolated-goal-worktree reconciliation  
**Decision:** **CONTINUE WITH CORRECTIONS**  
**Strict original DoD:** **2/37 (5%)**, unchanged.  
**Scope:** PostgreSQL-first release closure. This is not an enterprise-readiness declaration.
**Stage 236 finding:** Finance Oracle remains Core-initializer-owned for outbox/inbox despite ADR-011 module-owned migration policy. Inspected Oracle migration operations contain no queue DDL; runtime startup behavior is unverified. No migration was hand-authored. The Stage 235 EF CLI generation attempt remains blocked before project metadata by registry access denial. Strict DoD remains 2/37.

**Current worktree evidence:** The goal backend worktree is `C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-s1-2026-10-10\backend`, branch `codex/shared-foundations-s1-2026-10-10`, HEAD `d5fc2468b3393ff35d67cb2724342eb49dd89943`. Its read-only status succeeded and showed a dirty tree, but output was truncated; baseline and full diff remain unverified. This differs from the active nested backend checkout on `Feature/Party`. The isolated goal branch has no Finance outbox/inbox DDL in migration operation files and its three provider contexts inherit Core initializer ownership. The later SQL Server/PostgreSQL raw-SQL migrations inspected in the active checkout are not present in the isolated goal worktree and do not establish three-provider acceptance.

| Question | Evidence-based answer |
|---|---|
| Is the work converging? | Selected slices have passing evidence; closure is bounded by concrete testhost, provider-migration, provenance, and Party-owner gates. No overall percentage is claimed. |
| Is architecture respected? | **PARTIAL / UNVERIFIED**. The isolated goal backend branch/HEAD are now known, but its baseline and full diff remain unverified. In that branch Finance still uses Core initializer-owned queues, contrary to ADR-011. The active `Feature/Party` checkout contains later provider-specific migrations, but they are not present in the isolated goal branch and runtime behavior is unverified. |
| Is Party work protected? | **UNVERIFIED overall.** The goal worktree status was dirty and truncated, so a full changed-file comparison against Party-owned paths is still unavailable. No Party source was edited in this turn. |
| Are critical integrity defects fixed? | Finance PostgreSQL payment, allocation, refund replay authorization, commit-acknowledgment-loss, Finance-owned outbox/inbox schema, and cross-operation key-separation scenarios pass on named scratch tests. Module-wide atomic idempotency/outbox/quota coverage remains open. Venue selected receipt, race and transaction tests pass; automatic SQL Server retry remains open. |
| Is search implemented? | Shared bounded multilingual name normalization/matching exists; OrganizationCore is a provider-backed branch-name adopter. HRMS is a PostgreSQL email/IDN lookup adopter. Party contact search and shared duplicate-candidate production adoption are not implemented. |
| Are tests passing? | Historic PostgreSQL/frontend results remain in their stage reports. On the isolated goal branch, Core search/contact tests passed **148/148** and Finance command-handler tests passed **65/65**, both exit 0 using existing Release binaries with `--no-build`; they do not prove database behavior. A separate 52/52 run was on the active `Feature/Party` checkout and is not isolated-goal evidence. Previous SQL Server migration acceptance failed before assertions. |
| Are the three providers verified? | PostgreSQL: selected module tests, not all gates. SQL Server: selected suites; Finance queue migration source compiles and model snapshot has no pending changes, but runtime adoption remains NOT_VERIFIED. Oracle: not run for current release closure. |
| Is there overengineering? | **Potentially.** Core has reusable matcher and candidate-scoring helpers, but the duplicate scorer has no production adopter; Party remains intentionally unadopted. Review whether these APIs should remain until an owning adopter exists. |
| Are major regressions suspected? | The active `Feature/Party` checkout has compiled provider-specific queue migration sources, but runtime behavior remains unverified. The isolated goal branch lacks those migrations and still delegates queue creation to Core. Provider histories and Party isolation remain unverified. |
| Is further execution justified? | Yes, only for bounded release-critical corrections and independently executable acceptance gates listed in `REMAINING_GAPS_AND_OWNER_DECISIONS.md`. |
| Recommended action | **CONTINUE WITH CORRECTIONS**; do not claim release readiness until Finance provider migration ownership and PostgreSQL-critical gates are closed. |

## Executive summary

1. The original acceptance matrix still has **2 of 37 gates passing**. This closure does not promote any additional strict gate.
2. Stage 218 verified Finance payment replay still denies access after permission revocation on PostgreSQL 18.6 (1/1); its full PostgreSQL class passed 13/13.
3. Stage 219 verified Finance commit-acknowledgment-loss replay on the disposable PostgreSQL scratch target (1/1); the Finance project passed 48 tests and skipped six SQL Server opt-in facts.
4. Existing Venue release evidence includes 563/563 across PostgreSQL and SQL Server LocalDB, plus selected receipt, transaction, race and migration rollback facts. SQL Server automatic transient retry and migration edge cases remain open.
5. Existing search evidence covers bounded multilingual matching, OrganizationCore branch-name search and HRMS email/IDN lookup. It does not establish Party contact search or broad privacy/performance acceptance.
6. Frontend full regression passed 2,610/2,610 across 269 files. Webpack production build passed with TypeScript and generated 146 static pages. Default Turbopack remains an environment-specific failed path.
7. During this closure, a Finance SQL Server acceptance test exposed `finance.RecordedPayments` missing during migration. Historical migration sources are unqualified while the runtime model uses schema `finance`.
8. A temporary hand-authored migration was applied to the dedicated stage scratch database to confirm that diagnosis, then its source and snapshot edits were removed. This violated the user’s migration-generation instruction; no handwritten migration remains in the source tree. The modified scratch database was preserved and must not be reused as a clean baseline.
9. Stage 221 added two Finance PostgreSQL current-authorization replay tests: allocation and refund passed **2/2**, preserving a single effect after permission revocation. Stage 222 resolved the Finance PostgreSQL queue-schema gap with CLI-generated migrations; the Finance PostgreSQL acceptance class passed **16/16** and applied them on the approved scratch. This supersedes the earlier Stage 221 note that no schema change had been applied.
10. Read-only worktree inspection now identifies the isolated goal backend branch and HEAD (see the current worktree evidence above). Its status is dirty, but the status output was truncated; baseline SHA, full changed-file inventory, complete diff provenance, and whole-worktree Party isolation remain unverified. The active nested backend checkout is separately on `Feature/Party`.
11. Stage 223 closed the frontend full Vitest regression and Webpack production build checks. No Party source was changed in those checks. No production database, Git history or remote was intentionally changed. Docker and Redis remain deferred per owner direction.
12. Preserve the current work. Resume only after the exact source provenance and owner actions listed in the gap report are reviewed.
13. Stage 224 adds one focused PostgreSQL fact: the same tenant/key safely addresses both a payment and an allocation, each with operation-local replay and one durable effect. This does not change the strict DoD score.
14. Stage 225 aligns the PostgreSQL Finance context's initializer ownership flag with its generated migrations and reruns the full Finance PostgreSQL class at **17/17**. Other modules and SQL Server/Oracle ownership remain unverified.
15. Stage 226 aligns OrganizationCore PostgreSQL queue migration ownership and passes its full fresh-scratch class **7/7** on PostgreSQL 18.6. Stage 227 generates the verified Finance SQL Server schema transfer through `scripe db`; the acceptance attempt compiled but VSTest could not connect to its testhost within 90 seconds, so migration application and runtime behavior remain unverified. The Stage 227 LocalDB target was not confirmed initialized; the altered Stage 220 diagnostic target was not selected.
16. The active `Feature/Party` checkout contains `20261017125651_AlignFinanceSqlServerModuleOwnership.cs` and later SQL Server/PostgreSQL raw-SQL outbox migrations; their runtime behavior is unverified. These files are absent from the isolated goal backend worktree. In that goal worktree, all Finance provider contexts inherit Core initializer ownership and Finance migration operation files do not create outbox/inbox tables. This mismatch means the goal branch does not satisfy ADR-011's module-owned queue migration requirement. Current project targets in the isolated test evidence are `net10.0`; no target-framework change was made.
17. Stage 233 synced the shared-foundations portal page in English and Arabic through the docs generator and passed focused docs tests **7/7**. Docs category validation exits 0 but reports 14 stale and 3 broken links across infrastructure pages. This stage did not change backend behavior or close an original acceptance gate.

## Stage 221 update

Stage 221's finding is historical and superseded for Finance/PostgreSQL by Stage 222: the snapshot transition and queue-table migration were generated through the SCRIPE CLI, applied by the guarded acceptance fixture, and the current Finance PostgreSQL class later passed 17/17 in Stage 229. SQL Server and other module/provider queue ownership remain open.

## Current Finance source check after Stage 229

The SQL Server Finance source is newer than the Stage 227 snapshot. `20261017125651_AlignFinanceSqlServerModuleOwnership.cs` is present and moves seven Finance business tables into `finance`; it does not create `InboxMessages` or `OutboxMessages`. The current SQL Server context does not set `IncludeOutboxInMigrations`, so Core initializer provisioning remains active. This is incomplete against accepted ADR-011, but avoids disabling provisioning without a real migration.

Current SQL Server source contains the earlier empty `20261017105145_ExcludeFinanceOutboxFromSqlServerSnapshot` and the latest empty `20261017134949_FinanceSqlServerOutboxSnapshotTransition`. The intervening `20261017135257_FinanceSqlServerCreateOutboxInboxTables` files were removed through the supported CLI. No migration was applied. Source inspection found that `BaseDbContext.IncludeOutboxInMigrations` affects initializer ownership but does not alter the EF migration model; both queue entities therefore remain in the SQL Server snapshot even though no migration operation created them. The current SQL Server ownership flag remains false. The Finance SQL Server concurrency test compiled under stable SDK 10.0.400 but aborted before assertions at the 90-second default and the single 180-second retry (exit 1 both times). Full details and commands are in [Stage 230](../01_STAGE_REPORTS/STAGE_230_FINANCE_SQLSERVER_RELEASE_GATE_2026-10-17/STAGE_230_FINANCE_SQLSERVER_RELEASE_GATE_2026-10-17.md). The Finance SQL Server runtime gate remains **NOT_VERIFIED**.

## Evidence index

- [Implementation and architecture review](IMPLEMENTATION_AND_ARCHITECTURE_REVIEW.md)
- [PostgreSQL acceptance results](POSTGRESQL_ACCEPTANCE_RESULTS.md)
- [Frontend acceptance results](FRONTEND_ACCEPTANCE_RESULTS.md)
- [Remaining gaps and owner decisions](REMAINING_GAPS_AND_OWNER_DECISIONS.md)
- [Party Contacts Search handoff](PARTY_CONTACTS_SEARCH_HANDOFF.md)
- [Source change manifest](SOURCE_CHANGE_MANIFEST.md)
- Living status: `../00_PROGRESS_DASHBOARD.md` and `../02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`.





