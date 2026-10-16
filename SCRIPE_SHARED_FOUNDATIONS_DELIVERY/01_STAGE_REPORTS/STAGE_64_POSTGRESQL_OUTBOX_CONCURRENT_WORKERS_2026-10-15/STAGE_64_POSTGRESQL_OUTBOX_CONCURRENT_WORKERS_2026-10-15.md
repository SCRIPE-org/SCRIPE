# Stage 64 — Concurrent outbox invocations with PostgreSQL

**State:** COMPLETE for same-process overlapping workers against the Finance PostgreSQL context.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Actual stage scope and ownership

This closes a test-evidence gap in Stage 61. The test invokes the production Core outbox processor twice concurrently while the first dispatch is held in its publish callback, using Finance's owning PostgreSQL context and the existing in-memory lock provider. It does not claim cross-process or cross-host coordination.

## Files and behavior

- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`: adds `Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once`. The first worker loads a real PostgreSQL outbox row and blocks inside publication. A second invocation runs while the first holds the dispatch lease. The test verifies the second does not publish, releases the first, and verifies the row is processed once with retry count zero.
- No production source or schema change was made in this stage.

## Verification evidence

Commands ran from `D:\01_PROJECTS\SCRIPE`. The API development connection was parsed in-process, validated as loopback, and overridden to `SCRIPE_SHARED_SF_API_TEST`; the string was not printed. The PostgreSQL test seeds and deletes a synthetic domain event. PostgreSQL server version was not independently queried during this stage.

| Check | Command/result | Evidence |
|---|---|---|
| Concurrent worker PostgreSQL regression | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped; 1 second. |
| Full Finance test project | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 39 passed, 0 failed, 0 skipped; 2 seconds, PostgreSQL acceptance facts enabled. |

The focused checks ran outside the restricted test runner because its VSTest host could not connect in sandboxed runs. No Docker or Redis was used. SQL Server and Oracle were not exercised.

## Architecture and residual limits

The test exercises Core Infrastructure through a real Finance PostgreSQL context and does not bypass module persistence ownership. The lock provider is process-local `InMemoryDistributedLock`; the result proves overlapping invocations in one process only. Redis/multiple-host behavior, expiry during a long-running publish, fencing/stale owners, physical process crashes, and Inbox semantics remain unverified. `REL-01` remains PARTIAL; `LOCK-01` remains BLOCKED. No strict DoD gate is promoted.

## Next dependency

Continue the approved Stage 4 review of optional-module host composition, current handler idempotence, and outbox observability. Do not add an Inbox framework until an existing consequential consumer needs it and can own its persistence transaction.
