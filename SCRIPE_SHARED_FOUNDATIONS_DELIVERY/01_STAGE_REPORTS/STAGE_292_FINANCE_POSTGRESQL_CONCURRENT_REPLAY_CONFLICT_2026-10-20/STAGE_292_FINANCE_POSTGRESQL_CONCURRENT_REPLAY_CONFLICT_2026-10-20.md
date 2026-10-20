# Stage 292 — Finance PostgreSQL concurrent replay and payload conflict

**State:** COMPLETE for the existing RecordPayment same-key contention fact.

## Behavior verified

The test launches concurrent requests using one key and the same payload; both results succeed and exactly one is an idempotent replay. It then launches concurrent requests using another key and two different amounts; exactly one succeeds and the other returns `ErrorCodes.OperationConflict`. Persisted rows contain one winner for each operation key. A subsequent matching replay succeeds, while a subsequent changed-payload replay conflicts. The acceptance fact cleans both synthetic rows in `finally`.

## Ownership and database safety

Finance owns this mutation and its persistence contract. The guarded test requires exact database `SCRIPE_SHARED_SF_API_TEST` on a loopback host (or explicit development-host allowlist). The runner derived the connection in process from `src/Host/API/.env.development`, verified PostgreSQL provider/loopback, and overrode only the target database name. No connection string or credentials were emitted. `Database.MigrateAsync()` runs through the Finance EF context. The configured shared development database `SCRIPE_SHARED` was not contacted, and no Party source or migration was changed.

## Verification

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK **10.0.400**, test target `net10.0`.
- Exact command:

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~RecordPayment_ConcurrentReplayAndPayloadConflict_AreDurableAndAtomic' --logger 'console;verbosity=minimal'
  ```

- Result: exit **0**, **1 passed / 0 failed / 0 skipped**, duration **1 second**.
- PostgreSQL **18.6** was captured read-only on this exact scratch database during Stage 288 earlier on 2026-10-20; it was not re-queried for this invocation.
- No source, tests, migrations, Party-owned files, or Git state changed. The test ran after Stage 291 completed; no concurrent DB test remained active.

## Limits

This proves the listed Finance payment-key contention/replay behavior on PostgreSQL. It does not certify allocation/refund races, the last-quota-slot path, all module idempotency contracts, SQL Server/Oracle, or the overall shared foundation. Historical strict DoD remains **2/37**.
