# Stage 171 — Analytics only degrades for its expected unique races

**Date:** 2026-10-16  
**Status:** PARTIAL — provider exception classification is covered with synthetic PostgreSQL provider exceptions; no real-provider Analytics acceptance is present or run.  
**Strict original DoD:** **2/37 (5%)**, unchanged.

## Progress snapshot

| Measure | Result |
|---|---:|
| Strict DoD gates passed | **2 / 37 — 5%** |
| Analytics Application Release suite | **25/25 passed** |
| PostgreSQL / SQL Server / Oracle runtime | **NOT_RUN for this Analytics path** |
| Party source changes | **None** |
| Enterprise ready | **No** |

## Verified issue and change

`AnalyticsRecorder.RecordAsync` previously treated an inner exception as a unique violation if its message contained `UNIQUE`, `duplicate`, or `unique constraint`. Its recovery contract documents only two benign collisions: the `(TenantId, IdempotencyKey)` event index and the `(TenantId, EventName, BucketDateUtc)` daily projection index. The text heuristic could therefore convert an unrelated unique-index invariant failure into a successful `Guid.Empty` telemetry drop.

The recorder now requires a provider-confirmed unique-violation code and one of the two expected Analytics index names. Provider names were read from the existing PostgreSQL, SQL Server, and Oracle migration histories. PostgreSQL uses `PostgresException.ConstraintName`; SQL Server and Oracle require the matching index identifier in the provider error message. Other unique errors do not enter `RecoverFromConcurrentWriteAsync` and continue to propagate.

The Analytics recorder tests now synthesize PostgreSQL unique exceptions with the exact expected constraint names for both benign races. The unrelated-unique regression now uses a genuine PostgreSQL unique error with a different constraint name and asserts that the exception propagates.

Files:

- `SCRIPE-Backend/src/Modules/Analytics/Analytics.Infrastructure/Recording/AnalyticsRecorder.cs`
- `SCRIPE-Backend/tests/Analytics.Application.Tests/Recording/AnalyticsRecorderTests.cs`

No schema, migration, package, Core, Party, or API contract changed.

## Verification

| Check | Command / environment | Result |
|---|---|---|
| Analytics Application Release tests | `dotnet test tests/Analytics.Application.Tests/Analytics.Application.Tests.csproj -c Release --no-restore`; backend directory; .NET SDK 11.0.100-rc.2, test target `net10.0` | **PASS, exit 0:** 25 passed, 0 failed, 0 skipped; duration 265 ms. This compiled Analytics Infrastructure and the test assembly. |
| Real-provider Analytics integration | No Analytics recorder provider acceptance test exists in the current test tree | **NOT_RUN.** This stage's exception simulation is E2 unit evidence, not E3 provider evidence. |

The build emitted SDK preview notice NETSDK1057 and existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories. No restore, database operation, or test-host retry was required.

## Limits and next proof

- Only the synthetic PostgreSQL exception path executed. SQL Server/Oracle message matching is based on existing migration/index names and code inspection, not runtime validation.
- A real-provider concurrency test should prove both expected benign races on PostgreSQL before promoting any Analytics reliability claim; provider parity remains open.
- The project continues to use intentional best-effort analytics semantics only for its two named races. This does not make arbitrary persistence failures safe to swallow.
- Strict DoD and all broad acceptance statuses remain unchanged at **2/37 (5%)**.
