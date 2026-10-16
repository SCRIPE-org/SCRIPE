# Stage 69 — OrganizationCore Release build and test-host result

**Date:** 2026-10-15  
**State:** Release build PASS; Release OrganizationCore suite PASS on the approved local runner.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Work performed

Built the OrganizationCore application test project in Release configuration, then attempted to execute the already-built Release test assembly against the approved loopback PostgreSQL scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST` and the dedicated SQL Server LocalDB database `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`. Connection values were supplied only to the test process. The test target guards validated provider/database boundaries. Oracle was intentionally unset because its listener remains stopped.

No production source, migrations, seed data, or database contents were changed by this stage. The integration facts use transactions and synthetic rows; however, because VSTest did not establish a testhost connection, this stage has no new database assertion evidence.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE` on 2026-10-15.

| Check | Command | Result |
|---|---|---|
| OrganizationCore test-project Release build | `dotnet build SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore -m:1` | **PASS**, exit 0; 0 errors, 6 NU1902/NU1903 warnings for the existing `System.Security.Cryptography.Pkcs` 9.0.11 dependency. Build elapsed 28.40s. |
| OrganizationCore Release test assembly | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | **ABORTED / NOT_VERIFIED**, exit 1 after VSTest could not connect to testhost within 90 seconds. VSTest said the host process was still running. A subsequent read-only process lookup returned no process for the reported PID; a CIM process query was denied. No passed/failed/skipped test counts were produced. |
| One changed-condition retry | Same Release command, with `VSTEST_CONNECTION_TIMEOUT=180` and the same guarded disposable-provider environment | **ABORTED / NOT_VERIFIED**, exit 1 after 180 seconds with the same testhost connection failure. The reported PID was absent from the subsequent read-only process lookup. No test counts were produced. No further retry is justified without a changed runner condition. |
| Release suite through approved local runner | Same Release command and disposable provider environment, outside the restricted runner | **PASS**, exit 0; 283 passed, 0 failed, 1 skipped (Oracle guarded fact), 284 total, 26 seconds. PostgreSQL and SQL Server LocalDB acceptance facts ran. |

The release test command used the `.env.development` PostgreSQL connection only in memory, validated that its host was loopback, changed its database component to the dedicated scratch database, and did not print the value. SQL Server used the exact LocalDB database enforced by the test. Oracle's guarded test was unset and therefore could not run.

## Interpretation and next step

This confirms that the affected OrganizationCore test project compiles and its Release suite runs on the approved local runner. The Release suite passed 283 tests with one Oracle fact skipped. PostgreSQL and SQL Server LocalDB bounded acceptance ran; Oracle remains unverified. Two sandbox attempts failed to connect to testhost, including one with a raised timeout. The authorized local runner resolved that environment-specific IPC failure without changing source or test targets.

Existing `System.Security.Cryptography.Pkcs` 9.0.11 security advisories remain visible in build output; this stage made no dependency change. The full-solution Release build gate remains unresolved. Strict acceptance DoD remains **2/37 (5%)**.
