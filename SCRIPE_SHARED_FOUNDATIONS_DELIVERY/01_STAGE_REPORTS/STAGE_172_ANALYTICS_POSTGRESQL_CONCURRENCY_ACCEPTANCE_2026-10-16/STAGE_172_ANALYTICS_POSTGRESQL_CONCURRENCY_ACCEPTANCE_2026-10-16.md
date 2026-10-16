# Stage 172 — Analytics PostgreSQL concurrency acceptance

**Date:** 2026-10-16  
**Status:** PARTIAL — both documented benign Analytics unique races now have real PostgreSQL concurrency coverage; SQL Server/Oracle Analytics runtime and broader recovery behavior remain open.  
**Strict original DoD:** **2/37 (5%)**, unchanged.

## Progress snapshot

| Measure | Result |
|---|---:|
| Strict DoD gates passed | **2 / 37 — 5%** |
| Focused Analytics PostgreSQL acceptance | **2/2 passed** |
| Full Analytics Application Release suite | **27/27 passed** |
| PostgreSQL | **PASS**, local scratch `SCRIPE_SHARED_SF_API_TEST` |
| SQL Server / Oracle Analytics runtime | **NOT_RUN** |
| Party source changes | **None** |

## What was added

Added guarded `AnalyticsPostgreSqlAcceptanceTests` using the production `AnalyticsRecorder`, PostgreSQL Analytics context, module repositories, and unit of work. A test-only save interceptor waits until both independent contexts reach `SaveChangesAsync`, making the write races deterministic.

1. Same `(TenantId, IdempotencyKey)` concurrent emits return the same winner event ID and leave exactly one event and one daily projection count.
2. Same `(TenantId, EventName, BucketDateUtc)` concurrent events without idempotency keys produce one persisted event and projection; the losing event is atomically rolled back and returns the documented best-effort `Guid.Empty` result.

The fact guard accepts only loopback and exact database `SCRIPE_SHARED_SF_API_TEST`. Each fact applies Analytics migrations and removes its uniquely named synthetic event/projection rows in `finally`. Connection credentials are supplied through process memory from the configured local development endpoint retargeted to the approved scratch database; values are not logged.

File added:

- `SCRIPE-Backend/tests/Analytics.Application.Tests/Integration/AnalyticsPostgreSqlAcceptanceTests.cs`

No production schema, migration, package, Party code, or database connection setting changed.

## Verification

| Check | Command / environment | Result |
|---|---|---|
| Focused real PostgreSQL races | `dotnet test tests/Analytics.Application.Tests/Analytics.Application.Tests.csproj -c Release --filter "FullyQualifiedName~AnalyticsPostgreSqlAcceptanceTests"`; backend directory; SDK 11.0.100-rc.2, target `net10.0`; approved loopback scratch target | **PASS, exit 0:** 2 passed, 0 failed, 0 skipped; 2 seconds. |
| Full Analytics test project | `dotnet test tests/Analytics.Application.Tests/Analytics.Application.Tests.csproj -c Release --no-build`; same approved scratch target | **PASS, exit 0:** 27 passed, 0 failed, 0 skipped; 1 second. |

The focused command rebuilt Analytics Infrastructure and its test graph. Existing NETSDK1057 preview SDK and Pkcs NU1902/NU1903 advisories were present; there were no compile errors. The full-project run used those freshly built assemblies.

## Limits and next proof

- These PostgreSQL assertions verify the two exact expected constraints and event/projection atomicity on the real provider; they do not establish SQL Server/Oracle error-message parsing.
- The lost-response path after an unknown commit, cross-process analytics retries, event retention, and all other Analytics unique constraints remain outside these two races.
- Stage 171’s Analytics tests for an unrelated unique index and synthetic provider failures remain at E2; this stage supplies E3 only for the two PostgreSQL races.
- No overall reliability or provider acceptance gate is promoted. Strict DoD stays **2/37 (5%)**.
