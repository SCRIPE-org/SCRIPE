# Stage 224 — Finance PostgreSQL Operation Namespace

**Date:** 2026-10-17  
**Result:** Passed on the approved Finance PostgreSQL scratch.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Change

Added `Same_key_is_isolated_across_payment_and_allocation_operation_namespaces` to `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs`. It uses one synthetic tenant and the same opaque key for two distinct Finance operations: recording a payment and allocating a different seeded payment to an invoice. It then retries each operation with its original payload and verifies that each operation replays its own durable result, exactly one row exists in each operation-owned table for that key, and the allocation/payment/invoice totals agree. Cleanup is scoped to the synthetic tenant and fixture IDs.

This verifies Finance's operation separation through its existing module-owned persistence tables. It does not assert a universal Core receipt system or prove all Finance commands use distinct operation namespaces.

## Verification

Command, from `D:\01_PROJECTS\SCRIPE`:

```powershell
dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Same_key_is_isolated_across_payment_and_allocation_operation_namespaces' --logger 'console;verbosity=normal'
```

**Exit 0; 1 passed, 0 failed; 2.3132 seconds test-run time.** The command compiled the changed test project and executed against the guarded loopback scratch `SCRIPE_SHARED_SF_API_TEST`, with the target catalog substituted in process from the configured local development connection. No credentials or connection value were printed. The focused test output did not emit PostgreSQL's version; Stage 218 previously recorded PostgreSQL 18.6 for this same named scratch target. The test's migration guard ran before the fixture and no migration was pending from Stage 222.

## Remaining Stage 1 gaps

This is a narrow additional `E3` Finance behavior, not enterprise idempotency certification. Retention/expiry, fingerprint evolution across durable receipts, quota-last-slot replay, transient failure classification across all operations, and operation/provider-wide atomicity remain partial or not run. See the acceptance ledger's `IDEM-01..08`, `FIN-01/02`, and `DB-PG` rows.
