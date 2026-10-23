# Stage 293 — Finance PostgreSQL refund concurrency

**State:** COMPLETE for the PostgreSQL refund replay/conflict fact.

## Behavior verified

`Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic` runs two concurrent requests with the same key and amount and asserts both succeed with exactly one replay. It then races changed amounts under another key and asserts exactly one succeeds while the other returns `OperationConflict`. Persisted state contains one refund per operation key, the winning refund amount is consistent, and payment allocated amount, invoice paid amount, and allocation total reconcile. The test seeds synthetic Finance rows and cleans them in `finally`.

## Ownership and safety

Finance owns refund persistence and replay semantics. The test guard requires exact `SCRIPE_SHARED_SF_API_TEST` on loopback (or explicitly allowlisted development host). The runner verified the effective provider is PostgreSQL, the configured host is loopback, and replaced only the database name in-process. No credentials or connection strings were printed. The test uses Finance EF migrations and normal Finance contexts; no Party-owned data, migration, or source was touched. `SCRIPE_SHARED` was not targeted.

## Verification

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK **10.0.400**, target `net10.0`.
- Exact command:

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic' --logger 'console;verbosity=minimal'
  ```

- Result: exit **0**, **1 passed / 1 skipped / 0 failed**. The pass is the PostgreSQL fact. The same-named SQL Server LocalDB fact was skipped because its target was not configured.
- PostgreSQL **18.6** was captured read-only on this exact scratch database in Stage 288 earlier on 2026-10-20; version was not re-queried here.
- No source, test, migration, Party-owned file, or Git state changed. The earlier Finance PostgreSQL test process had completed before this invocation.

## Limits

This proves the tested refund race/atomic balance behavior on PostgreSQL. It does not certify every refund/replay case, other providers, all Finance operations, or the enterprise-wide goal. Historical strict DoD remains **2/37**.
