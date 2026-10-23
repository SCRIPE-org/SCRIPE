# Stage 62 — Outbox cancellation reliability

**State:** COMPLETE for requested-cancellation handling in the outbox processor.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Actual stage scope and ownership

Core Infrastructure owns `OutboxProcessorJob`. Shutdown cancellation must escape both the per-message retry handler and per-context error handler; otherwise a host can report a successful job completion after cancellation, and a canceled message can be treated like an ordinary failed delivery.

## Files and behavior

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs`: both catch boundaries now rethrow `OperationCanceledException` only when the supplied cancellation token has been canceled. Other exceptions retain existing retry/dead-letter behavior.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: adds a PostgreSQL regression that cancels from the event publisher and verifies cancellation propagates while the persisted outbox row remains pending with retry count zero and no error.

## Verification evidence

Tests ran from `D:\01_PROJECTS\SCRIPE`; the database connection came from the API development configuration, was validated as loopback, and was overridden in-process to `SCRIPE_SHARED_SF_API_TEST`. No connection string was printed. Tests use synthetic event data and delete it in `finally` blocks. PostgreSQL server version was not independently queried during this stage.

| Check | Command/result | Evidence |
|---|---|---|
| Defect reproduction before fix | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Outbox_processor_propagates_requested_cancellation_without_consuming_retry' --logger 'console;verbosity=minimal'` | Exit 1 as expected: `Assert.ThrowsAny()` reported no exception; test ran on the approved PostgreSQL scratch database. |
| Fixed cancellation regression | Same command after the Core change | Exit 0; 1 passed, 0 failed, 0 skipped; 1 second. Confirms propagation and unchanged pending/retry/error state in PostgreSQL. |
| Full Finance suite | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 37 passed, 0 failed, 0 skipped; 2 seconds, with PostgreSQL acceptance facts enabled. |

The test commands required execution outside the restricted runner because sandboxed VSTest could not connect to testhost. This stage did not run Redis, Docker, SQL Server, or Oracle.

## Architecture, security, and residual limits

The change preserves the module-owned outbox and existing Core lock contract. It adds no module persistence coupling and does not touch Party source. Requested cancellation now leaves an unprocessed message eligible for the next scheduled attempt instead of consuming retry budget. Non-cancellation `OperationCanceledException` remains an ordinary delivery failure unless the supplied token is canceled.

`REL-01` remains PARTIAL: multi-host lease expiry/fencing, physical process-crash recovery, poison-message evidence, inbox claims, and optional-host combinations are open. `LOCK-01` remains BLOCKED pending multi-host stale-owner and lease-expiry runtime evidence. No strict DoD gate is promoted.

## Next dependency

Continue with poison/dead-letter and optional-host behavior using the existing test seam; defer multi-host lock claims until a shared lock provider can be exercised safely.
