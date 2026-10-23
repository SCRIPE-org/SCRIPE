# Stage 190 — CatalogPricing PostgreSQL audit-retry verification

**Date:** 2026-10-16 (UTC)  
**State:** Focused scenario verified; no acceptance gate closed.  
**Scope:** Repair the CatalogPricing integration-test fixture for the shared Core outbox and execute its existing failed-save retry assertion against the approved local PostgreSQL scratch database.

## What changed

`SCRIPE-Backend/tests/CatalogPricing.Application.Tests/Integration/CatalogPricingPostgreSqlAcceptanceTests.cs` now runs the existing `OutboxTableInitializer` after CatalogPricing migrations, with an `OutboxContextRegistry` containing only `PostgreSqlCatalogPricingDbContext`. The test therefore uses the production shared-outbox provisioning path for its own module context; it does not register or initialize Party or another module's context.

The cleanup now deletes the synthetic CatalogItem before attempting to delete its matching outbox record. If the outbox table is absent, it catches only PostgreSQL `UndefinedTable` so cleanup does not mask the original test failure or prevent deletion of the business row. This addressed the preceding run's concrete failure: `catalogpricing.outbox_messages` was absent, and the original cleanup attempted to query it first.

No production implementation, migration, API, or Party source was changed in this stage. A reviewer independently checked the fixture's scope and cleanup. The review found no blocking issue; it noted that `OutboxTableInitializer` logs/swallows provisioning exceptions, but the subsequent test persistence/assertions surface a missing table and cannot silently pass.

## Verification evidence

All commands ran on 2026-10-16 from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, using .NET SDK 10.0.400. PostgreSQL connection details were read in process from the development API configuration, the host was verified as loopback, and only the database name was set to `SCRIPE_SHARED_SF_CATALOG_TEST`. No credentials or connection string were emitted. The test itself enforces this exact scratch database.

| Check | Command / scope | Result |
|---|---|---|
| Release build | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false` | **PASS**, exit 0; 0 warnings, 0 errors; 4.60 seconds. Compiled Core, CatalogPricing and test dependencies including the changed test assembly. |
| PostgreSQL focused integration test | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_catalogpricing_context' --logger 'console;verbosity=minimal'` | **PASS**, exit 0; 1 passed, 0 failed, 0 skipped; duration 1 second. Executed against local PostgreSQL scratch `SCRIPE_SHARED_SF_CATALOG_TEST`. |
| Independent source review | Scoped review of the changed test fixture and existing Core initializer call pattern | **PASS with low diagnostic caveat**; limited to the one changed test helper and cleanup. |

The test migrates the CatalogPricing test context, initializes its shared outbox table, injects a one-time failed save, retries in the same DbContext, and asserts the committed CatalogItem snapshot and one durable audit message with the expected final content. This is E3 evidence for this exact PostgreSQL scenario only. It does not validate the complete CatalogPricing suite, outbox worker delivery, SQL Server or Oracle execution, concurrency races, or overall audit acceptance.

## Earlier failed attempt and resolution

The preceding execution of this same focused test reached PostgreSQL but failed because the fixture migrated only CatalogPricing-owned tables; the shared `catalogpricing.outbox_messages` table was missing. Cleanup then hit the missing table before deleting the synthetic business row, masking the original failure. The repair uses the existing Core initializer with an explicitly single-context registry and makes cleanup delete the test-owned row first. After the repair, the project built and the same filtered test passed. The initial failure is not counted as a pass.

## Architecture and isolation

The fixture follows the existing integration-test pattern used by API audit acceptance tests. Shared infrastructure remains responsible for the outbox schema; the module context is the sole registered context. The change adds no Core abstraction and creates no direct cross-module repository/DbContext dependency. Party source, tests, contracts, and migrations were not edited or run. Repository Git metadata remains inaccessible in this environment, so whole-worktree provenance and Party isolation cannot be independently certified from Git status in this stage.

## Acceptance impact

This verifies one PostgreSQL failed-save audit-retry case in CatalogPricing. It does not close a whole acceptance gate. The strict delivery DoD remains **2/37 (5%)**. SQL Server and Oracle CatalogPricing equivalents, wider audit reliability, and full provider parity remain open. No enterprise-readiness claim is made.

## Next highest-value checks

1. Run the full current CatalogPricing test suite with its approved PostgreSQL and SQL Server fixtures, then record exact counts.
2. Continue only with the next blocked acceptance slice whose source and runtime can be verified; preserve the strict gate count until a complete gate is proven.
3. Keep Party compatibility review read-only until provenance/Party-isolation evidence is available; no Party implementation work is authorized by this stage.
