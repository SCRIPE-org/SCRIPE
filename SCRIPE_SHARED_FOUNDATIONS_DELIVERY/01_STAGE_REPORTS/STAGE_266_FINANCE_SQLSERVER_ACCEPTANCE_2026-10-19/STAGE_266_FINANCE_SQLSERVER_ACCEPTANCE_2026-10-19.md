# Stage 266 — Finance SQL Server acceptance

**Date:** 2026-10-19
**Status:** PASS for the current Finance SQL Server acceptance class.
**Scope:** Re-run the existing guarded Finance LocalDB tests after the earlier testhost startup failures and migration-source correction.

## Execution

- **Build:** Stable .NET SDK **10.0.400**, Release, `Finance.Application.Tests.csproj`, `--no-restore -m:1 /nr:false -p:UseSharedCompilation=false`.
- **Build result:** exit **0**, 0 errors, 13 existing EF1002 warnings from Core SQL construction/initialization paths.
- **Test command:**

  ```powershell
  dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test SCRIPE-Backend/tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinanceSqlServerAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'
  ```

- **Exit code:** **0**
- **Result:** **7 passed, 0 failed, 0 skipped**, 3 seconds; VSTest 18.10.0, .NET 10.0.13.
- **Target:** `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST`, LocalDB with integrated authentication. The connection was set only in process and not printed.

All seven acceptance facts call `Database.MigrateAsync()`. Coverage includes Finance outbox receiver isolation, repeated inbox delivery, concurrent payment replay/conflict, current authorization on replay, payment allocation concurrency, refund replay/conflict, and audit/outbox commit/rollback coupling. This is runtime evidence for those Finance LocalDB paths, not Oracle certification or proof of every Finance production path.

No application source, tests, migrations, dependencies, or lockfiles changed in this stage. The database was not reset. Oracle remains unverified, and the historical strict DoD remains **2/37**.
