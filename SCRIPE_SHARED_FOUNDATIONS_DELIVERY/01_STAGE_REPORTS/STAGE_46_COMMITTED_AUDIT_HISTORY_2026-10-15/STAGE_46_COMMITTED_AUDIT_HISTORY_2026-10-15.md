# STAGE 46 — Preserve committed audit history across successful saves

**State:** COMPLETE for this bounded correction; SEC-02 remains PARTIAL.  
**Date:** 2026-10-15

## Actual stage scope

Correct the Core audit interceptor behavior when one entity is saved more than once inside an explicit EF transaction. The owner-approved coalescing rule applies to failed-save retries; successful saves must remain represented after commit.

## Decisions and ownership

Audit capture remains in Core Infrastructure and module state remains in each owning DbContext. Failed `SaveChanges` attempts still discard their pending snapshot. Successful snapshots are held until the owning transaction commits; rollback discards them. No audit transport, persistence schema, or business policy was added.

## Files and real code changes

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs` — pending committed changes now use an ordered list. `RecordSuccessfulSave` appends each successful attempt; `WriteCommittedAuditLogsAsync` flushes them in order. `CurrentAttempt` remains keyed by entity reference so a failed attempt can be discarded independently.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/AuditableEntityInterceptorTransactionTests.cs` — added a regression for create then update of one entity inside a committed transaction.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` — extended the real PostgreSQL commit/rollback acceptance to perform two successful saves of one entity and assert ordered Create and Update audit events after commit.

## Before → after behavior

Before: a dictionary keyed by entity replaced an earlier successful audit event with a later successful save. A transaction that saved a new entity and then updated it committed only the Update audit record, omitting the Create event.

After: each successful save snapshot is appended. Failed attempts are still cleared from `CurrentAttempt`; transaction commit flushes the successful snapshots in order, while rollback discards them.

## Production adopter and compatibility

The shared interceptor is used by relational module contexts. Venue is the tested non-Party adopter. Party source was not changed; the Party audit redaction consumer tests passed against the shared interceptor. Other optional module compositions were not tested in this stage.

## Security and architecture

The fix preserves existing dependency direction and Core's infrastructure ownership of the interceptor. No direct cross-module persistence access or Party policy was introduced. Existing `[AuditRedacted]` behavior remained covered by Party consumer tests. Central audit delivery still occurs after commit and is best-effort, so this does not establish durable audit delivery.

## PostgreSQL evidence

- Target: `SCRIPE_SHARED_SF_VENUE_TEST`, a dedicated local test database on the PostgreSQL server selected by the API development configuration. The existing shared `SCRIPE_SHARED` database and Party databases were not used.
- Server version: **PostgreSQL 18.6**, confirmed with a read-only `SHOW server_version` query.
- Command: `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-restore --filter FullyQualifiedName~Audit_waits_for_explicit_transaction_commit_and_is_discarded_on_rollback --logger "console;verbosity=normal"`
- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Exit code: **0**; **1/1 passed**. The assertion covers two successful saves, ordered Create/Update events only after commit, and no added audit event for a rolled-back transaction. Venue migration initialization ran against this dedicated test database.

## Build and focused test evidence

- Red regression before the code fix: the focused test failed as expected with `Expected: 2; Actual: 1`.
- `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-restore --filter FullyQualifiedName~AuditableEntityInterceptorTransactionTests --logger "console;verbosity=normal"` — exit **0**, **2/2 passed** (includes the failed-save retry/coalescing test).
- `dotnet test tests\PartyKernel.Application.Tests\PartyKernel.Application.Tests.csproj --no-restore --filter FullyQualifiedName~PartyKernelAuditRedactionRelationalTests --logger "console;verbosity=normal"` — exit **0**, **2/2 passed**. Party was a read-only compatibility consumer.
- Full Finance module suite with PostgreSQL facts enabled: `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal"` — exit **0**, **36/36 passed**, 0 skipped, against local PostgreSQL 18.6 dedicated test database.
- Full Venue module suite with PostgreSQL facts enabled: `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal"` — exit **0**, **520/520 passed**, 0 skipped, against local PostgreSQL 18.6 dedicated test database.
- Stage 45 legacy-layout regression: `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore --filter FullyQualifiedName~Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages --logger "console;verbosity=normal"` — exit **0**, **1/1 passed** on PostgreSQL 18.6.
- Build emitted existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. This stage did not change dependencies.
- Docker and Redis were not run, per owner instruction. No raw console log or PostgreSQL data directory was created for this stage.

## Known problems and unverified claims

- Audit persistence still occurs after the business transaction using best-effort delivery. An audit-service failure can lose a committed audit record; durable retry/outbox delivery and cross-database failure handling remain unverified.
- The full Venue suite was not rerun after this change. The complete current Party suite and optional-module host matrix were not run.
- SQL Server and Oracle runtime behavior remains unverified.
- Stage 45's legacy outbox schema preservation test remains inconclusive and is not counted as a pass.

## Acceptance IDs

- **Improved, not closed:** `SEC-02`.
- **Unchanged:** strict DoD **2/37 (5%)**; `REL-01`, provider portability, Party search handoff, frontend release build, and remaining acceptance gates.

## Next stage dependencies and concrete work

Continue with a verified remaining integrity or search-security gap. Keep the existing focused audit regressions. Before claiming audit reliability complete, implement and verify durable delivery semantics approved by the owner; do not describe the current best-effort post-commit callback as durable.
