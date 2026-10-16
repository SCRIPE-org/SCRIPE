# Stage 37 — Cache Provider Fail-Closed Configuration

**State:** COMPLETE for explicit Redis-mode misconfiguration; multi-instance provider policy and live Redis remain unverified.

**Actual stage scope:** Prevent `Cache:Mode=Redis` with an empty connection setting from silently selecting the process-local memory cache.

**Decisions and ownership:** Core Infrastructure owns cache implementation selection. Redis remains optional for local monolith mode, and no Redis server was started or contacted. Explicitly selecting Redis now requires its connection configuration.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs`: throws during service registration if Redis mode is selected without a Redis connection, instead of registering `MemoryCacheService`.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Settings/CacheSettings.cs`: documents the required configuration behavior.
- `SCRIPE-Backend/tests/Core.Application.Tests/Services/CacheRegistrationTests.cs`: verifies the fail-closed registration behavior using synthetic in-memory configuration.

**Before → after behavior:** Before, an operator could select Redis for cross-process nonce claims but omit the connection and receive a process-local cache without an error. After, startup registration fails clearly; it cannot silently claim distributed cache semantics while using memory.

**Production adopter / module impact:** Shared Core Infrastructure DI; no module persistence, API, or Party code changed. Existing explicit Memory configuration remains unaffected.

**Security, architecture and Party compatibility:** This closes only the explicit Redis-mode downgrade path. A deployment that intentionally selects Memory still gets process-local semantics; deployment-specific enforcement of Redis for horizontally scaled roles remains open. Party source was untouched.

**PostgreSQL evidence:** Not applicable; no database was used.

**Other provider status:** Not applicable.

**Build and test evidence:**

- `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~CacheRegistrationTests" --logger "console;verbosity=normal"` — exit 0; build succeeded; 1 passed, 0 failed, 0 skipped. Six existing `CS8981` migration-name warnings from Integrations provider migrations; no errors.
- `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"` — exit 0; 305 passed, 0 failed, 0 skipped.
- No Redis or Docker runtime was used. Command results are in `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/05_EVIDENCE/stage37-cache-provider-fail-closed.log`.

**Known problems and unverified claims:** Redis SET NX behavior remains source/build evidence only. No live Redis host composition or two-instance replay was run. Memory remains an explicit supported choice and must not be used for cross-host replay guarantees.

**Acceptance IDs closed / still open:** No gate closed. `SEC-01` remains PARTIAL; strict DoD remains 2/37 (5%).

**Next stage dependencies and concrete owner actions:** Preserve the owner instruction to defer Redis runtime. Continue with independently executable frontend, module compatibility, and migration/source acceptance; do not claim multi-host nonce protection from Memory.
