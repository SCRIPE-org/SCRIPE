# Stage 219 — Finance PostgreSQL commit acknowledgment loss and replay

**State:** PASS for one controlled post-save acknowledgment-loss scenario on the Finance payment handler and the current Finance test-project regression.

## Scope and behavior

Added one PostgreSQL acceptance fact to `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`. A test-only EF Core `SaveChangesInterceptor` throws once from `SavedChangesAsync` after Finance has completed its database save. The test requires that the handler surface the simulated failure, verifies the payment is already durable, retries the identical intent and idempotency key in a fresh context, asserts the result is marked as an idempotent replay and identifies the same payment, then verifies exactly one durable payment remains. The test removes only its generated tenant/key row in `finally`.

This is a focused commit/acknowledgment-loss analogue at the application persistence boundary. It does not simulate process termination, a network partition, an externally lost HTTP response, a database crash, or every uncertain-commit provider behavior. No production code, migration, contract, configuration, Party source, or other module was changed.

## Provider and safety boundary

The test connection was assembled in process from the API development configuration. The source was verified as loopback with catalog `SCRIPE_SHARED`; only the catalog was overridden to the test fixture's exact approved disposable `SCRIPE_SHARED_SF_API_TEST`. No connection values were printed or persisted. The configured development catalog was not targeted. The stage test output did not emit a PostgreSQL server version; Stage 218 separately observed PostgreSQL 18.6 on this same named scratch target.

## Verification

| Check | Command and environment | Result |
|---|---|---|
| Focused commit/acknowledgment-loss fact | `dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment' --logger 'console;verbosity=normal'`; .NET SDK 10.0.400; exact guarded PostgreSQL scratch | **PASS**, exit 0; 1 passed, 0 failed, 0 skipped; 2.4089 seconds. |
| Full Finance test project | `dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --disable-build-servers -m:1 --logger 'console;verbosity=minimal'`; same SDK and PostgreSQL scratch | **PASS**, exit 0; 48 passed, 0 failed, 6 skipped of 54; 3 seconds. All six skips are SQL Server LocalDB opt-in facts because that connection variable was not configured for this process. |
| Initial restricted-runner attempt | Same focused test, stable SDK, guarded scratch | **NOT_VERIFIED**, exit 1 after VSTest could not connect to testhost within 90 seconds. No assertion count was produced. The reported host exited; it was not terminated. A single approved local-runner rerun then passed. |

The project compilation completed successfully during the focused `dotnet test` invocation; the project build was not run as a separate command in this stage.

## Architecture and acceptance status

The test uses the Finance-owned handler, Finance PostgreSQL context, Finance repository and the existing payment key contract. It adds no shared persistence abstraction or cross-module dependency. Party source and runtime were not involved. This adds bounded E3 evidence for `IDEM-03`/`IDEM-04` response-loss recovery in Finance on PostgreSQL; those gates remain **PARTIAL** because module-wide operations, SQL Server/Oracle parity for this scenario, quota/audit/outbox coupling, HTTP transport loss and crash recovery are not covered. Strict original DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.

## Next bounded work

Continue with the next directly evidenced acceptance gap. SQL Server and Oracle statuses must remain separate from this PostgreSQL result; do not treat skipped facts or test compilation as provider runtime evidence.

## SQL Server follow-up boundary

The Finance SQL Server test opt-in was absent from the current process. Read-only `sqllocaldb info` confirmed the existing owner-only `ScripeSharedFoundationsFinance1` instance; it was started for the authorized scratch-test attempt. A PowerShell metadata probe using the test output's `Microsoft.Data.SqlClient` assembly failed at client construction with “not supported on this platform,” before opening a connection. Therefore no SQL Server database query, migration, or assertion ran in this stage. No MDF/LDF or Windows service configuration was changed. Stage 169's Finance SQL Server acceptance remains historical evidence for its six existing scenarios and does not cover this new acknowledgment-loss fact.
