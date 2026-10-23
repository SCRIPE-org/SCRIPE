# Stage 88 — CatalogPricing tenant-scoped idempotency

**Date:** 2026-10-15  
**Scope:** CatalogPricing PostgreSQL and SQL Server LocalDB acceptance. No production implementation changed in this stage; provider parity integration regressions were added.  
**Status:** PASS for the bounded behavior below; not a shared-foundations completion claim.

## What changed and why

Added `CalculateQuote_scopes_same_idempotency_key_to_each_tenant` and its SQL Server counterpart to `SCRIPE-Backend/tests/CatalogPricing.Application.Tests/Integration/CatalogPricingPostgreSqlAcceptanceTests.cs` (PostgreSQL test begins at line 192). The two tests check whether the durable quote calculation key is scoped by tenant in their respective real provider paths. The test creates independent synthetic tenant graphs, submits the same generated key for each tenant, verifies each produces a separate quote number and persisted row, verifies replay within each tenant returns that tenant's own quote, and cleans generated quotes/graphs in `finally`.

This is test coverage for the existing CatalogPricing handler, tenant query filters, and persistence uniqueness behavior. It does not introduce a shared key framework or establish correctness for other modules.

## Verification evidence

### Focused PostgreSQL acceptance

- **Command:** `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~CalculateQuote_scopes_same_idempotency_key_to_each_tenant' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 1 passed, 0 failed, 0 skipped; test duration 2 seconds.
- **Database target:** `SCRIPE_SHARED_SF_CATALOG_TEST`; the process-only connection value was sourced from the existing development configuration, checked for localhost, and its database name replaced before test execution. The test fixture independently requires a loopback host and the exact approved scratch database. No connection string or credential was recorded.
- **Runtime:** .NET test assembly targets `net10.0`. PostgreSQL server version was not queried during this stage.

### Focused SQL Server LocalDB acceptance

- **Command:** `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~CalculateQuote_scopes_same_idempotency_key_to_each_tenant_on_sql_server' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 1 passed, 0 failed, 0 skipped; test duration 2 seconds.
- **Database target:** guarded LocalDB scratch database `SCRIPE_SHARED_SF_CATALOG_SQLSERVER_TEST`, integrated security.
### Full CatalogPricing suite with both available acceptance providers

- **Command:** `dotnet test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 125 passed, 0 failed, 0 skipped; duration 3 seconds. This run enabled PostgreSQL and SQL Server LocalDB opt-ins, so these provider acceptance facts were not skipped.
- **PostgreSQL target:** exact guarded loopback database `SCRIPE_SHARED_SF_CATALOG_TEST`.
- **SQL Server target:** exact guarded `(localdb)\MSSQLLocalDB` database `SCRIPE_SHARED_SF_CATALOG_SQLSERVER_TEST`, integrated security.
- **Build/test output:** CatalogPricing and dependencies compiled, then one test assembly ran. Output included pre-existing NU1902 and NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. No dependency was changed.

The focused runs and full suite returned inspectable terminal output. Evidence level: **E3 for these specific migration-backed PostgreSQL and SQL Server LocalDB scenarios**. This is not general production-deployment evidence or proof for all modules/providers.

## Architectural and compatibility assessment

The addition is confined to the CatalogPricing integration test project and its existing approved scratch-database fixture. It creates no cross-module dependency, persistence layer, production API change, migration, or Party source change. Assertions validate tenant-separated quote identifiers and tenant-local replay, while existing tenant filters remain active in handler operations. The test's verification queries and cleanup use explicit tenant IDs and generated identifiers/keys. No production Party-owned source was edited as part of this stage; overall Git provenance remains subject to the previously recorded metadata access limitation.

## Remaining limits

- Oracle was not run; existing Stage 68 records its local listener startup failure (`Unable to OpenSCManager: err=5`).
- This test does not prove organization-wide idempotency adoption, cross-module quota/audit/outbox atomicity, process-crash recovery, retention policy, or all retry paths.
- Existing NU1902/NU1903 package advisories remain unresolved and were not introduced here.
- The global strict acceptance ledger remains **2/37 (5%)**; no gate is promoted by this stage.

## Next bounded action

Continue with one unresolved, high-value acceptance gap already listed in the living ledger, using its module-owned test fixture and the provider-specific scratch database guards. Do not expand the shared framework surface based on this single adopter's result.



