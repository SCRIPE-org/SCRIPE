# Stage 232 — Finance migration reconciliation and HTTP acceptance check

**Date:** 2026-10-17  
**Disposition:** Finance SQL Server module-owned queue migration remains a verified blocker. One OrganizationCore HTTP search fact passed, but the API startup logged a Finance migration conflict and invoked PartyKernel migration/seeding on a shared API scratch. The HTTP result is bounded evidence only and does not prove Party isolation or clean host startup.

## Finance migration source and runtime evidence

The SQL Server Finance model snapshot and migration source are inconsistent. `SqlServerFinanceDbContextModelSnapshot.cs` contains `OutboxMessages` and `InboxMessages`, but none of the SQL Server Finance migration `Up` methods creates either table. The two latest generated snapshot-transition migrations are empty. Consequently, the official generator sees no pending table creation when run against the current snapshot, while a normal migration generated from a model that omits the queue entities would produce destructive drops.

The focused same-key SQL Server acceptance on the approved fresh scratch `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST` passed **1/1**. The full existing `FinanceSqlServerAcceptanceTests` class then passed **6** and failed **1**. The failed audit/outbox test reported the missing `[finance].[OutboxMessages]` table. This is an actual provider failure, not a compile-only claim. The earlier Stage227 target failed during migration on `RecordedPayments` and was preserved.

No migration was applied to production or shared development data. No queue table, database, or SQL Server service was reset. The `FinanceDbContext` temporary `Ignore<>` experiment has been removed; the regular Core outbox/inbox model mapping is restored. The generated empty transition files remain preserved because the SCRIPE removal command did not complete in its prior bounded attempt. No migration source was hand-created or hand-edited in this stage.

**Required resolution:** establish a supported generator workflow that repairs the inaccurate SQL Server snapshot without emitting destructive `DropTable` operations, generate the module-owned create migration through `scripe db add-migration`, then verify both a fresh scratch database and the existing guarded target with queued rows preserved. Until then, SQL Server Finance queue ownership is NOT_VERIFIED and ADR-011 is not fully implemented for this provider.

## OrganizationCore real HTTP acceptance attempt

The selected existing test was `OrganizationCoreLookupHierarchyHttpTests.Search_endpoint_uses_real_hierarchy_scope_before_count_and_results`. It used the test fixture's loopback `SCRIPE_SHARED_SF_API_TEST` target and passed **1/1, exit 0, 41.5589 seconds**. Assertions exercised real HTTP requests, Arabic and one-typo fuzzy matching, hierarchy scoping before count/results, unauthorized permission denial, and lookup results. The test assembly is built for .NET 10 and ran with stable SDK 10.0.400.

This result has two material limits. API startup logged a Finance seeder migration error (`relation "customer_invoices" already exists`) but continued to the HTTP assertion. The test host also invoked `PartyKernel.Database.Migrate` and PartyKernel seeding against this shared API scratch. Whether any pending Party migration changed its schema is unknown. This test is therefore not Party-isolation evidence; the shared scratch must not be treated as a clean baseline or reused for further acceptance without owner review. No direct database commands were used. The separate FLS-by-field HTTP fact in the same class was not run. Prior provider-level OrganizationCore PostgreSQL evidence in Stage 198 remains valid for its six named facts.

## Changes and safety

- Removed the temporary SQL Server `Ignore<OutboxMessage/InboxMessage>` branch from `FinanceDbContext`; it was only a migration-generation experiment and had not produced a valid migration.
- No Party-owned source or migration was edited.
- No target framework change was made; the backend remains on `net10.0` with stable SDK 10.0.400 for prior successful runs.
- The passing API test invocation called module migrations and seeders, including PartyKernel, and its Finance migration attempt logged an already-existing relation. The scratch's final migration state and any Party schema change are unknown; do not reuse it as a clean baseline.
- Droprompt was skipped because the repository-prescribed helper script was not present at its configured path; work continued using local repository instructions.

## Build verification

`dotnet build src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj -c Release --no-restore` from `SCRIPE-Backend`, using stable SDK 10.0.400, completed with **exit 0, 0 errors, 13 existing EF1002 warnings**, in 29.32 seconds. The output targets `net10.0`. The warnings are in shared Core raw-SQL calls in `OutboxTableInitializer` and `BaseDbContext`; they were not changed in this stage and require a focused schema-input safety review before any suppression or remediation.

The warnings' interpolated identifiers are derived from `DatabaseOptions.GetSchema(moduleName)` or module-default schema names; no request-data path was found in the focused source review. The existing runtime still accepts operator configuration, so warnings remain visible and were not suppressed. This review does not substitute for a dedicated identifier-validation test.

## Completion dimensions

| Dimension | Stage 232 status |
|---|---|
| Functional implementation | PARTIAL — prior Finance, Venue, CatalogPricing, OrganizationCore, and HRMS slices remain; no new capability completed here. |
| PostgreSQL release acceptance | PARTIAL — prior provider evidence remains; the selected API HTTP assertion did not complete. |
| SQL Server / Oracle compatibility | BLOCKED — Finance SQL Server queue migration source remains inconsistent; Oracle runtime is still unverified. |
| Deployment and operational readiness | PARTIAL — Docker/Redis runtime remains deferred as directed. |
| Party/Contacts adoption handoff | HANDOFF AVAILABLE; Party owner adoption remains pending. |

The original 37-gate ledger remains **2/37**. This historical score is not an overall implementation percentage.

## Exact executions

| Command / target | Result |
|---|---|
| `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~FinanceSqlServerAcceptanceTests` against guarded `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST` | **Exit 1; 6 passed, 1 failed.** Failure: missing `finance.OutboxMessages` in `Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation`. Stable SDK 10.0.400; SQL Server LocalDB. |
| `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore -m:1 --filter FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests.Search_endpoint_uses_real_hierarchy_scope_before_count_and_results --logger console;verbosity=detailed` against `SCRIPE_SHARED_SF_API_TEST` | **Exit 0; 1 passed, 0 failed, 0 skipped; 41.5589 seconds.** Startup logged a Finance migration conflict on `customer_invoices` and invoked PartyKernel migration/seeding; the scratch's final migration state is unknown. Stable SDK 10.0.400. |
| `dotnet build src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj -c Release --no-restore` | **Exit 0; 0 errors, 13 EF1002 warnings; 29.32 seconds; `net10.0`; stable SDK 10.0.400.** |
| `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~EntityLookupRegistryTests --logger console;verbosity=minimal` | **Exit 0; 39 passed, 0 failed, 0 skipped; 277 ms; `net10.0`; stable SDK 10.0.400.** Pure unit evidence for lookup-registry scope/provider fail-closed rules; no database. |
| `dotnet test tests\AuthorizationGates.Tests\AuthorizationGates.Tests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~OrganizationCoreSearchBackfillAuthorizationTests --logger console;verbosity=minimal` | **Exit 0; 2 passed, 0 failed, 0 skipped; 157 ms; `net10.0`; stable SDK 10.0.400.** Non-platform callers are denied before repository access; platform operator can request a validated 1–500 batch. No database. |

