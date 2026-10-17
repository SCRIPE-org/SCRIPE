# Stage 204 — Venue PostgreSQL failed-save audit retry

**Date:** 2026-10-16  
**Scope:** Existing PostgreSQL acceptance tests only; no production-code changes.  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Target:** Loopback PostgreSQL, approved scratch `SCRIPE_SHARED_SF_VENUE_TEST`, search path `venue,public`.

## Result

Both focused PostgreSQL acceptance tests passed: **2 passed, 0 failed, 0 skipped**, exit code 0, duration 3 seconds.

`Failed_save_retry_coalesces_audit_to_the_latest_successful_snapshot` injects a one-time failure before persistence, confirms the audit outbox has no durable row after the failed save, changes the tracked entity, then successfully retries on the same context. It verifies the business row contains the final value; exactly one audit message exists; its EventId is the pending message ID; and the payload contains the final value but not the failed attempt's initial value.

`Failed_save_retry_after_explicit_transaction_commit_persists_one_audit_event` injects a failed save for one entity inside an explicit transaction, commits the successful entity and transaction, then retries the failed entity on the same context. It verifies both business rows persist and exactly one audit event exists for each entity, with the failed entity's original pending EventId retained.

## Verification evidence

Test source: `tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs:819` and `:893`.

Command, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests.Failed_save_retry_coalesces_audit_to_the_latest_successful_snapshot|FullyQualifiedName~VenuePostgreSqlAcceptanceTests.Failed_save_retry_after_explicit_transaction_commit_persists_one_audit_event' --logger 'console;verbosity=minimal'
```

The process-local test connection was sourced without printing it, host-resolved and constrained to loopback, then overridden to `SCRIPE_SHARED_SF_VENUE_TEST` with `venue,public` search path. Actual test output: `Passed! - Failed: 0, Passed: 2, Skipped: 0, Total: 2, Duration: 3 s`.

## Limits and status

These tests provide PostgreSQL runtime evidence for Venue audit coalescing after a failed `SaveChanges` and retry, including retry after explicit transaction commit. The injected failure is deterministic and occurs before the persistence operation; this does not prove recovery from an ambiguous network commit, cross-context retry, multiple-process delivery, SQL Server or Oracle semantics, or all module interceptors. Strict DoD remains **2/37 (5%)**; no broad audit/reliability/provider gate is promoted. No Party source or production code was modified.

