# Stage 194 — Backend solution Release build and audit-test compile correction

**Date:** 2026-10-16  
**State:** Full backend solution Release build passed after correcting the audit initializer test helper signatures. No test execution or database operation was performed in this stage.

## Changes and verification

The existing API integration test helper methods `ExistsAsync` and `IndexExistsAsync` now accept `Microsoft.EntityFrameworkCore.DbContext`. Their bodies continue to use only `context.Database` and parameterized catalog queries. This permits calls with both `PostgreSqlIdentityDbContext` and the initializer probe context, which share the EF `DbContext` base. The independent source review found the signatures type-compatible and the query behavior unchanged. The correction is in `tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs`; it is test code only and changes no production behavior.

The API integration test project built successfully using .NET SDK 10.0.400:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false
```

Exit code: **0**; **6 warnings, 0 errors**; elapsed **32.57 seconds**. Warnings include `NU1902`/`NU1903` for cryptography packages resolved as version 10.0.12 and one `EF1002` warning in the test-only dynamic schema cleanup SQL at line 639. The full package graph does not inherit the existing direct `Pkcs` 9.0.21 reference from Core.Infrastructure, so that pin does not eliminate the solution-wide advisories.

The full solution also built successfully:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build SCRIPE-Backend.slnx -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false
```

Exit code: **0**; **45 warnings, 0 errors**; elapsed **41.38 seconds**. All backend production modules and test projects, including PartyKernel compilation, completed. This is compile evidence only; no test cases were executed by `build`.

## Adversarial notes and scope

The immediately preceding full solution build had failed with four `CS1503` errors because two helpers accepted `PostgreSqlIdentityDbContext` while the new probe supplied `OutboxInitializerProbeDbContext`. The helpers were generalized to the common EF base and the API project and entire solution then compiled. The initial failed build is not counted as a pass.

The successful build still reports known moderate/high NuGet vulnerability advisories for `System.Security.Cryptography.Pkcs` and high advisories for `System.Security.Cryptography.Xml` 10.0.12 across multiple test dependency graphs. No dependency change was made in this stage. The `EF1002` warning concerns a schema name produced from a fixed prefix and a generated GUID in a test-only cleanup path; it remains a static warning and was not runtime-tested here.

PartyKernel source was not edited in this stage; its projects compiled as part of the solution. Git metadata is still inaccessible in this environment, so whole-worktree provenance and overlap with concurrent Party work cannot be certified from Git evidence. No API integration tests were run: the `TestWebApplicationFactory` setup migrates many module contexts, including PartyKernel, in one scratch database, so that broad fixture is not an acceptable Party-isolated verification route without a narrower safe fixture.

## Acceptance impact

This stage verifies backend compilation only (E2). It does not verify PostgreSQL audit behavior or SQL Server/Oracle behavior. The focused CatalogPricing PostgreSQL/SQL Server suite remains the latest cross-provider test result at **126 passed, 0 failed, 0 skipped** (Stage 193). Oracle remains NOT_RUN. Strict DoD remains **2/37 (5%)**; no full acceptance gate closes.

## Next bounded actions

1. Run existing isolated module/provider test suites that target only the approved disposable test database and do not migrate PartyKernel.
2. Obtain a functioning approved local Oracle test target/client before claiming Oracle parity; current local Oracle runtime was not operationally verified.
3. Resolve the transitive cryptography package advisory versions across the actual solution dependency graph, then repeat the build and relevant tests.

Do not infer full API integration, cross-provider parity, or enterprise readiness from this build.
