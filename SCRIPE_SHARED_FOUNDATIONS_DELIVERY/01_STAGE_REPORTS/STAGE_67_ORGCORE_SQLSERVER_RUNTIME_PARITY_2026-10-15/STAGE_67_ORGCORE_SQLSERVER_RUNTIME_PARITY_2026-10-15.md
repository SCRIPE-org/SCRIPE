# Stage 67 — OrganizationCore SQL Server runtime acceptance

**State:** COMPLETE for migrations, normalized-key persistence, and fuzzy branch retrieval on SQL Server LocalDB. Oracle runtime remains unverified.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Scope

Added a guarded OrganizationCore SQL Server acceptance fact in `OrganizationCoreSqlServerAcceptanceTests.cs`. It requires `SCRIPE_ORGCORE_SQLSERVER_TEST`, then verifies the connection targets LocalDB, integrated security, and the exact disposable database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. The test applies the OrganizationCore SQL Server migrations, opens a transaction, saves a synthetic branch through the production `OrganizationCoreDbContext`, verifies its normalized search projection and candidate terms, executes the real `BranchRepository.GetFuzzyLookupPagedAsync` with a one-typo query and explicit tenant scope, then rolls back all synthetic data.

The new test adds no production code and no project dependency. The scratch database schema/migration history remains available for repeat tests; its synthetic test rows were rolled back.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE`. The SQL Server connection value was provided only in the process environment and was guarded again inside the test. The PostgreSQL connection was read privately from the API development environment, checked for loopback, and overridden to the approved scratch database. Neither connection string was printed.

| Check | Command | Result |
|---|---|---|
| SQL Server LocalDB migration and search fact | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped. Actual LocalDB migration and query execution. |
| Full OrganizationCore suite with PostgreSQL and SQL Server facts enabled | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 283 passed, 0 failed, 0 skipped, 17 seconds. Both real providers were enabled. |

The first focused attempt failed only at the test's candidate-term assertion because the ambient EF tenant filter hid the synthetic row when no request tenant was attached. The final assertion explicitly ignores filters and is restricted to the generated branch ID; the rerun passed. The actual repository lookup matched the typo query on SQL Server.

Build output reports existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11. No package changes were made.

## Provider conclusion and limits

PostgreSQL and SQL Server now both have runtime evidence for OrganizationCore migrations, write-time normalized index persistence, and fuzzy branch lookup. The evidence is still bounded to this module and these scenarios; it does not prove all mutations, all search rankings, every host composition, or whole-product provider parity.

The local Oracle database service is running, but its listener service is stopped. No Oracle connection or scratch target was configured for this run. Oracle migration/query execution remains NOT_RUN; PostgreSQL and SQL Server results do not establish Oracle compatibility. `DB-OR` remains BLOCKED, and strict DoD remains 2/37 (5%).

An additional no-connection Oracle DDL-generation probe was attempted with a dummy connection value. VSTest reported that it could not connect to its testhost after 90 seconds and aborted before reporting any test assertion; the exact process exit code was not captured. The probe was removed rather than leaving a flaky test in the suite. It provides no Oracle evidence and did not change production code or database state.
