# Stage 76 — Finance PostgreSQL audit/outbox transaction integrity

**Date:** 2026-10-15  
**State:** PASS for the bounded Finance refund audit/outbox commit and rollback behavior on PostgreSQL; complete Finance provider suite passes.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Change

Added `Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation` to the opt-in PostgreSQL Finance acceptance suite. It uses the real `AuditableEntityInterceptor` and `AuditableEntityTransactionInterceptor` with a real PostgreSQL Finance context and the production refund handler. Within an explicit transaction it confirms the pending audit events are present, rolls back, then verifies the refund, payment/invoice balance changes, and matching audit outbox rows are all absent. A second transaction commits the same intent; fresh reads confirm one durable refund and three audit events for `RecordedPayment`, `CustomerInvoice`, and `PaymentRefund`, each carrying the expected tenant.

The Finance PostgreSQL acceptance collection is serialized because its tests share one scratch database and outbox processor. The concurrent outbox fixture now prioritizes its synthetic event and counts only the event identified by its stable serialized reservation ID. Its cleanup removes only audit outbox rows matching the generated tenant/payment/invoice IDs, then deletes its own synthetic business rows. These changes address test isolation; no production code, schema, Party source, API contract, or dependency changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`. PostgreSQL connection was read from the API development config in process, verified loopback, and redirected to the explicitly disposable `SCRIPE_SHARED_SF_API_TEST` database. SQL Server used guarded LocalDB and the exact disposable database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. No credentials or connection values were emitted.

| Check | Result |
|---|---|
| Focused PostgreSQL refund audit commit/rollback acceptance | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation' --logger 'console;verbosity=minimal'` — **exit 0; 1 passed, 0 failed, 0 skipped; 1 second**. |
| Focused PostgreSQL concurrent outbox acceptance | Same project/configuration with filter `FullyQualifiedName~Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once` — **exit 0; 1 passed, 0 failed, 0 skipped; 1 second**. |
| Full Finance Release suite, PostgreSQL + SQL Server LocalDB opt-ins | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` — **exit 0; 44 passed, 0 failed, 0 skipped; 5 seconds**. |

During test development, an early audit assertion selected only messages containing the payment ID and therefore counted two events instead of the three payment/invoice/refund events; the test query was corrected to select by both generated entity IDs. The first full run also exposed that the existing outbox concurrency fact counted unrelated pending synthetic messages in the shared DB; the fixture is now event-scoped and serialized. A test callback initially filtered on an event ID that was not a reliable discriminator after deserialization and timed out; it now uses the serialized reservation ID. Each issue was confined to test setup/assertions; the final focused and full runs above pass. Existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories remain.

## Acceptance effect and limits

This strengthens PostgreSQL evidence for `FIN-02`, `SEC-02`, and `REL-01`: Finance refund business effects and entity-change audit outbox rows share the owning transaction for the tested explicit commit/rollback path. These gates remain **PARTIAL**. This does not prove every Finance mutation, failed-save retry plus transaction interactions, physical process-crash recovery, outbox delivery/central Identity commit, inbox semantics, multi-host locking, Oracle behavior, or all module contexts. `DB-PG` remains partial at the goal scope, and SQL Server/Oracle parity for this audit path remains unverified. Strict DoD remains **2/37 (5%)**.
