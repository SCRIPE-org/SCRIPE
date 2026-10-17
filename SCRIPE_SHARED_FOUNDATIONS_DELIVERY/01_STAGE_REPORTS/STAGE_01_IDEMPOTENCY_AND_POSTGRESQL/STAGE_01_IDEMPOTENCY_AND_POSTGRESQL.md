# Stage 01 — Idempotency, Transaction Integrity, and PostgreSQL

**Status:** Meaningful module paths verified; platform-wide acceptance remains partial.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Current evidence

| Owner | Verified behavior | Evidence and limit |
|---|---|---|
| Finance | Payment, allocation, and refund same-key races recover a matching winner and conflict on changed payload; current permission is rechecked on replay; post-save acknowledgment loss recovers by replay; audit/outbox transaction and receiver redelivery facts exist; same key is isolated across payment/allocation operations. PostgreSQL context now tells the Core initializer to skip migration-owned Finance tables. | Stages 218/219/221/222/224/225. Expanded Finance PostgreSQL class passed **17/17** after Stage 225; Stage 224 focused fact passed **1/1**. Target: approved loopback scratch `SCRIPE_SHARED_SF_API_TEST`; PostgreSQL 18.6 was recorded in Stage 218 for that target. Stage 225 current output did not emit version. No full command-output archive was added. |
| CatalogPricing | Quote/snapshot create, replay, changed-payload conflict, tenant isolation, and same/different-payload concurrent capture are backed by durable module-owned state. | Stage 193 reports **126/126** with PostgreSQL and SQL Server LocalDB. This evidence predates the present stage; Oracle and full mutation matrix remain open. |
| Venue | Durable receipts, changed-payload conflict, first-use races, lifecycle transaction/rollback, and capacity behavior have provider-backed facts. | Stage 213 reports **563/563** across PostgreSQL and SQL Server LocalDB. SQL Server 1205 automatic retry remains unresolved; this does not establish all operations/quotas. |
| Frontend mutation intent | Stable business key is separate from per-attempt nonce for covered Venue and shared Axios flows. | Stage 223 full regression **2,610/2,610** includes relevant tests; exact production callers outside covered scope remain unverified. |

## Stage 224 acceptance

`FinancePostgreSqlAcceptanceTests.Same_key_is_isolated_across_payment_and_allocation_operation_namespaces` passed on the actual guarded PostgreSQL scratch. It uses the same tenant/key for distinct payment and allocation operations, retries each separately, and confirms one row per owning table plus consistent totals. The filtered `dotnet test` command exited **0** with **1 passed**; see the Stage 224 report for the exact command and target handling. No Party code was touched.

## Remaining acceptance

Do not claim a universal idempotency guarantee. Durable receipt retention/expiry, historical fingerprint compatibility, last-quota-slot replay, transient provider-error classification across all module operations, cancellation/tracker recovery across the full mutation matrix, and Oracle runtime behavior remain partial or unverified. Existing Core in-memory idempotency storage is process-local and is not a durable business receipt. Party Person receipt history and Party adoption remain Party-owned. Keep `IDEM-01..08`, `CAT-01`, `FIN-01/02`, `VEN-01/02`, `FRNT-01/02`, and `DB-PG` statuses as recorded in the acceptance ledger; this stage does not promote the strict 2/37 score.

## Additional isolated-branch verification — 2026-10-17

`dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~FinanceCommandHandlersTests"` ran in `C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-s1-2026-10-10\backend` on `codex/shared-foundations-s1-2026-10-10` at HEAD `d5fc2468b3393ff35d67cb2724342eb49dd89943`. Exit code **0**; **65 passed, 0 failed, 0 skipped** (543 ms). Windows SDK `11.0.100-rc.2.26504.105` executed the existing `net10.0` Release assembly. This is E2 unit evidence for Finance command-handler replay/authorization branches using test doubles. It is not PostgreSQL concurrency or persistence evidence; the existing Release assembly dated 2026-10-14 was used without rebuilding.
