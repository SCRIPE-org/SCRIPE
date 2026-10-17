# Stage 198 — OrganizationCore PostgreSQL search acceptance

**Date:** 2026-10-16  
**State:** All six isolated OrganizationCore PostgreSQL acceptance facts passed against the approved disposable local scratch database. This verifies the named search behaviors on PostgreSQL; it does not close the wider search/security/provider gates.

## Execution

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, the process derived the development connection configuration in memory, verified a loopback host, replaced only the in-memory database name with `SCRIPE_SHARED_SF_ORGCORE_TEST`, and supplied `SCRIPE_ORGCORE_POSTGRESQL_TEST`. The test class itself also guards the exact approved database. No connection string or credential was printed.

The first two invocations inside the restricted runner failed before test execution because VSTest could not connect to testhost within 90 seconds. With the same isolated filter launched outside the restricted sandbox, the test host connected and the suite completed. This changed runner condition is recorded; no claim is made that the sandbox was the sole cause.

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

**Result:** exit code **0**; **6 passed, 0 failed, 0 skipped**; duration **1m37s**. The test class calls `MigrateAsync()` only on `PostgreSqlOrganizationCoreDbContext`; its synthetic data is isolated in test transactions and rolled back. The API host/test fixture was not started. The class does not access PartyKernel persistence. PostgreSQL server version was not emitted by this successful run, so this report does not claim a version measurement.

## Behaviors exercised

- Real PostgreSQL branch search, normalization-backed candidate matching, and transactional isolation.
- Literal treatment of punctuation/SQL wildcard characters.
- Bounded page size and stable tie ordering.
- Authorized lookup scope applied before count and pagination.
- One-typo fuzzy lookup with tenant scope applied before candidate ranking and total count.
- `EXPLAIN ANALYZE` evidence that fuzzy candidate retrieval uses the tenant-leading search-term index, plus the legacy pending-index fallback path.

These are six provider acceptance facts, not a full application E2E or every production authorization combination. The run does not establish SQL Server/Oracle parity, broader FLS-by-field coverage, full host optional-module composition, production-size latency, or cross-module search conformance. No frontend, Party source, or production code changed during this verification stage.

## Acceptance impact

OrganizationCore’s named PostgreSQL search behaviors now have fresh E3 evidence. The broader `SRCH-*`, `SEC-*`, `SEARCH-FUZZY`, `SEARCH-RANK`, `DB-PG`, and `FINAL-01` gates remain partial because their full criteria extend beyond this class. Strict DoD remains **2/37 (5%)**.
