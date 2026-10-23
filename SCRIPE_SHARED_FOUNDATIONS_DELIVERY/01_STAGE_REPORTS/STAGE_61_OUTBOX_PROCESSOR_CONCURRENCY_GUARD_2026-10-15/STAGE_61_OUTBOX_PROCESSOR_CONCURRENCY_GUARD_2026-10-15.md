# Stage 61 — Outbox processor concurrency guard

**State:** COMPLETE for the bounded processor-level exclusion slice; platform reliability remains PARTIAL.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Actual stage scope and ownership

The outbox processor is owned by Core Infrastructure. Hangfire and Quartz can invoke `IAutoRegisteredJob` directly, outside the Native scheduler's outer job lock. The smallest shared fix is to use the existing `IDistributedLock` at the `OutboxProcessorJob` boundary. This adds no new persistence, abstraction, or module dependency.

## Files and behavior

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs`: acquires the shared `job:outbox-processor:dispatch-lock` lease before iterating registered contexts. A concurrent invocation that cannot acquire the lease logs and returns without querying or publishing. The code comment records that the existing lock has no renewal or fencing token; execution beyond its ten-minute lease can overlap a new owner.
- `SCRIPE-Backend/tests/API.IntegrationTests/BackgroundJobs/OutboxProcessorConcurrencyTests.cs`: blocks the first invocation at scope creation and asserts the concurrent invocation does not create a second scope.
- `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` and `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: constructor call sites supply the existing lock service.

## Verification evidence

All test commands were run from `D:\01_PROJECTS\SCRIPE`. Database strings were derived in-process from the API development configuration, restricted to loopback, and had only the database name overridden to the approved scratch targets; they were not printed.

| Check | Command/result | Evidence |
|---|---|---|
| API integration assembly compilation | `dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter "FullyQualifiedName~OutboxProcessorConcurrencyTests" --logger "console;verbosity=minimal"` compiled `API.IntegrationTests.dll`; the sandboxed run then exited 1 because VSTest could not connect to testhost after 90 seconds. | Compile output only; that invocation ran no assertions. |
| Processor overlap | `dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-build --no-restore -m:1 --filter "FullyQualifiedName~OutboxProcessorConcurrencyTests" --logger "console;verbosity=minimal"` | Exit 0; 1 passed, 0 failed, 0 skipped; 27 ms. Run outside the restricted test runner; no database or Docker. |
| Finance PostgreSQL receiver retry | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -m:1 --filter "FullyQualifiedName~Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice" --logger "console;verbosity=minimal"` | Exit 0; 1 passed, 0 failed, 0 skipped; 1 s, approved loopback `SCRIPE_SHARED_SF_API_TEST`. The existing real Finance receiver commits, simulates lost acknowledgment, retries, and verifies one invoice. |
| API/Identity and Venue committed audit | `dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-build --no-restore -m:1 --filter "FullyQualifiedName~CommittedEntityAuditPostgreSqlTests" --logger "console;verbosity=minimal"` | Exit 0; 2 passed, 0 failed, 0 skipped; 32 s, approved loopback `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_VENUE_TEST`. Covers duplicate committed-audit delivery and Venue mutation → Venue outbox → central Identity audit with lost acknowledgment and redelivery. |
| Finance test-project compilation | `dotnet build SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -m:1` | Exit 0; 0 errors, 7 warnings (existing package vulnerability and nullable warnings). |

The same VSTest-to-testhost failure occurred in sandboxed API Unit, API Integration, and Finance test runs. Running the required focused tests outside that restriction resolved it. The sandbox failures were not counted as test results.

## Architecture, security, and residual limits

The processor uses the existing Core lock abstraction, and DI already registers the same provider used by the Native scheduler. The test verifies process-local concurrent invocation with `InMemoryDistributedLock`; the PostgreSQL tests verify real module outbox and central audit behavior. No Party source or migration was changed.

This is a lease-based exclusion guard, not a fencing protocol. Redis/multi-host behavior, lease expiry during a long batch, physical process-crash recovery, poison-message handling, and inbox claim semantics remain unverified or deferred. Do not claim exactly-once delivery. `REL-01` remains PARTIAL; `LOCK-01` remains BLOCKED pending lease/fencing and stale-owner runtime evidence. No strict DoD gate is promoted.

## Next dependency

Continue with a bounded reliability slice that does not depend on Redis: verify and correct poison/dead-letter and cancellation behavior with actual test coverage. Keep multi-host lease/fencing claims open until a real shared lock provider can be exercised.
