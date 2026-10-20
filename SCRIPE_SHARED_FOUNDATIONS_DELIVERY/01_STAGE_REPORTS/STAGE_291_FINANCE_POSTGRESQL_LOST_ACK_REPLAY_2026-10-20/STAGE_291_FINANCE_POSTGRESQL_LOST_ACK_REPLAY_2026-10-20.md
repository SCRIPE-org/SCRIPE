# Stage 291 — Finance PostgreSQL lost-acknowledgment replay

**State:** COMPLETE for the single RecordPayment response-loss recovery fact.

## Scope and behavior

Run the existing Finance PostgreSQL acceptance fact `RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment` against the current approved scratch. The test's interceptor throws once after the payment commit. A verification context finds exactly one persisted payment with the expected amount. Retrying the same intent/key returns the same payment ID as an idempotent replay, and a final query confirms one row remains.

## Ownership and safety

Finance owns the command, persistence, migration and test fixture. The configured provider from `src/Host/API/.env.development` is PostgreSQL; the connection is scoped in-process to exact database `SCRIPE_SHARED_SF_API_TEST` on a verified loopback host. This exact target is required by `FinancePostgreSqlAcceptanceTests.RequireApprovedConnection`; the raw connection value was not output. The test invokes Finance EF migrations and removes its synthetic payment in `finally`. It does not target `SCRIPE_SHARED` or any Party-owned schema.

## Verification

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK **10.0.400**, target `net10.0`.
- Exact test command:

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment' --logger 'console;verbosity=minimal'
  ```

- Result: exit **0**, **1 passed / 0 failed / 0 skipped**, duration **1 second**.
- Existing `NU1900` vulnerability-feed timeout warnings were emitted for the test and TestCommon projects; compilation completed successfully.
- PostgreSQL version **18.6** was captured read-only on the same exact scratch database in Stage 288 earlier on 2026-10-20; it was not queried again in this invocation.
- No production source, test source, migration, Party-owned file, or Git state changed. This was one focused test, not a suite rerun.

## Limits

This fact proves response-loss replay for RecordPayment on PostgreSQL. It does not establish Finance-wide idempotency, every operation namespace, payment/refund concurrency, last-quota-slot behavior, other providers, or overall goal completion. Historical strict DoD remains **2/37**.
