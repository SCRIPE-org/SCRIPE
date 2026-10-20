# Stage 318 — Remove unused process-local idempotency store

**State:** PARTIAL (source cleanup and Core build verified; test-project verification blocked)  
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
| Core test-project build | NOT_VERIFIED — `dotnet build <Core.Application.Tests.csproj> -c Release --no-restore --nologo` exits 1 after `NU1900` vulnerability-feed timeout; 0 compiler errors were reported. A network-enabled retry did not return output within 150 seconds and was interrupted. No security gate was disabled and no package versions/lockfiles changed. |
| Focused `IdempotencyKeyTests` | NOT_RUN — `dotnet test ... --filter FullyQualifiedName~IdempotencyKeyTests` produced no output; a direct `dotnet vstest` retry against the pre-change `Core.Application.Tests.dll` (timestamp 2026-10-20) also produced no runner output and was interrupted after bounded polling. The assembly predates this cleanup, so it could not establish post-change test status in any case. No test pass is claimed. |
| Party isolation | No Party files or behavior changed. No Git metadata access was attempted. |

## Acceptance effect

This removes an unused process-local scaffold; it does not close durable idempotency, PostgreSQL transaction, concurrency, replay, or module-adopter gates. The existing module-owned PostgreSQL evidence remains the source for those guarantees. Historical strict DoD remains **2/37**.

## Remaining verification

Once the NuGet vulnerability feed is reachable, build the Core test project and run the focused `Core.Application.Tests` idempotency-key tests. Do not restore the removed store merely to make the in-memory-only tests green.
