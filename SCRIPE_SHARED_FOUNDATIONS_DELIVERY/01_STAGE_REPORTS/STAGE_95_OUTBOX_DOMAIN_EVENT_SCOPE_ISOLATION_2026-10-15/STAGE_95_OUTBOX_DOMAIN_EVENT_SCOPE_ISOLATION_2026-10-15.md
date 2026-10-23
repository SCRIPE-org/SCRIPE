# Stage 95 — Isolate domain-event receiver scopes

**State:** Implemented; Release solution build and the focused PostgreSQL acceptance facts pass. Broader outbox worker guarantees remain partial.

**Problem verified:** `OutboxProcessorJob` previously obtained `IDomainEventPublisher` from the batch scope. If one domain-event receiver staged changes in a scoped `DbContext` and then failed, a later receiver in the same batch could reuse that context and persist the earlier failed delivery's tracked changes. This is a scope-lifetime leak across independently retried event deliveries.

**Change:** `OutboxProcessorJob.ProcessContextAsync` now creates a fresh DI scope for each domain event and resolves that event's publisher from that scope. Failed receiver state is disposed with its delivery scope; a subsequent delivery gets a clean scoped dependency graph. This retains existing source outbox retry behavior and does not claim distributed exactly-once effects.

**Regression evidence:** `FinancePostgreSqlAcceptanceTests.Domain_event_receiver_failure_does_not_leak_changes_to_the_next_delivery` seeds two events, makes the first receiver stage a synthetic outbox effect and fail, then lets the next receiver save. Against the guarded PostgreSQL scratch database, it asserts that only the successful delivery's effect persists, the failed source event remains retryable, and the successful event completes. It would expose the prior shared-scope tracker leak.

**Files changed:**

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs` — isolates each domain-event publisher and its scoped dependencies.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` — adds the scope-leak regression and strengthens Finance Inbox receipt assertions in the existing delivery/replay acceptance facts.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` — updates the reliability evidence with the newly executed facts.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` — records current stage and DoD status.

No Party source, test, migration, active Party worktree, or Party database was changed. The Core worker behavior is shared by all domain-event consumers; the full solution build compiles current module projects but does not prove each consumer's runtime behavior.

## Verification

Environment: Windows; .NET SDK 10.0.12. The PostgreSQL test runner read the API development configuration only in process, verified a loopback endpoint, replaced the database with the approved disposable name `SCRIPE_SHARED_SF_API_TEST`, and did not print or persist connection values. The tests applied their existing Finance migrations and cleaned their synthetic rows.

| Command | Working directory | Result |
|---|---|---|
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --verbosity quiet` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 0 errors, 18 warnings. Warnings include existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories. |
| `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 32 passed, 0 failed, 14 skipped, 46 total. PostgreSQL and SQL Server opt-in facts were skipped in this run. |
| Focused `dotnet test` with filter `MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet|Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice|Domain_event_receiver_failure_does_not_leak_changes_to_the_next_delivery`, `--no-build --no-restore -m:1` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 3 passed, 0 failed, 0 skipped. The three guarded PostgreSQL assertions executed against `SCRIPE_SHARED_SF_API_TEST`. |
| Full Finance Release rerun with PostgreSQL and SQL Server LocalDB opt-ins | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 46 passed, 0 failed, 0 skipped. This later run includes the full Finance PostgreSQL and SQL Server acceptance facts; the new Outbox scope-isolation fact is PostgreSQL-only. |

An initial attempt to launch the test runner failed before any database operation because the PowerShell script used reserved variable `$Host`; correcting the local script variable allowed the guarded run to complete. An earlier testhost timeout is historical setup evidence and was not repeated unchanged.

## Limits and acceptance status

This proves the three named Finance receiver and Outbox behaviors on the guarded PostgreSQL target, and confirms the broader current Finance suite on PostgreSQL and SQL Server LocalDB. It does not prove SQL Server or Oracle runtime parity for the new scope-isolation scenario, all domain-event consumer composition, cross-process lock fencing, process-crash recovery, or exactly-once external side effects. `REL-01` remains PARTIAL: the current-code PostgreSQL receipts and failed-delivery scope isolation now pass, while those broader worker/recovery gates remain open. Strict project DoD remains **2/37 (5%)**; no gate is promoted by this stage.

Docker and Redis were not used.
