# Stage 247 — Finance maximum-page overflow verification

**State:** VERIFIED for the targeted repository behavior on PostgreSQL; no overall acceptance gate is promoted.

## Change and reason

The Stage 243 Finance invoice/payment repository change computes paging offsets in 64-bit arithmetic and returns an empty item list when the offset is beyond the filtered total. Before this test, those changed paths had only build evidence. Added one PostgreSQL integration fact to `tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` that inserts one uniquely identified invoice and payment, requests `int.MaxValue` for both page and page size, and verifies both repositories return total count 1 with no rows. The test removes only those uniquely identified rows in `finally`.

No production code or schema changed in Stage 247. The existing Finance repository pagination implementation remains in `src/Modules/Finance/Finance.Infrastructure/Persistence/Repositories/CustomerInvoiceRepository.cs` and `RecordedPaymentRepository.cs`.

## Verification

Release build, working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build 'tests\Finance.Application.Tests\Finance.Application.Tests.csproj' -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal
```

Result: **exit 0, 0 warnings, 0 errors**.

PostgreSQL test, same working directory:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\bin\Release\net10.0\Finance.Application.Tests.dll' '/TestCaseFilter:FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Finance_list_repositories_handle_maximum_page_without_offset_overflow' '/Logger:console'
```

Result: **VSTest 18.7.0, exit 0, 1 passed, 0 failed, 0 skipped, 1 second**. The test connection was built privately from the backend development configuration with only the database name overridden to the exact fixture-approved loopback scratch `SCRIPE_SHARED_SF_API_TEST`; the configured development database was not contacted. The test calls EF `MigrateAsync`, uses only its unique test rows, and cleans them via the application EF context. No connection values were emitted. No PostgreSQL server version was printed.

The first attempt failed before repository execution because the test fixture sliced a generated invoice number to a length greater than the generated string. No seed write occurred. The fixture was corrected, the Release build rerun, and the final test passed.

## Limits

This verifies large-page behavior for these two Finance list repositories on the current PostgreSQL test setup. It does not certify SQL Server/Oracle runtime behavior, unrelated repository paging, clean-database migrations, or overall Finance readiness. The historical strict DoD remains **2/37**. Git status remains unavailable through the backend submodule metadata permission error recorded in Stage 246; no staging or commit was attempted.
