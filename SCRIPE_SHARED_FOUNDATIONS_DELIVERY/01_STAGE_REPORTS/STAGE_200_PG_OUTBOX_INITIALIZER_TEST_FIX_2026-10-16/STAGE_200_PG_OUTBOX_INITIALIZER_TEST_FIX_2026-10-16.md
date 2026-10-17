# Stage 200 — PostgreSQL outbox initializer acceptance

**Date:** 2026-10-16  
**Outcome:** The previously unverified PostgreSQL outbox initializer fact now passes on PostgreSQL 18.6. The issue was in the test fixture: its generated schema made the expected index names exceed PostgreSQL's 63-byte identifier limit, so the database truncated them. The production initializer had created the tables and indexes; the test looked them up under the untruncated names.

| Measure | Result |
|---|---:|
| Strict overall DoD | **2 / 37 — 5%** (unchanged) |
| API integration Release build | ✅ 0 errors; 6 warnings |
| PostgreSQL outbox initializer fact | ✅ 1 passed, 0 failed, 0 skipped |
| PostgreSQL runtime | ✅ 18.6 |
| Party source or database contexts exercised | No Party source edit; targeted test uses an isolated probe context and unique schema |

## Change and rationale

In `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs:593`, shortened the synthetic schema prefix to `s{Guid.NewGuid():N}`. This still gives each test run a unique schema while keeping the test's expected index identifiers within PostgreSQL's 63-byte limit: the Outbox index name is 63 bytes and the Inbox index name is 62 bytes. The initializer and test use the same names. An independent reviewer verified those lengths and correspondence.

No production implementation, migration, API contract, Party code, or existing data was changed. The test creates an ephemeral uniquely named schema in the approved `SCRIPE_SHARED_SF_API_TEST` database and drops only that generated schema in its `finally` cleanup.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` using .NET SDK **10.0.400**. The development PostgreSQL connection was parsed in memory; all resolved host addresses were required to be loopback; only the database name was replaced with the test's exact approved scratch name. The connection value and credentials were never printed or saved.

| Check | Command / scope | Result |
|---|---|---|
| Release build | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false` | **Exit 0**; 0 errors, 6 warnings; 7m26s. Five were existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` and `System.Security.Cryptography.Xml` 10.0.12. One EF1002 warning is the test cleanup's interpolated `DROP SCHEMA`; its schema is generated from a fixed prefix and GUID. |
| Focused PostgreSQL acceptance | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~IdentityPostgreSqlOutboxInitializerTests' --logger 'console;verbosity=minimal'` | **Exit 0**; 1 passed, 0 failed, 0 skipped; 1s. Output reported PostgreSQL server version **18.6**. |

## Failure history and limits

The earlier Stage 195 testhost timeout was followed by a successful out-of-sandbox launch, where the test reached PostgreSQL and failed only on exact lookup of the overlong generated Outbox index name. A first attempted full OrganizationCore PostgreSQL run also failed because that test suite throws on a missing SQL Server opt-in; it did not contact SQL Server. The corrected dual-provider suite passed in Stage 199. These setup/test-fixture failures are retained as history and not reported as passes.

This fact proves one single-database-mode initializer scenario for a context whose migrations exclude shared outbox tables. It verifies creation of both tables and indexes, PostgreSQL timestamp types, and absence of warning-level initializer logs. It does not prove multi-database initialization, concurrent startup, recovery from partially created tables, or Oracle/SQL Server initializer behavior. The broader outbox/inbox acceptance gate remains partial; strict DoD remains **2/37 (5%)**.
