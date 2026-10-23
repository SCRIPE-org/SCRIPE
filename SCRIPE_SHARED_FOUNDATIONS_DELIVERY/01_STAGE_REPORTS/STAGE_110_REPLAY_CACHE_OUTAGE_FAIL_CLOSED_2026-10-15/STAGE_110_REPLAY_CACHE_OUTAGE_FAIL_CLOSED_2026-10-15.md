# Stage 110 — Fail closed when nonce cache claiming is unavailable

**State:** COMPLETE for API middleware behavior and unit verification; distributed cache runtime remains unverified.

## Actual change and behavior

Updated `SCRIPE-Backend/src/Host/API/Middleware/ReplayProtectionMiddleware.cs`. Previously, an `ICacheService.TryAddAsync` failure propagated to generic exception handling. It now logs the cache exception without logging the nonce or request path, returns a generic `503 REPLAY_PROTECTION_UNAVAILABLE`, and does not invoke the mutation endpoint. Request-abort cancellation still propagates rather than being rewritten as a cache outage.

Added `Cache_failure_returns_sanitized_unavailable_without_invoking_endpoint` and `Request_cancellation_during_nonce_claim_propagates_without_invoking_endpoint` to `SCRIPE-Backend/tests/API.UnitTests/Middleware/ReplayProtectionMiddlewareAtomicNonceTests.cs`. The test injects a failing cache double and verifies response status, sanitized body, and zero endpoint invocations.

## Verification

- **Focused command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~ProductionReplayCacheConfigurationTests|FullyQualifiedName~ReplayProtectionMiddlewareAtomicNonceTests' --logger 'console;verbosity=minimal'`
- **Focused result:** exit 0; **5 passed, 0 failed, 0 skipped**.
- **Full command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'`
- **Full result:** exit 0; **228 passed, 0 failed, 0 skipped** (174 ms).
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; local runner.
- **Build:** focused run compiled API and API.UnitTests Release assemblies. Existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were reported.
- **Database/providers:** none used. Redis was not started; Docker was not used.

## Architecture and residual risk

This keeps atomic claim responsibility in the existing `ICacheService` contract and the HTTP fail-closed mapping in API middleware. No new abstraction or provider was added. The existing production guard is recorded in Stage 109. `SEC-01` remains PARTIAL because Redis multi-host atomicity, live cache outage behavior, and deployment configuration precedence have not been verified. No Party source changed. Strict owner DoD remains **2/37 (5%)**.

