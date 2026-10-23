# Stage 160 — Current Finance PostgreSQL acceptance and provider regression

**State:** COMPLETE for the current Finance test-project run against PostgreSQL and SQL Server LocalDB. Finance-wide idempotency, Oracle compatibility, and enterprise acceptance remain partial.

## Actual stage scope

Re-execute the current Finance PostgreSQL integration acceptance class and then the full Finance Release test project using the approved disposable PostgreSQL and SQL Server LocalDB databases. This validates current source rather than relying only on the earlier Stage 39/152 test counts. No code, migration, or configuration files were changed.

## Decisions and ownership

Finance remains the owner of payment, allocation, refund, receipt, and Finance persistence behavior. The tests use Finance-owned contexts and repositories. Existing unique-key and request-fingerprint semantics remain module-owned; no generic receipt service or cross-module persistence access was introduced. Party source and databases were not touched.

## Files and behavior

- Existing provider tests: `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`.
- `RecordPayment_ConcurrentReplayAndPayloadConflict_AreDurableAndAtomic` uses two independent PostgreSQL contexts and a `BothSavesBarrier` before save. Matching requests converge to two successful responses with one replay; changed amounts under one key produce one winner and one `OperationConflict`; persisted payments are checked, then matching replay and changed-payload conflict are rechecked.
- The PostgreSQL acceptance class also covers bounded allocation/refund races, audit retry, event delivery, and other existing Finance provider acceptance facts in that class.

## PostgreSQL evidence

- Target: guarded disposable `SCRIPE_SHARED_SF_API_TEST`, sourced from the development server connection only in-process with its database name overridden. The host was verified as loopback before invocation. No connection string or credential was emitted.
- Runtime: stable .NET SDK **10.0.400**, selected with a temporary `global.json` under the system temporary folder. The exact generated working-directory path was not retained.
- Focused provider command:

```powershell
dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

- Result: **exit 0; 12 passed, 0 failed, 0 skipped; 6 seconds**.
- Meaningful result for payment: same-key/same-amount concurrency returns two successes with one marked replay; same-key/different-amount concurrency returns exactly one success and one `OperationConflict`; one persisted record per key; matching replay succeeds and altered replay conflicts.

## Other providers and full module regression

- SQL Server target: guarded disposable LocalDB `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`, integrated security.
- Full project command:

```powershell
dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --logger 'console;verbosity=minimal'
```

- Result: **exit 0; 50 passed, 0 failed, 0 skipped; 8 seconds**, with PostgreSQL and SQL Server LocalDB facts enabled. This is test-project regression evidence, not a complete provider matrix.
- Both invocations compiled the project with zero compile errors. Existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11 appeared.
- Oracle: **NOT_RUN**. Docker and Redis were not used.

## Acceptance and limits

This run provides fresh E3 evidence for the tested Finance PostgreSQL facts and current Finance project tests on PostgreSQL plus SQL Server LocalDB. It does not establish Oracle behavior, full payment/allocation/refund rollback matrices, last-quota-slot semantics, real external side-effect atomicity, unknown commit recovery, physical crash recovery, or cross-module transaction guarantees.

`FIN-01`/`FIN-02`, `IDEM-03`, `DB-PG`, and `DB-SS` retain their existing acceptance dispositions unless their entire documented scope is met; this stage closes no platform-wide gate. Strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.
