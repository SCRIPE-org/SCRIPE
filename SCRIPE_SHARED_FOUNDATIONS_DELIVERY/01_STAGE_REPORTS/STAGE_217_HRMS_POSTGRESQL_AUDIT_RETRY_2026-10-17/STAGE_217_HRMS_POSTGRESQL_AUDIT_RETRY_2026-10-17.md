# STAGE 217 — HRMS PostgreSQL audit retry acceptance

**State:** COMPLETE for this focused acceptance scenario.  
**Actual stage scope:** Verify that a failed pre-write `SaveChanges` and same-context retry in the HRMS-owned `PostgreSqlHrmsDbContext` commit the latest business snapshot with one durable entity-change audit event.

## Decisions and ownership

The test lives in `Hrms.Application.Tests` and uses only the HRMS context/migrations and the existing Core audit/outbox components. HRMS owns the `StaffMember`; Core owns the interceptor/event contract; Identity remains the central audit receiver. No production implementation or Party source, tests, migrations, database, or policy changed. The existing `SCRIPE_SHARED_SF_API_TEST` is used as a disposable loopback PostgreSQL test database; only the HRMS schema is migrated by this test.

## Files and real code changes

`SCRIPE-Backend/tests/Hrms.Application.Tests/Persistence/HrmsPostgreSqlAuditAcceptanceTests.cs` adds `HrmsPostgreSqlAuditAcceptanceTests.Failed_save_retry_coalesces_the_committed_audit_snapshot_in_hrms_context`.

Before this test, this module context had no recorded real-provider failed-save retry assertion. The test now uses a one-shot `SaveChangesInterceptor` to fail before the initial `StaffMember` insert, updates the same tracked entity and retries, then reads the persisted entity and HRMS outbox from a separate context. It asserts one matching `EntityChangeAuditCommittedEvent`, matching EventId/outbox ID, `Create` semantics, the committed surname in the audit snapshot, and absence of the failed-attempt surname. It provisions only the HRMS outbox table through the existing `OutboxTableInitializer` and removes only its synthetic event/entity in `finally`.

## Security, architecture and Party compatibility

The test respects module ownership and does not add a cross-module repository, DbContext dependency, or new production abstraction. Its connection guard requires loopback and the exact approved test database `SCRIPE_SHARED_SF_API_TEST`; the test process receives a database-name-only override, and no connection value is output. It does not start the API host or run Party migrations. Party remains untouched.

## PostgreSQL evidence

- Server: **PostgreSQL 18.6**, emitted by the focused test.
- Database classification: existing disposable local loopback test database `SCRIPE_SHARED_SF_API_TEST`; the configured development database `SCRIPE_SHARED` was not used.
- Command: `dotnet test <Hrms.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~Failed_save_retry_coalesces_the_committed_audit_snapshot_in_hrms_context' --logger 'console;verbosity=detailed' --disable-build-servers -m:1`
- Working directory: temporary system-TEMP directory pinned to .NET SDK 10.0.400; the directory was removed after completion.
- Result: **exit 0; 1 passed, 0 failed, 0 skipped; 3.1078 seconds**. The output included `postgresql_server_version=18.6`.
- Build: `dotnet build <Hrms.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 -v:minimal`; **exit 0; 0 warnings, 0 errors; 42.70 seconds**, .NET SDK 10.0.400.

## Other providers

SQL Server: **NOT_RUN for HRMS audit retry**. Oracle: **NOT_RUN**. This focused stage does not imply portability or runtime compatibility for those providers. OrganizationCore has separate PostgreSQL and SQL Server LocalDB retry facts in Stage 216; that does not substitute for HRMS provider tests.

## Known problems and unverified claims

This one test verifies the HRMS context’s pre-write failure and same-context retry path only. It does not exercise explicit outer-transaction rollback, database commit with lost acknowledgment, competing writers, worker delivery/re-delivery, SQL Server, Oracle, optional-host composition, or Party. The test queries only synthetic rows but materializes audit event rows in the isolated test database before filtering by the generated entity ID; this is bounded to this acceptance database, not a production query pattern.

## Acceptance status

`SEC-02`: additional HRMS E3 scenario verified; overall gate remains **PARTIAL**. `DB-PG`: additional module-context evidence; overall gate remains **PARTIAL**. Party runtime behavior remains **UNVERIFIED** by design/ownership. Strict original DoD remains **2/37 (5%)**; this scenario does not close a full top-level gate.

## Next stage dependency

Continue the original acceptance matrix with the next highest-value open integrity/security item. Do not change the shared audit policy or Party code without a separately accepted owner decision.

