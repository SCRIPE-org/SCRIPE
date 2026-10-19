# Stage 246 — Finance PostgreSQL idempotency and replay authorization acceptance

**State:** PARTIAL — all 17 pre-existing methods in the Finance PostgreSQL acceptance class and 30 focused Finance handler unit tests passed. Stage 247 adds and passes an eighteenth paging fact. This is not full Finance release acceptance.

## Verified behavior

Finance PostgreSQL acceptance tests ran against the fixture-approved loopback scratch database `SCRIPE_SHARED_SF_API_TEST`:

- `FinancePostgreSqlAcceptanceTests.RecordPayment_ConcurrentReplayAndPayloadConflict_AreDurableAndAtomic`: concurrent equal-payload requests under one key, changed-payload conflict, durable row counts, and subsequent replay/conflict. **Passed.**
- `FinancePostgreSqlAcceptanceTests.AllocatePayment_ConcurrentSameKeyRecoversMatchingWinnerAndConflictsOnChangedPayload`: concurrent allocation winner/replay and changed-payload conflict. **Passed.**
- `FinancePostgreSqlAcceptanceTests.Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic`: concurrent refund winner/replay and changed-payload conflict. **Passed.**

Combined VSTest result: **2 passed, 0 failed, 1 skipped**, exit **0**, duration 1 second. The skip was the SQL Server acceptance class's similarly named refund test; it is not a PostgreSQL test failure. No PostgreSQL engine version was emitted by these tests.

Three more PostgreSQL replay-authorization tests passed on the same guarded target:

- `FinancePostgreSqlAcceptanceTests.RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`
- `FinancePostgreSqlAcceptanceTests.AllocatePayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`
- `FinancePostgreSqlAcceptanceTests.RefundPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`

They exercise permission revocation/current-authority checks and verify replay does not expose a stored result after permission is denied. Combined VSTest result: **3 passed, 0 failed, 1 skipped**, exit **0**, duration 1 second. The skipped test was the similarly named SQL Server record-payment case. The first authorization invocation did not run tests because VSTest rejected the logger URI; the corrected invocation below passed.

Two audit transaction tests passed (**2/2**, exit **0**, duration 1 second): `Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation` verifies audit/outbox rows follow the Finance refund commit/rollback boundary, and `Failed_save_retry_coalesces_audit_snapshot_in_finance_context` verifies the approved failed-save retry coalescing behavior.

Three Finance PostgreSQL outbox tests passed (**3/3**, exit **0**, duration 1 second): `Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once`, `Outbox_processor_quarantines_poison_event_and_delivers_later_valid_event`, and `Outbox_processor_propagates_requested_cancellation_without_consuming_retry`. These verify concurrent batch ownership, poison-event isolation with later delivery, and cancellation without consuming retry state. Separately, Stage 245's API PostgreSQL scratch test for null-payload dead-lettering passed **1/1**; its API-host PartyKernel startup caveat remains in that report.

Six remaining facts then passed (**6/6**, exit **0**, duration 2 seconds): `MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet`, `Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice`, `Domain_event_receiver_failure_does_not_leak_changes_to_the_next_delivery`, `Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages`, `Same_key_is_isolated_across_payment_and_allocation_operation_namespaces`, and `RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment`.

Across the focused filters, **all 17 methods present at this stage's test source state in `FinancePostgreSqlAcceptanceTests` passed**, with 0 PostgreSQL failures. Two similarly named SQL Server tests were skipped because no SQL Server acceptance environment was supplied. Stage 247 subsequently added a paging regression fact; the class now has 18 methods, each with a passing PostgreSQL result across the two stages. This is not complete Finance release acceptance.

The test connection was derived in memory from the API development configuration with the database name overridden to the exact fixture allowlist target. The configured development database was not contacted, and no connection values were written to output or this report. The test performs `Database.MigrateAsync()` through the application EF context and uses per-test unique keys with cleanup in `finally`; no manual database commands were run.

## Exact test command

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\bin\Release\net10.0\Finance.Application.Tests.dll' '/TestCaseFilter:FullyQualifiedName~FinancePostgreSqlAcceptanceTests.RecordPayment_ConcurrentReplayAndPayloadConflict_AreDurableAndAtomic' '/Logger:console;verbosity=minimal'
```

The second command used the same VSTest assembly/logger and this filter:

```text
/TestCaseFilter:FullyQualifiedName~AllocatePayment_ConcurrentSameKeyRecoversMatchingWinnerAndConflictsOnChangedPayload|FullyQualifiedName~Refund_ConcurrentReplayAndChangedPayloadConflictAreDurableAndAtomic
```

The replay-authorization run used `/Logger:console` and this test filter:

```text
(FullyQualifiedName~RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult)|(FullyQualifiedName~AllocatePayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult)|(FullyQualifiedName~RefundPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult)
```

The audit transaction filter was:

```text
(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Failed_save_retry_coalesces_audit_snapshot_in_finance_context)
```

The outbox reliability filter was:

```text
(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Concurrent_outbox_invocations_dispatch_the_postgresql_batch_once)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Outbox_processor_quarantines_poison_event_and_delivers_later_valid_event)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Outbox_processor_propagates_requested_cancellation_without_consuming_retry)
```

The remaining six-fact filter was:

```text
(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Domain_event_receiver_failure_does_not_leak_changes_to_the_next_delivery)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.Same_key_is_isolated_across_payment_and_allocation_operation_namespaces)|(FullyQualifiedName~FinancePostgreSqlAcceptanceTests.RecordPayment_CommitAcknowledgmentLoss_ReplayReturnsTheSingleCommittedPayment)
```

For the test process only, `SCRIPE_API_TEST_POSTGRESQL` was set to the privately constructed connection for `SCRIPE_SHARED_SF_API_TEST`; `VSTEST_CONNECTION_TIMEOUT=180`. Neither value was retained in the user environment.

The first invocation exited 1 without a standard summary because the wrapper captured but suppressed diagnostics. A single diagnostic rerun under the same scratch-target guard emitted the full sanitized VSTest result above and passed. The first attempt is not counted as a test assertion failure.

## Scope and limitations

- These tests verify the current Finance PostgreSQL integration class, including payment/allocation/refund concurrency and replay. They do not execute the new `(18,4)` precision rejection cases against PostgreSQL; those handler cases pass in the focused Finance unit suite (**30/30**).
- The replay-authorization tests verify current authority for these three Finance operation replays. They do not replace endpoint-level PBAC/FLS or cross-tenant tests.
- Outbox facts above do not certify inbox consumer deduplication, multi-process worker behavior beyond the tested concurrent invocation, or every delivery failure mode.
- It does not cover Finance migration rollback, all inbox consumer deduplication paths, endpoint PBAC/FLS, cross-tenant isolation, or SQL Server/Oracle runtime certification.
- It does not report server version. PostgreSQL 18.6 remains historical environment evidence, not a version assertion from this run.
- The scratch database has prior integration-test history. No clean-database baseline or Party-isolation claim is made.
- Strict historical DoD remains **2/37**. No enterprise-readiness or overall completion claim is made.

## Disposition

This is fresh E3 evidence covering all 17 methods in the Finance PostgreSQL integration class, plus its focused Finance handler unit suite. Continue with only the missing release-critical Finance checks; preserve the scratch database and do not treat this as provider-wide certification.

## Git and commit status

No production source or test file changed in this acceptance stage; only this report and the existing acceptance ledger were updated. A single read-only status check could not traverse the backend submodule Git metadata: Git returned `fatal: cannot chdir to 'D:/01_PROJECTS/SCRIPE/.git/modules/SCRIPE-Backend': Permission denied` and `git status --porcelain=2 failed in submodule SCRIPE-Backend`. No staging or commit was attempted. This is a metadata access limitation, not a branch-isolation decision; no permission change or bypass was attempted.
