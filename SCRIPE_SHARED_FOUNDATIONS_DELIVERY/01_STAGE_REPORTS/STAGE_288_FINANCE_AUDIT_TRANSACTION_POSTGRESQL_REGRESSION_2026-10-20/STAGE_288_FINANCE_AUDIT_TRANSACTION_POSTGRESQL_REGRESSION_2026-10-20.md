# STAGE 288 — Finance Audit Transaction PostgreSQL Regression

**State:** COMPLETE for the two selected Finance PostgreSQL audit/rollback cases.

**Actual stage scope:** Re-verify Finance's failed-save audit snapshot retry and refund audit/outbox transaction behavior against its approved PostgreSQL scratch after the shared AuditService work.

**Tests and assertions:**

- `Failed_save_retry_coalesces_audit_snapshot_in_finance_context` verifies a first failed save does not leave a durable failed snapshot, the retry persists updated business state, and one pending audit outbox message keeps the same EventId while reflecting the successful retry snapshot.
- `Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation` verifies three audit messages are staged in a refund transaction, rollback removes both the refund and staged audit messages while restoring invoice/payment totals, and the commit path persists the mutation and audit messages together.

**Target and safety:** The test's own guard requires exact database `SCRIPE_SHARED_SF_API_TEST` and loopback host (or an explicitly allow-listed host). The runner privately derived the connection from API `.env.development`, validated loopback, overrode only the database name to the approved test scratch, and did not print connection details. Existing Finance test methods use EF migrations and remove their synthetic rows. PostgreSQL server version on this host was separately captured as 18.6 on the current local server.

**Command:** From `SCRIPE-Backend`, stable .NET SDK 10.0.400:

```powershell
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_finance_context|FullyQualifiedName~Refund_AuditOutboxCommitsAndRollsBackWithBusinessMutation' --logger 'console;verbosity=minimal'
```

**Result:** Exit 0; **2 passed, 0 failed**. One same-named SQL Server test was discovered and skipped because its SQL Server target was not configured (total reported by runner: 2 passed, 1 skipped). Test duration 2 seconds. Build emitted existing NU1900 vulnerability-feed timeout and EF1002 warnings; no build error occurred.

**Architecture/security/Party:** No production source, migration, Party source, or Git state changed. This verifies only the selected Finance transaction/audit paths; it is not full Finance acceptance, all outbox/inbox behavior, or cross-provider certification.

**Acceptance:** Supports PostgreSQL atomic-audit/retry evidence. Broader Finance idempotency and complete PostgreSQL release gates remain as recorded in prior acceptance reports.
