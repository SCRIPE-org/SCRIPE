# Stage 313 — Current Finance PostgreSQL acceptance

**State:** COMPLETE for the named Finance PostgreSQL acceptance class; application development-config parsing remains unresolved.

**Actual scope:** Re-run the current Finance PostgreSQL integration facts against their exact approved disposable scratch after Stage 304/305 Finance audit metadata changes and Stage 312 testhost verification. No production source, tests, migrations, database history, or Party-owned files were changed.

**Execution:**

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- Stable .NET SDK: `10.0.400`; test target `net10.0`.
- Test class: `FinancePostgreSqlAcceptanceTests`.
- Exact target: guarded disposable loopback `SCRIPE_SHARED_SF_API_TEST`, matching the test class's `ApprovedDatabase` guard.
- The unmodified `.env.development` connection setting failed direct Npgsql parsing. In memory, its five standard field values were parsed, source host/database were verified as loopback / `SCRIPE_SHARED`, and an `NpgsqlConnectionStringBuilder` reconstructed the same values with only `Database` changed to the exact test-approved scratch. The integration test independently enforces loopback and exact database name. No connection value was logged or persisted; no connection was made to `SCRIPE_SHARED`.
- The acceptance class used its normal migration/application test infrastructure and fixture cleanup; no database reset or direct business-data manipulation was performed.
- PostgreSQL server version was not emitted by this test invocation.

Command:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --configuration Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

**Result:** Exit 0; **18 passed, 0 failed, 0 skipped**, duration 3 seconds. This is E3 evidence for the current Finance PostgreSQL acceptance class. It exercises the encoded payment/allocation/refund idempotency and concurrency conflicts, current-permission replay checks, acknowledgment-loss replay, transactional audit/outbox behavior, retry coalescing, and outbox/inbox delivery/recovery assertions in that class. The test assembly was built against current source during Stage 312; no source changed between that build and this no-build run.

**Configuration finding:** The dotenv value itself is not accepted by the current Npgsql parser, although each extracted field was accepted individually and the reconstructed guarded scratch connection passed. Therefore this stage verifies the module against PostgreSQL, but does **not** certify that the API can use the unmodified dotenv value at runtime. The actual effective host override/launch configuration requires a safe, value-redacted follow-up. No config file was modified.

**Other providers:** SQL Server/Oracle were not run by this class.  
**Party / architecture:** No Party-owned files, API contracts, or migrations changed. Finance remained the owner of its persistence context and migration set.  
**Acceptance:** Evidence improves the Finance PostgreSQL slice; historical strict DoD remains **2/37** pending full gate reconciliation.
