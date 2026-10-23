# Stage 197 — OrganizationCore PostgreSQL search acceptance attempt

**Date:** 2026-10-16  
**State:** Six isolated OrganizationCore PostgreSQL acceptance facts were targeted, but the test runner failed before connecting to testhost. No assertions ran and no provider behavior is verified by this attempt.

## Attempt and safety

The test command targeted only `OrganizationCorePostgreSqlAcceptanceTests` from `OrganizationCore.Application.Tests`. The process derived the local development connection in memory, verified a loopback host, changed the in-memory database name to the approved `SCRIPE_SHARED_SF_ORGCORE_TEST`, and set `SCRIPE_ORGCORE_POSTGRESQL_TEST`. No credential or connection string was emitted. The selected class directly uses only `PostgreSqlOrganizationCoreDbContext`; its methods migrate that module context and rollback synthetic acceptance data, without starting the API host or referencing PartyKernel persistence.

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

VSTest matched one assembly and then exited **1** after failing to connect to testhost within **90 seconds**. No test count, assertion, migration output, or server-version output was reported. The process ID reported as still running by VSTest was absent on the immediate read-only process check. No database operation was evidenced. This is not a test failure in search code and is not a pass.

## Decision and acceptance impact

The same testhost failure has now occurred for one narrow API PostgreSQL test and this separate OrganizationCore PostgreSQL test. Do not repeat the same runner path under unchanged conditions. PostgreSQL search acceptance remains NOT_VERIFIED on this run; the existing unit and synthetic multilingual corpus evidence remains separate and does not prove provider behavior. No production code, Party source, migration, or database change was evidenced in this stage.

Strict DoD remains **2/37 (5%)**. See Stages 193–196 for verified provider suites, full backend compilation, and frontend dependency limitations.
