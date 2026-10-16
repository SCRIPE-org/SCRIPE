# STAGE 33 — Atomic Replay-Nonce Claim

**State:** PARTIAL — implementation and in-process concurrency verified; live Redis multi-host behavior remains unverified.

**Actual stage scope:** Close the demonstrated race in authenticated mutation replay protection, where concurrent requests could both pass a cache read before either stored the nonce.

**Decisions and ownership:** Reused Core's existing `ICacheService` contract and its current Redis and in-memory providers. No new nonce subsystem or persistence layer was introduced. The contract now has `TryAddAsync`, with atomic semantics in each provider's scope.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Abstractions/ICacheService.cs` — adds the generic atomic add contract.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Services/RedisCacheService.cs` — implements it with Redis `StringSetAsync(..., When.NotExists)` and requested expiry.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Services/MemoryCacheService.cs` — implements it using 256 bounded lock stripes around check-and-set; ordinary cache writes reuse a shared set helper.
- `SCRIPE-Backend/src/Host/API/Middleware/ReplayProtectionMiddleware.cs` — atomically claims `replay-nonce:{nonce}` before invoking the endpoint; losers receive the existing 409 replay response. Out-of-range Unix-millisecond timestamps now return `INVALID_TIMESTAMP` rather than throwing.
- `SCRIPE-Backend/tests/API.UnitTests/Middleware/ReplayProtectionMiddlewareAtomicNonceTests.cs` — sends 32 concurrent authenticated requests through the real in-memory provider and asserts exactly one reaches the endpoint while 31 receive 409; also verifies `long.MaxValue` timestamps return 400 without invoking the endpoint.

**Before → after behavior:** The middleware used `GetAsync` then `SetAsync`, which left a check/use race across concurrent requests. It now relies on one atomic claim. A winning nonce remains consumed even if the endpoint fails, preserving replay prevention; clients need a fresh per-attempt transport nonce for a retry while business idempotency remains a separate stable key.

**Production adopter / module impact:** Host middleware only. Core cache contract and both registered providers implement the operation. No Party source, test, migration, or database was changed.

**Security, architecture and Party compatibility:** Authenticated mutation requests now claim the nonce before downstream execution. The 10-minute TTL and endpoint behavior remain the same. Memory-cache atomicity is process-local; a multi-host production deployment must select Redis. Core DI still falls back to memory when Redis is not configured, so multi-host provider composition remains an operator/runtime acceptance gate. The full API unit suite passed, including existing Party API contract tests; PartyKernel source was untouched.

**PostgreSQL evidence:** NOT_APPLICABLE. This cache/middleware change has no database persistence.

**Other provider status:** Redis implementation compiles and explicitly uses Redis `SET NX` with expiry. No live Redis server or multi-host execution was run; Redis runtime acceptance remains NOT_RUN. In-memory provider was exercised under concurrent requests.

**Build and test evidence:** Working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

- `dotnet build src\Host\API\API.csproj --no-restore -c Debug --no-dependencies` — exit 0; 0 warnings, 0 errors.
- `dotnet build tests\API.UnitTests\API.UnitTests.csproj --no-restore -c Debug --no-dependencies` — exit 0; 0 warnings, 0 errors.
- `dotnet test tests\API.UnitTests\API.UnitTests.csproj --no-build --no-restore -c Debug --filter "FullyQualifiedName~ReplayProtectionMiddlewareAtomicNonceTests" --logger "console;verbosity=minimal"` — exit 0; 2 passed, 0 failed, 0 skipped.
- `dotnet test tests\API.UnitTests\API.UnitTests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"` — exit 0; 225 passed, 0 failed, 0 skipped.

Sanitized command summary: `../../05_EVIDENCE/stage33-atomic-replay-nonce.log`.

**Known problems and unverified claims:** The concurrency test proves the in-memory provider and middleware path, not Redis replication/failover or distributed deployment composition. If Redis is not configured in a multi-host deployment, the existing memory fallback does not provide cross-host replay protection. No claim of global multi-host anti-replay readiness is made.

A temporary NSubstitute probe for Redis adapter arguments failed because the mock did not match the multiplexer/database call; it was removed rather than treated as product failure or runtime proof. Redis behavior remains supported by the compiled `When.NotExists` implementation and is explicitly marked NOT_RUN against a live server. One loopback check found no listener on `127.0.0.1:6379`; Windows service inventory was denied by service-control permissions and was not retried.

**Acceptance IDs closed / still open:** `SEC-01` advanced from `BLOCKED` to `PARTIAL` (E2). A live Redis multi-host/composition test remains open. Strict overall DoD stays **2/37 (5%)**; this stage does not promote the gate to PASS.

**Next stage dependencies and concrete owner actions:** Run the middleware through a real Redis-backed host composition with two independent request processes sharing one cache; verify one concurrent claim wins and a repeated nonce is rejected. Ensure any multi-host production configuration requires Redis instead of silently using process-local memory.
