# Implementation and Architecture Review

## Stage 221 Finance PostgreSQL migration evidence

Two Finance PostgreSQL replay-authorization facts passed for allocation and refund. The same run demonstrated that Finance migrations did not provision `finance.inbox_messages` or `finance.outbox_messages`. At that point, `BaseDbContext` reported migration ownership while Finance PostgreSQL snapshots excluded the tables, so the hosted initializer skipped tables it believed migrations owned. The first generator run emitted an empty migration because the model snapshot already contained the entities. The generated artifact was removed through the SCRIPE CLI without applying a schema change. Venue also had a PostgreSQL ownership flag with empty `Up`/`Down` operations; Venue runtime table absence was not tested in that stage. This was a verified Finance defect and an architecture-policy conflict. The owner later superseded ADR-009 with ADR-011, and Stage 222 generated/applied the PostgreSQL snapshot transition and queue-table migrations; Stage 229's current Finance PostgreSQL class passes 17/17. The Finance/PostgreSQL conflict is therefore resolved for that provider. SQL Server/Oracle ownership remains open. See the [Stage 221 report](../01_STAGE_REPORTS/STAGE_221_FINANCE_PG_REPLAY_AND_MIGRATION_SNAPSHOT_2026-10-17/STAGE_221_FINANCE_PG_REPLAY_AND_MIGRATION_SNAPSHOT_2026-10-17.md), [Stage 222](../01_STAGE_REPORTS/STAGE_222_FINANCE_PG_OUTBOX_MIGRATION_2026-10-17/STAGE_222_FINANCE_PG_OUTBOX_MIGRATION_2026-10-17.md) and [Stage 229](../01_STAGE_REPORTS/STAGE_229_FINANCE_POSTGRESQL_PROVIDER_OWNERSHIP_2026-10-17/STAGE_229_FINANCE_POSTGRESQL_PROVIDER_OWNERSHIP_2026-10-17.md).

**Review date:** 2026-10-17. This document consolidates existing execution evidence and the bounded release-closure checks recorded below. It does not certify the complete diff: Git metadata access is still blocked.

The repository constitution requests a Droprompt brief before release work. The configured helper was not present at `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1`; Droprompt was skipped and local repository evidence was used. The SCRIPE verification-loop skill was read and applied as a reporting standard; no new build/test was run solely to satisfy its gate during this closeout.

## Scope and provenance limits

The execution pack is `SCRIPE_SHARED_FOUNDATIONS_CODEX_EXECUTION_PACK_2026-10-10/01_CODEX_EXECUTE_SHARED_FOUNDATIONS.md`, with acceptance matrix `.../02_ACCEPTANCE_AND_EVIDENCE_MATRIX.md`. The active workspace is `D:\01_PROJECTS\SCRIPE`; backend and frontend paths are `SCRIPE-Backend` and `SCRIPE-Frontend`. Reports identify the shared workspace and specific database scratch targets, but current branch, HEAD, original baseline SHAs, and a complete file diff could not be freshly established. An earlier read-only Git metadata walk failed at `D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend` with access denied. This closure did not retry Git access.

Therefore, statements about no Party source changes are supported by stage-level file reports and handoff documentation, not an exhaustive current Git diff. Exact authorship of every working-tree change cannot be allocated between this goal, prior state and concurrent work.

## Architecture findings

| Area | Finding | Assessment |
|---|---|---|
| Module persistence ownership | Reported Finance, Venue, CatalogPricing, OrganizationCore and HRMS paths use owning-module contexts/repositories. No evidence reviewed here demonstrates direct Party `DbContext` access from a shared module. | **PARTIAL**; whole source diff not independently auditable. |
| Shared Core search | Core exposes pure normalization/matching/scoring APIs and a lookup registry contract. Database candidate-term persistence is described as OrganizationCore-internal. | Boundary appears intentional in documented consumers. The duplicate-candidate scorer has no production contact adopter, so its retained public surface needs a necessity review. |
| Party boundary | Handoff records state that generic Party Person/Organization lookup providers do not opt into query-scope or field-safe resolution and fail closed. Party owns its selector, FLS, tenant query, index and migration. | No Party adoption is claimed. Whole-worktree isolation remains **UNVERIFIED** without Git provenance. |
| Frontend data flow | Stage 214 changes Venue `BookingService` mutation calls to explicit-key retry behavior and updates seven locale descriptions. Targeted service tests, shared Axios intent tests and Party consumer compatibility tests passed 87/87 in Stage 220. | Selected paths follow existing service transport; no evidence for every mutation caller or browser E2E. |
| Migration ownership | Repository policy requires migrations through the SCRIPE CLI. The current Finance SQL Server business-schema alignment migration is present and CLI-generated. The Finance SQL Server queue ownership migrations generated in the latest follow-up are empty and do not create tables. | **Open for SQL Server parity and ADR-011.** Do not mark the SQL Server context migration-owned until generated migrations actually provision the queue tables and a safe legacy-data upgrade is verified. |
| Build health | API Release build passed, but with 27 warnings. Frontend production build did not complete. | Partial. Neither implies the universal verification gate passed. |
| Provider neutrality | PostgreSQL and SQL Server selected facts pass across some modules. Oracle evidence is absent for current closure. | Multi-provider completion is not established. |
| Governance / ADRs | The dashboard records an unresolved conflict between the `scripe-backend` skill’s per-module outbox ownership rule and ADR-009/current Core provisioning snapshots. | Requires an explicit architecture-owner decision before claiming complete governance compliance. |

## Verified Finance migration defect

The current Finance runtime model maps `RecordedPayments` under `finance`. Existing SQL Server Finance initial and subsequent migration artifacts were found to use unqualified table names; the model snapshot did not declare the Finance default schema. The focused Finance SQL Server test failed with `Invalid object name 'finance.RecordedPayments'` during migration. This is direct runtime evidence of schema mismatch, not a speculative concern. A later CLI-generated schema-transfer migration now exists in current source; the exact latest source is described below.

A temporary handwritten additive migration and corresponding snapshot edit made the focused fact pass 1/1, which confirmed the diagnosis. Those diagnostic source changes were then removed. The approved CLI was subsequently used to generate a forward correction.

```powershell
node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js db add-migration FinanceModuleSchemaPartitioning -m Finance -p SqlServer -e development
```

The Stage 220 attempt failed in EF initialization/build and produced no migration. A separate API Release build succeeded, so that attempt's exact cause remains unresolved. The SQL Server scratch database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE220_TEST` had the temporary migration applied and is preserved; it is not a clean test baseline. Do not reset or delete it as part of this report.

## Verification commands and outcomes

| Command / check | Working directory | Result |
|---|---|---|
| `dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --filter 'FullyQualifiedName~RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=detailed' --disable-build-servers -m:1` | Finance test project, pinned .NET SDK 10.0.400; Stage 218 | Exit 0; 1 passed, 0 failed, 0 skipped. PostgreSQL 18.6. |
| `dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal' --disable-build-servers -m:1` | Finance test project; Stage 218 | Exit 0; 13 passed. |
| Stage 219 focused and full Finance commands | Finance test project; exact commands and guarded target in Stage 219 | Focused 1/1 and project 48 passed, 0 failed, 6 SQL Server opt-in skips. |
| Venue provider-enabled full project | Venue test project; Stage 213 | Exit 0; 563 passed, 0 failed, 0 skipped across PostgreSQL and SQL Server LocalDB. |
| `dotnet build API.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal` | Backend API project | Exit 0; 27 warnings, 0 errors; 8:38.78. This was executed to diagnose the CLI build issue, not as a full solution gate. |
| `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js db add-migration FinanceModuleSchemaPartitioning -m Finance -p SqlServer -e development` | Repository root | Exit 1; EF invocation reached project build then reported build failed. No migration generated. |
| Finance SQL Server focused test against the stage scratch DB | Finance test project | Initial test failed on missing `finance.RecordedPayments`; after a temporary handwritten diagnostic migration it passed 1/1. That handwritten migration is absent from current source; current CLI-generated schema-alignment source is documented below. The diagnostic scratch DB is not a clean baseline. |
| `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec tsc --noEmit --incremental false --extendedDiagnostics` | `SCRIPE-Frontend` | Exit 0; 6,136 files / 677,108 TS lines; semantic check 34.10 seconds; total 63.26 seconds; peak memory 2,287,930K. |
| Full Vitest with `--maxWorkers=2` | `SCRIPE-Frontend` | Did not reach summary after >15 minutes; interrupted. No counts; **NOT_VERIFIED**. |
| `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec next build --webpack` | `SCRIPE-Frontend` | Failed before build: “Another next build process is already running”; `.next/lock` existed. No lock cleanup or process termination was performed. |

Full command detail for stage evidence is preserved in the linked Stage 213 and 218–220 Markdown reports. No new builds or tests are authorized as part of this closure packet.

## Adversarial assessment

- A passing handler test does not prove atomicity across every mutation, quota, receipt, audit and outbox write. Finance PostgreSQL evidence covers named payment scenarios only.
- The commit-acknowledgment test injects a post-save exception in-process; it does not simulate process death, a real lost HTTP response, database failover or every provider’s uncertain-commit behavior.
- OrganizationCore branch search evidence does not prove Party Contact search, Person/Organization FLS, or production precision/recall.
- HRMS IDN email behavior is a narrow module-owned lookup. It does not establish global phone/email search semantics.
- Venue’s successful provider suite coexists with an observed SQL Server 1205 first-use deadlock path; retry behavior is caller-level and automatic server retry remains open.
- Passing the standalone TypeScript check does not replace Next production build. Successful Next compilation before a stalled TypeScript phase is not a successful build.
- No complete diff or baseline is available, so hidden/unrelated changes and final Party isolation cannot be ruled out.

## Stage 222/223 final-state updates (2026-10-17)

The owner selected module-owned outbox/inbox migrations and explicitly superseded ADR-009. ADR-011 records that decision. Finance PostgreSQL queue tables are generated through the SCRIPE CLI, with the snapshot transition and table-creation migrations in Finance Infrastructure. The temporary model override used to generate the snapshot transition was removed before creating the final table migration. The Finance PostgreSQL acceptance class applies the migrations and passes 16/16 on the named loopback scratch. This is verified for Finance/PostgreSQL only; other modules and SQL Server/Oracle are not thereby certified.

Stage 226 extends that decision to OrganizationCore/PostgreSQL: its excluded snapshot was transitioned and its queue tables generated through the CLI, the provider context now reports migration ownership, and the full PostgreSQL acceptance class passed 7/7 on a fresh scratch while applying the migration chain. This shows two real PostgreSQL module adopters of the ownership contract; all other module/provider migrations remain to be reconciled individually. The old Core initializer remains available to legacy contexts during rollout, so ADR-011 is not yet platform-wide.

## Stage 227 update — Finance SQL Server

The SQL Server Finance model/snapshot defect described above now has a generated forward migration: `20261017031441_AlignFinanceSqlServerModuleSchema`, created through `scripe db add-migration`. It transfers the seven existing tables into the `finance` schema; its reverse migration returns them to the default schema. The acceptance run compiled the Finance test project but VSTest failed to connect to its testhost after 90 seconds and ran no assertions. Therefore the migration's runtime application and SQL Server data-preservation behavior are **NOT_VERIFIED**. The dedicated Stage 227 test catalog was targeted only in the process-scoped test command; the Stage 220 diagnostic catalog was preserved and not selected. See the [Stage 227 report](../01_STAGE_REPORTS/STAGE_227_FINANCE_SQLSERVER_SCHEMA_ALIGNMENT_2026-10-17/STAGE_227_FINANCE_SQLSERVER_SCHEMA_ALIGNMENT_2026-10-17.md).

## Current Finance migration source check after Stage 229

The current SQL Server migration `20261017125651_AlignFinanceSqlServerModuleOwnership.cs` is present. Its `Up` transfers seven Finance business tables into `finance`; its `Down` transfers them back. It has no outbox/inbox table creation. The current model snapshot contains `finance.InboxMessages` and `finance.OutboxMessages`, while the initial migration designer excluded those entities and no SQL Server migration source contains `CreateTable` for either queue table. `SqlServerFinanceDbContext` currently inherits the default `IncludeOutboxInMigrations == false`, retaining Core initializer provisioning.

The latest bounded attempt used stable SDK **10.0.400** with a temporary root `global.json`, removed in each command's `finally` block. The first two default-build `scripe db add-migration FinanceSqlServerOutboxSnapshotTransition -m Finance -p SqlServer -e development` attempts each exited **1** with the CLI reporting an API design-time build failure. A normal API Release build then passed with **27 warnings and 0 errors**. Repeating the add through the supported CLI's `--no-build` option exited **0** (8.52 s) and generated `20261017134949_FinanceSqlServerOutboxSnapshotTransition`. After a stable API build including the temporary SQL Server ownership flag, `scripe db add-migration FinanceSqlServerCreateOutboxInboxTables -m Finance -p SqlServer -e development --no-build` exited **0** (13.09 s). Both generated `Up`/`Down` methods are empty and their designers still include both queue entities; they are no correction and must not be described as queue-table creation. `scripe db remove-migration ... --no-build` exited **1** because that option is unsupported for removal. The normal SCRIPE removal command exited **1** after an 80.57-second design-time build failure and left both files unchanged. No database or migration history was touched. The final API Release build passed with **27 warnings and 0 errors** after the ownership flag was restored to false. No SQL Server acceptance test ran after these files were generated.

The attempted `ToTable(..., table => table.ExcludeFromMigrations())` override did not yield an excluded model snapshot. The prior proven PostgreSQL workflow used a temporary `Ignore<T>()` override to transition the snapshot; a SQL Server-specific reproduction has not yet been completed. Any follow-up must first make the API design-time build/removal path reliable, avoid modifying test data, use only the SCRIPE migration CLI, and verify migration behavior on a fresh approved LocalDB scratch. Existing Core-initialized queue tables may require a data-preserving reconciliation plan before a migration-owned flag can safely be enabled.

Frontend release evidence is updated: all 2,610 tests across 269 files pass in the existing sequential sharded regression script, and the Next.js Webpack production build passes with TypeScript validation and 146 static pages. Default Turbopack remains an environment-specific failed path. No Party-owned source was changed in these verification stages.


## Stage 230 addendum — current SQL Server migration model and runtime gate

This addendum supersedes the preceding SQL Server artifact counts and test-run status. Current SQL Server Finance source contains the earlier empty `20261017105145_ExcludeFinanceOutboxFromSqlServerSnapshot` and later empty `20261017134949_FinanceSqlServerOutboxSnapshotTransition`. The attempted `20261017135257_FinanceSqlServerCreateOutboxInboxTables` migration was removed through the SCRIPE CLI. The non-empty current alignment migration transfers seven Finance business tables into `finance`; no SQL Server migration source creates queue tables.

The root cause is visible in current source: `BaseDbContext.OnModelCreating` always maps both queue entities; `IncludeOutboxInMigrations` is only surfaced as `OwnsOutboxMigrations` for the Core initializer. It does not change the EF migration model. Consequently, the SQL Server model snapshot includes both queue entities even though historical migration operations do not create them. Keeping the SQL Server flag false preserves the initializer fallback. Turning it on before a generated and data-safe module migration is proven could leave a fresh database without queue tables or collide with tables already created by the initializer. The model/snapshot reconciliation and legacy-table adoption behavior remain unresolved under ADR-011.

Stage 230 compiled and attempted `FinanceSqlServerAcceptanceTests.RecordPayment_ConcurrentSameKeyReplaysOnceAndRejectsChangedPayload` against the guarded `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE227_TEST` LocalDB target. The first attempt exited 1 at VSTest's 90-second testhost connection deadline. One retry with `VSTEST_CONNECTION_TIMEOUT=180` also exited 1 before assertions. Both attempts stopped before migrations or application code ran; the testhost process exited after each attempt. No database was changed. See [Stage 230](../01_STAGE_REPORTS/STAGE_230_FINANCE_SQLSERVER_RELEASE_GATE_2026-10-17/STAGE_230_FINANCE_SQLSERVER_RELEASE_GATE_2026-10-17.md).

The API Release build passed under stable .NET SDK 10.0.400 with **0 warnings and 0 errors** before the bounded runtime attempt; the SQL Server test assembly also compiled during the first attempt. The selected fact remains **NOT_VERIFIED**. No source implementation or Party-owned source changed during Stage 230. Do not treat generated no-op migrations, successful compilation, or the testhost timeout as runtime evidence.
