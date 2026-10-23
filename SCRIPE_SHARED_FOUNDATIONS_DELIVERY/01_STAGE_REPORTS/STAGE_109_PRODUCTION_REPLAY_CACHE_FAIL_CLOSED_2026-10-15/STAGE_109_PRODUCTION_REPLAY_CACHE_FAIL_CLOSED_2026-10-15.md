# Stage 109 — Fail closed on process-local replay cache in production

**State:** PARTIAL — production cache-mode guard is implemented and unit-tested; Redis runtime/multi-host proof remains intentionally unrun.

## Actual scope and finding

`ReplayProtectionMiddleware` atomically claims mutation nonces through the existing `ICacheService.TryAddAsync`. The Redis implementation uses `StringSetAsync(..., When.NotExists)` with expiration. The in-memory implementation is atomic only inside one process. It also bounds tracked cache keys by evicting entries, so it cannot be relied on for durable replay prevention across API instances or under cache pressure. `Cache:Mode` defaults to `Memory`; the checked development and production env files currently declare `Memory`. This file inspection does not prove which configuration source wins in a deployed process.

Added a production startup guard in `SCRIPE-Backend/src/Host/API/Extensions/CoreServiceRegistration.cs`: production API registration now requires explicit `Cache:Mode=Redis`; other values (including absent/default Memory) throw before services are registered. Local development and tests retain the existing memory implementation. No Redis service was started and no environment file was edited.

Added `ProductionReplayCacheConfigurationTests.Production_rejects_process_local_cache_for_replay_protection` in `SCRIPE-Backend/tests/API.UnitTests/Configuration/ProductionReplayCacheConfigurationTests.cs`.

## Verification

- **Focused command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~ProductionReplayCacheConfigurationTests' --logger 'console;verbosity=minimal'`
- **Combined regression command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~ProductionReplayCacheConfigurationTests|FullyQualifiedName~ReplayProtectionMiddlewareAtomicNonceTests' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Result:** combined run exit 0; **3 passed, 0 failed, 0 skipped** (85 ms). Coverage includes production Memory rejection, out-of-range timestamps, and 32 concurrent requests sharing one nonce (one reaches the endpoint).
- **Build evidence:** the focused test build compiled the API project and its dependencies in Release. It reported existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11.
- **Initial runner issue:** a restricted-runner attempt timed out before connecting to testhost; the same compiled focused test passed under the local runner. The timeout produced no assertion result.
- **Database/providers:** no database, PostgreSQL, SQL Server, Oracle, Docker, or Redis was used; not applicable to this startup/unit slice.

## Architecture, safety, and limits

The policy is enforced at API host composition, where environment and provider selection are known, rather than by duplicating nonce claims or introducing a new cache abstraction. The guard is not Party-specific and did not modify Party source/tests. It intentionally makes production startup fail if the effective configuration is process-local. Because the checked `.env.production` file declares Memory, any deployment that uses that value must supply an approved distributed cache configuration before starting; runtime precedence and live Redis availability are not established here.

`SEC-01` remains PARTIAL. This does not prove Redis multi-instance atomicity, cache outage behavior beyond fail-closed startup selection, nonce cleanup/pressure behavior under a live cache, or all optional module host combinations. Docker and Redis remain unrun per owner instruction.

## Full API unit regression

- **Command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Runner/result:** local runner; exit 0; **226 passed, 0 failed, 0 skipped** (175 ms).
- **Scope:** complete API.UnitTests Release project after the shared API startup guard change. No database or Redis was used.
