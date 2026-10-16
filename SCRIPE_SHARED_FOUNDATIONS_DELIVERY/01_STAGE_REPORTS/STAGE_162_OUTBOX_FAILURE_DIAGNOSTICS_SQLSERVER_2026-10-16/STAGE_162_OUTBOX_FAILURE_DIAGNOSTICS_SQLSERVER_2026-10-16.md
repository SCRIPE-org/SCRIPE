# Stage 162 — Outbox failure diagnostics on SQL Server

**State:** IMPLEMENTED AND VERIFIED for the bounded SQL Server LocalDB failure-diagnostic behavior. This does not close the broader outbox or three-provider reliability gate.

## Change

Added a SQL Server LocalDB acceptance fact to the existing Venue provider test suite. It persists a synthetic domain event to the Venue outbox, runs the shared Core `OutboxProcessorJob` against the real SQL Server context, and injects a failure containing a unique sensitive sentinel. The test verifies the source row remains retryable with `RetryCount == 1`, `Error == "TimeoutException"`, no sentinel in stored diagnostics or captured log entries, and no exception object supplied to logging. The test removes only its unique outbox row in `finally`.

The fake publisher returns a faulted task, matching the production asynchronous publisher contract. An initial test attempt used a synchronous throw, which reflection wrapped as `TargetInvocationException`; that test-model mismatch was corrected before the passing run. The first attempt did not indicate a production data leak.

## Files and ownership

| File | Owner | Behavior changed | Compatibility |
|---|---|---|---|
| `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` | Venue provider acceptance; exercises Core-owned outbox code | Adds SQL Server persistence/logging assertions for the redaction behavior. | Test-only. No Party files, production behavior, schema, API contract, or provider configuration changed in this stage. |

## Verification

- Command: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Outbox_failure_diagnostics_do_not_persist_or_log_exception_payloads' --logger 'console;verbosity=minimal'`.
- Working directory: a temporary directory containing an SDK selection `global.json`; project path is absolute. The test source remains in the SCRIPE repository.
- Runtime and provider: stable .NET SDK **10.0.400**, target `net10.0`, SQL Server LocalDB with integrated authentication and exact database guard `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`.
- Passing result: **exit 0; 1 passed, 0 failed, 0 skipped; 1 second**. Build compiled the test and referenced Core/Venue projects. Existing Pkcs advisories were emitted; no new compiler error remained.
- Full current Venue Release regression: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --no-build --disable-build-servers -m:1 --logger 'console;verbosity=minimal'` under SDK 10.0.400 with guarded PostgreSQL and SQL Server LocalDB enabled. Result: **exit 0; 559 passed, 0 failed, 0 skipped; 10 seconds**. This is module-suite regression evidence, not an Oracle run.
- Cross-module Finance Release regression after the shared Core change: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --no-build --disable-build-servers -m:1 --logger 'console;verbosity=minimal'` under SDK 10.0.400 with guarded API PostgreSQL and Finance SQL Server LocalDB enabled. Result: **exit 0; 50 passed, 0 failed, 0 skipped; 14 seconds**. This is regression evidence across a second consumer, not a new Finance acceptance claim.
- CatalogPricing adopter regression after the shared Core change: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --no-build --disable-build-servers -m:1 --logger 'console;verbosity=minimal'` under SDK 10.0.400 with guarded CatalogPricing PostgreSQL and SQL Server LocalDB enabled. Result: **exit 0; 125 passed, 0 failed, 0 skipped; 9 seconds**. This is regression evidence across another existing adopter, not a new CatalogPricing idempotency closure.
- Initial test-model attempt: **exit 1; 1 failed**, because the synchronous fake produced `TargetInvocationException` rather than the expected asynchronous `TimeoutException`. Corrected the fake to return a faulted `Task` and reran; only the corrected run counts as passing evidence.
- Evidence grade: **E3 for this bounded SQL Server LocalDB behavior**. It does not test central audit receiver redelivery on SQL Server, PostgreSQL remains separately covered by Stage 161, and Oracle remains unverified.

## Limits and acceptance

Together with Stage 161, failure redaction has focused real-provider evidence on PostgreSQL and SQL Server LocalDB, and the current Venue Release suite passes with both providers. The receiver-commit/lost-ack exactly-once audit assertion is PostgreSQL-only. Oracle, multi-worker lease expiry/fencing, crash recovery, cross-database atomicity, and full production outbox reliability are still open. `REL-01`, `SEC-02`, `DB-SS`, and broader provider gates remain PARTIAL; strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.
