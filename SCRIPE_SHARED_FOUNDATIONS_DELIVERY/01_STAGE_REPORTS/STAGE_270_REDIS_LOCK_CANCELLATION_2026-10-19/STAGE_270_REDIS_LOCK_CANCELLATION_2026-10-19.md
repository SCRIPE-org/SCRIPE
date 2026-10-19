# Stage 270 — Redis lock cancellation safety

**State:** COMPLETE for cancellation behavior that can be verified without a Redis server. Real Redis runtime and multi-instance behavior remain unverified and deferred.

## Actual stage scope

`RedisDistributedLock` accepted cancellation tokens but did not observe them around `LockTakeAsync`. A caller cancelled before acquisition could still issue a Redis command; cancellation during the command could return a live lock lease to the cancelled caller. `AcquireAsync` could also return a lease after its wait budget had elapsed if the in-flight Redis command responded late.

## Decision and ownership

The fix stays in Core.Infrastructure, which owns the provider adapter. It does not change lock keys, lease duration, provider selection, business-module persistence, or migration history. Because StackExchange.Redis `LockTakeAsync` has no cancellation-token overload, cancellation is observed before the call and immediately after it completes. If Redis reports success after cancellation, the adapter releases its own lock value before surfacing cancellation. The request cannot be interrupted while the Redis command is still in flight. `AcquireAsync` now measures its polling budget with a monotonic stopwatch, limits retry sleeps to the remaining time, and releases a lease returned after the deadline before throwing `TimeoutException`.

The `IDistributedLock` XML contract now describes lease behavior accurately: it does not promise exactly-once execution or fencing, and expired leases can permit overlap. No Redis server was started or contacted.

## Files and behavior

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Locking/RedisDistributedLock.cs` — cancellation-aware lock take and monotonic acquisition deadline.
- `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IDistributedLock.cs` — corrects lock guarantee, lease-limit and wait-budget documentation.
- `SCRIPE-Backend/tests/Core.Application.Tests/Locking/RedisDistributedLockTests.cs` — verifies pre-cancelled requests do not call Redis, cancellation during acquire releases a newly acquired lease, and a late lease is released when the wait budget expires.

Before the change, a pre-cancelled `TryAcquireAsync` could still call Redis, a successful response racing cancellation could leave an acquired lease undisposed, and a slow successful request could return after the `AcquireAsync` wait budget. Afterward, pre-cancellation exits before Redis; acquisitions completing after cancellation release their lease and throw cancellation; late acquisitions release their lease and throw timeout.

## Verification

Stable .NET SDK **10.0.400**; working directory `D:\01_PROJECTS\SCRIPE`.

| Command | Result |
|---|---|
| `dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test 'SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj' -c Release --no-restore -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'` | Exit 0; **360 passed, 0 failed, 0 skipped**; 1 second test duration. Includes all three `RedisDistributedLockTests`. Test project built successfully. Existing NU1902/NU1903 package advisories and EF1002 warnings were emitted. |
| `dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build 'SCRIPE-Backend/SCRIPE-Backend.slnx' -c Release --no-restore -m:1 /nr:false -p:UseSharedCompilation=false` | Exit 0; **46 warnings, 0 errors**; 83.39 seconds. Existing package vulnerability, EF1002, and migration-name warnings remain. |

## Limits and acceptance status

- Unit tests use NSubstitute for StackExchange.Redis interfaces; they do not certify real Redis command or multi-instance behavior.
- Cancellation cannot interrupt an already in-flight Redis call; it is handled after the call returns. Redis failure-mode tests remain deferred per owner instruction.
- Lease expiry still has no renewal/fencing mechanism; downstream effects must remain idempotent or use storage-level concurrency controls.
- No database, migration, dependency, Party source, or Party-owned test changed. No strict acceptance gate is promoted; historical DoD remains **2/37**.
