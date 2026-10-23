# Stage 261 — Finance PostgreSQL Acceptance

**Status:** PASS for the 18 existing Finance PostgreSQL acceptance facts executed in this stage. This is scoped runtime evidence, not enterprise-wide release completion.

## Execution

- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Command:** `C:\Program Files\dotnet\dotnet.exe exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~FinancePostgreSqlAcceptanceTests" --logger "console;verbosity=minimal" -m:1 -nr:false`
- **Exit code:** 0
- **Result:** 18 passed, 0 failed, 0 skipped; 3 seconds; test assembly `Finance.Application.Tests.dll` targeting `net10.0`.
- **Database target:** `SCRIPE_SHARED_SF_API_TEST` on a loopback PostgreSQL host. The connection was derived in process from the local development configuration with only the database name overridden. Credentials and the connection string were not emitted. The test fixture independently requires loopback (or an explicitly allowlisted test host) and this exact scratch database name.
- **Runtime version evidence:** The PostgreSQL server version was not emitted by this suite and is therefore not claimed here.

## What passed

The passing class is `FinancePostgreSqlAcceptanceTests`. Its 18 facts cover repository maximum-page behavior; duplicate and retried Finance event delivery; receiver-failure isolation; cancellation and poison-event handling; concurrent outbox processing; legacy outbox schema initialization; payment allocation same-key concurrency and operation namespaces; durable payment/refund replay and changed-payload conflicts; current-permission replay checks; lost-acknowledgment replay; audit failed-save retry coalescing; and audit/business-mutation commit and rollback coupling.

The tests invoke Finance `Database.MigrateAsync()` and assert persisted behavior through the Finance PostgreSQL context. The run therefore verifies the currently compiled Finance migration/model path and the listed behaviors on PostgreSQL. It does **not** prove a clean-from-zero migration on a freshly created database, every PostgreSQL acceptance requirement, SQL Server/Oracle compatibility, production behavior, or performance at production scale.

The standalone page-bound fact was run once immediately before the class run and passed 1/1. It is part of the 18-test class count, not an additional distinct test in the reported total.

## Evidence and scope

The test implementation is in `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`. The page-bound fact at lines 52–121 migrates the Finance context, writes synthetic invoice/payment rows, queries both repositories at `int.MaxValue` page and size, asserts total count while returning no overflowing page items, and deletes the synthetic rows in `finally`. The connection guard at lines 2111–2132 rejects non-loopback/non-allowlisted hosts and any database other than `SCRIPE_SHARED_SF_API_TEST`.

This stage changed no backend/frontend/Party application source, tests, or migrations. It changed only this report and the shared acceptance ledger. The configured shared development database `SCRIPE_SHARED` was not targeted.

## Remaining gaps

- Capture PostgreSQL server version and confirm a fresh scratch schema can migrate from zero using the approved application/CLI workflow.
- Run the remaining PostgreSQL acceptance classes for Venue, CatalogPricing, OrganizationCore/Search, authorization and cross-module audit/outbox scenarios that are not covered above.
- SQL Server and Oracle runtime certification remain separate and unverified by this stage.
- The historical strict acceptance ledger remains 2/37; these results do not silently promote an original gate.
