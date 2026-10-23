# Stage 167 — OrganizationCore SQL Server parity

**State:** Focused SQL Server provider acceptance passed. No code changes made.

The existing OrganizationCore SQL Server acceptance was run outside the restricted process sandbox using stable .NET SDK 10.0.400 and the exact guarded LocalDB scratch database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`.

| Check | Command/filter | Result |
|---|---|---|
| SQL Server migrations and fuzzy branch search | `dotnet test <OrganizationCore.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests' --logger 'console;verbosity=detailed'` | **PASS, exit 0:** 1 passed, 0 failed, 0 skipped; 5.7425 seconds total. |

The test applies migrations to the guarded LocalDB scratch database and exercises the SQL Server branch fuzzy-search path. Stage 166 separately passed the PostgreSQL branch-search transaction and fuzzy-search/FLS facts on PostgreSQL 18.6. Together, those stages give current focused evidence for these OrganizationCore search behaviors on PostgreSQL and SQL Server. Oracle was not run because no dedicated Oracle test connection was available in this session. No Party source, tests, or data were touched.

| DoD | Current |
|---|---:|
| Strict acceptance gates passed | **2/37 (5%)** |
| OrganizationCore PostgreSQL search facts | **PASS, 2/2** |
| OrganizationCore SQL Server LocalDB search/migration fact | **PASS, 1/1** |
| OrganizationCore Oracle runtime | **NOT_RUN** |

The full search/security/provider acceptance remains PARTIAL: contact-field production adoption, broad field/scope matrix, performance/candidate recall, and Oracle runtime are not established by these focused facts.
