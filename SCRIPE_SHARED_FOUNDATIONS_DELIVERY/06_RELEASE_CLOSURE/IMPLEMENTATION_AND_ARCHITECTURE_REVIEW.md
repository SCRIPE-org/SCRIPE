# Implementation and Architecture Review

## Stage 221 Finance PostgreSQL migration evidence

Two Finance PostgreSQL replay-authorization facts passed for allocation and refund. The same run demonstrated that Finance migrations do not provision `finance.inbox_messages` or `finance.outbox_messages`. Current `BaseDbContext` reports `IncludeOutboxInMigrations => true`, while the Finance PostgreSQL migration snapshots mark both tables `ExcludeFromMigrations`; the hosted initializer therefore skips tables it believes migrations own. The SCRIPE migration generator emitted an empty migration because the model snapshot already contains the entities. The generated artifact was removed through the SCRIPE CLI without applying a schema change. Venue also has an `IncludeOutboxInMigrations` PostgreSQL migration with empty `Up`/`Down` operations; Venue runtime table absence was not tested here. This is a verified Finance defect and an explicit architecture-policy conflict: accepted ADR-009 assigns default provisioning to the Core initializer, while `.agents/rules/backend-architecture.md` requires module migrations and prohibits exclusions. An owner ruling is required before choosing an implementation. See the [Stage 221 report](../01_STAGE_REPORTS/STAGE_221_FINANCE_PG_REPLAY_AND_MIGRATION_SNAPSHOT_2026-10-17/STAGE_221_FINANCE_PG_REPLAY_AND_MIGRATION_SNAPSHOT_2026-10-17.md).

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
| Migration ownership | Repository policy requires migrations through the SCRIPE CLI. The current Finance SQL Server schema mismatch was confirmed with a temporary migration created by hand, then that source was removed. The CLI invocation did not generate a replacement. | **Release blocker for SQL Server parity.** Any fix must be generated with `scripe db add-migration` and reviewed across providers. |
| Build health | API Release build passed, but with 27 warnings. Frontend production build did not complete. | Partial. Neither implies the universal verification gate passed. |
| Provider neutrality | PostgreSQL and SQL Server selected facts pass across some modules. Oracle evidence is absent for current closure. | Multi-provider completion is not established. |
| Governance / ADRs | The dashboard records an unresolved conflict between the `scripe-backend` skill’s per-module outbox ownership rule and ADR-009/current Core provisioning snapshots. | Requires an explicit architecture-owner decision before claiming complete governance compliance. |

## Verified Finance migration defect

The current Finance runtime model maps `RecordedPayments` under `finance`. Existing SQL Server Finance initial and subsequent migration artifacts were found to use unqualified table names; the model snapshot did not declare the Finance default schema. The focused Finance SQL Server test failed with `Invalid object name 'finance.RecordedPayments'` during migration. This is direct runtime evidence of schema mismatch, not a speculative concern.

A temporary handwritten additive migration and corresponding snapshot edit made the focused fact pass 1/1, which confirmed the diagnosis. Those source changes were then removed. The approved CLI command was attempted:

```powershell
node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js db add-migration FinanceModuleSchemaPartitioning -m Finance -p SqlServer -e development
```

It failed in EF initialization/build and produced no migration. A separate API Release build succeeded, so the specific cause of the CLI EF build failure is **unresolved**. The SQL Server scratch database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE220_TEST` had the temporary migration applied and is preserved; it is not a clean test baseline. Do not reset or delete it as part of this report.

## Verification commands and outcomes

| Command / check | Working directory | Result |
|---|---|---|
| `dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --filter 'FullyQualifiedName~RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=detailed' --disable-build-servers -m:1` | Finance test project, pinned .NET SDK 10.0.400; Stage 218 | Exit 0; 1 passed, 0 failed, 0 skipped. PostgreSQL 18.6. |
| `dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal' --disable-build-servers -m:1` | Finance test project; Stage 218 | Exit 0; 13 passed. |
| Stage 219 focused and full Finance commands | Finance test project; exact commands and guarded target in Stage 219 | Focused 1/1 and project 48 passed, 0 failed, 6 SQL Server opt-in skips. |
| Venue provider-enabled full project | Venue test project; Stage 213 | Exit 0; 563 passed, 0 failed, 0 skipped across PostgreSQL and SQL Server LocalDB. |
| `dotnet build API.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal` | Backend API project | Exit 0; 27 warnings, 0 errors; 8:38.78. This was executed to diagnose the CLI build issue, not as a full solution gate. |
| `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js db add-migration FinanceModuleSchemaPartitioning -m Finance -p SqlServer -e development` | Repository root | Exit 1; EF invocation reached project build then reported build failed. No migration generated. |
| Finance SQL Server focused test against the stage scratch DB | Finance test project | Initial test failed on missing `finance.RecordedPayments`; after temporary handwritten migration it passed 1/1. Current source has no such migration. Scratch DB is not clean baseline. |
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

Frontend release evidence is updated: all 2,610 tests across 269 files pass in the existing sequential sharded regression script, and the Next.js Webpack production build passes with TypeScript validation and 146 static pages. Default Turbopack remains an environment-specific failed path. No Party-owned source was changed in these verification stages.

