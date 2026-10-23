# Stage 318 — Remove unused process-local idempotency store

**State:** COMPLETE (source cleanup, Core build, and Core Application suite verified; this stage makes no claim of durable idempotency acceptance)  
**Date:** 2026-10-21

## Scope and decision

The Core `IIdempotencyStore`/`InMemoryIdempotencyStore` pair had no application or module consumers anywhere in the backend. Its only consumers were three tests of that same in-memory implementation. It provided process-local coalescing, not durable cross-process idempotency, and was not registered in production DI. Keeping it as a shared “foundation” overstated the actual module capability and created a parallel abstraction beside module-owned receipts.

Removed that unused scaffold and its self-referential tests. Retained `Core.Application.Idempotency.IdempotencyKey`, which has real Venue consumers; Finance, Venue, CatalogPricing and Entitlements keep their existing owning-module receipt/idempotency behavior unchanged.

## Files changed

- Deleted `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IIdempotencyStore.cs`.
- Deleted `SCRIPE-Backend/src/Core/Core.Application/Idempotency/InMemoryIdempotencyStore.cs`.
- Deleted `SCRIPE-Backend/tests/Core.Application.Tests/Idempotency/InMemoryIdempotencyStoreTests.cs`.

No persistence, API, migration, module handler, frontend, Party, or database behavior changed.

## Verification

| Check | Result |
|---|---|
| Production backend references | PASS (static) — `rg -n -S 'IIdempotencyStore|InMemoryIdempotencyStore' SCRIPE-Backend -g '!**/bin/**' -g '!**/obj/**'` returns no references. |
| Core Application build | PASS — stable SDK `10.0.400`; `dotnet build <Core.Application.csproj> -c Release --no-restore --nologo`; exit 0, 0 warnings, 0 errors. |
| Core test-project build and suite | PASS — `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false --nologo` under installed SDK `11.0.100-rc.2`: exit 0, **367 passed, 0 failed, 0 skipped**, target `net10.0`. A final stable SDK run under `10.0.400` also passed **367/367**, exit 0, Duration 2 seconds, using already compiled outputs and `--no-build` outside the restricted sandbox after two sandboxed testhost timeouts. The stable test command and exact result follow below. `NU1900` cached feed and existing CS0618/EF1002/migration-name warnings appeared during build; no packages or lockfiles changed. |
| Focused `IdempotencyKeyTests` | Included in current full Core.Application suite execution above; no separate filter run. The deleted in-memory-store self-tests were intentionally removed because they only tested the unused process-local implementation. |
| Party isolation | No Party files or behavior changed. No Git metadata access was attempted. |

### Final stable-SDK verification attempt — 2026-10-21

Command from `D:\\01_PROJECTS\\SCRIPE-Backend`:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'; $env:DOTNET_NOLOGO='1'; & 'C:\\Program Files\\dotnet\\dotnet.exe' exec 'C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll' test 'tests\\Core.Application.Tests\\Core.Application.Tests.csproj' --configuration Release --no-restore --no-logo -m:1 -p:NuGetAudit=false --logger 'console;verbosity=minimal'
```

The stable .NET SDK 10.0.400 compiled the referenced `net10.0` projects and started VSTest. The testhost connection timed out after 90 seconds; VSTest aborted with exit 1 and produced no assertion counts. A subsequent read-only process check found no remaining process for the reported testhost PID. This is **NOT_VERIFIED**, not a test assertion failure. The initial run was not immediately retried because the runner condition was unchanged.

One changed-condition retry used the already compiled outputs (`--no-build`) with the same stable SDK and test project in the restricted sandbox. VSTest again started but failed to connect to testhost after 90 seconds; exit 1, no assertions or counts. A read-only process check found no remaining testhost. The same no-build invocation was then run outside the restricted sandbox (no restore, database, or source changes):

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'; $env:DOTNET_NOLOGO='1'; & 'C:\\Program Files\\dotnet\\dotnet.exe' exec 'C:\\Program Files\\dotnet\\sdk\\10.0.400\\dotnet.dll' test 'tests\\Core.Application.Tests\\Core.Application.Tests.csproj' --configuration Release --no-build --no-restore --no-logo -m:1 -p:NuGetAudit=false --logger 'console;verbosity=minimal'
```

Working directory: `D:\\01_PROJECTS\\SCRIPE-Backend`. Result: **exit 0; 367 passed, 0 failed, 0 skipped; duration 2 seconds**. This closes stable-SDK unit execution for this test project; it does not verify database-backed acceptance.

## Acceptance effect

This removes an unused process-local scaffold; it does not close durable idempotency, PostgreSQL transaction, concurrency, replay, or module-adopter gates. The existing module-owned PostgreSQL evidence remains the source for those guarantees. Historical strict DoD remains **2/37**.

## Remaining verification

The Core.Application suite is verified under stable SDK 10.0.400 and SDK 11.0.100-rc.2, with target `net10.0`. Do not restore the removed store merely to make the in-memory-only tests green. Full solution build and database-backed acceptance are tracked separately.
