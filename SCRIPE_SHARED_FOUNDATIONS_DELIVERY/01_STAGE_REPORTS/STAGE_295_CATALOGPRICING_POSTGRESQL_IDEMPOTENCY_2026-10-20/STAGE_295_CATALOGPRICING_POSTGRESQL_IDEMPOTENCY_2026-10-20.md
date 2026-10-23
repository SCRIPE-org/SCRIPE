# Stage 295 — CatalogPricing PostgreSQL idempotency acceptance

**State:** COMPLETE for the two selected CatalogPricing quote/capture PostgreSQL facts.

## Behavior verified

1. `CalculateQuote_persists_replays_with_current_scope_and_recovers_same_and_changed_payload_races` verifies first quote creation, persisted replay with the same quote number/amount, replay under revoked scope returns `NotFound`, same-key/same-payload contention returns one winner and one replay with one quote number, and same-key/changed-payload contention returns one winner and one `OperationConflict`. It verifies three quote rows and three corresponding lines persist for the three operation keys.
2. `CapturePending_persists_atomically_replays_normalized_key_conflicts_changed_intent_and_serializes_race` verifies whitespace-trimmed key persistence, snapshot plus line creation, matching-key replay returns the same snapshot, changed intent conflicts, concurrent same-key capture returns one snapshot identity with one replay, and only the expected snapshots/lines persist.

Both tests seed synthetic CatalogPricing graphs and remove them in `finally`.

## Ownership and safety

CatalogPricing owns quotes, snapshots, repositories, and persistence. Each fact is guarded to exact loopback database `SCRIPE_SHARED_SF_CATALOG_TEST`. The runner read the effective PostgreSQL configuration privately from the API development environment, verified loopback, and replaced only the database name in-process. No credentials were emitted and `SCRIPE_SHARED` was not targeted. No Party-owned source, tests, or migrations changed.

## Verification

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK **10.0.400**, test assembly targets `net10.0`.
- Exact command:

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/CatalogPricing.Application.Tests/CatalogPricing.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~CalculateQuote_persists_replays_with_current_scope_and_recovers_same_and_changed_payload_races|FullyQualifiedName~CapturePending_persists_atomically_replays_normalized_key_conflicts_changed_intent_and_serializes_race' --logger 'console;verbosity=minimal'
  ```

- Result: exit **0**, **2 passed / 0 failed / 0 skipped**, duration **2 seconds**.
- PostgreSQL **18.6** was captured read-only on the same loopback server in Stage 288; it was not re-queried during this run.
- The compiled test assembly is from the immediately prior Stage 294 Release build of current Core/CatalogPricing/test dependencies. This invocation ran the two selected facts only.
- No source, test, migration, Party-owned file, or Git state changed.

## Other providers and limits

SQL Server and Oracle are not exercised by these two PostgreSQL facts. Historical CatalogPricing SQL Server LocalDB suite evidence is recorded in Stage 193; it does not certify the current whole provider matrix. This stage does not prove full CatalogPricing acceptance or overall goal completion. Historical strict DoD remains **2/37**.
