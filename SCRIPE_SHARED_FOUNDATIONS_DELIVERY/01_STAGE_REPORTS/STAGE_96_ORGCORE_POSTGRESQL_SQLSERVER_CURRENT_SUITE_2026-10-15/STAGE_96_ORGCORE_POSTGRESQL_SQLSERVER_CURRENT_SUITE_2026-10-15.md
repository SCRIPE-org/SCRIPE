# Stage 96 — OrganizationCore current PostgreSQL and SQL Server suite

**State:** Current OrganizationCore suite passed against the guarded PostgreSQL scratch database and the exact disposable SQL Server LocalDB database. Oracle runtime remains unverified.

**Purpose:** Re-execute the current OrganizationCore test assembly with both provider opt-ins enabled after the latest shared backend changes. This validates the existing multilingual/fuzzy search, tenant/FLS, migration, candidate index, and provider acceptance tests against current source and both available providers.

**Execution safety:** The launcher read `Database__Provider` and `Database__ConnectionString` from `SCRIPE-Backend/src/Host/API/.env.development` only in process, required PostgreSQL plus a loopback endpoint, and replaced its configured database with the test suite's exact approved scratch name `SCRIPE_SHARED_SF_ORGCORE_TEST`. SQL Server used the test suite's guarded LocalDB target `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST` and integrated security. The Oracle opt-in variable was cleared for this invocation. No credentials or connection values were printed, persisted, or passed to Party code. Existing tests ran their migrations and transactionally isolated synthetic search rows.

**Command:**

```powershell
dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Result: **exit 0; 283 passed, 0 failed, 1 skipped, 284 total; 19 seconds.** The one skipped fact is `OrganizationCoreOracleAcceptanceTests.Oracle_migrations_and_fuzzy_branch_search_work_in_isolated_schema`, because no approved Oracle loopback schema was configured. PostgreSQL and SQL Server opt-in facts ran.

**Evidence level:** E3 for the covered runtime facts on PostgreSQL and SQL Server LocalDB. PostgreSQL version was not queried during this stage; prior recorded PostgreSQL 18.6 evidence is not presented as a new version check.

**Limits:** The result applies only to tests in this project and their covered schemas/queries. It does not prove all provider SQL translations, large-scale query performance, complete API composition, Party adoption, Oracle behavior, or all mutation paths. `SRCH-01`, `SRCH-03`, `SRCH-04`, `DB-PG`, and `DB-SS` remain PARTIAL. No gate is promoted to PASS solely from this suite rerun; project DoD stays **2/37 (5%)**.

Docker and Redis were not used.
