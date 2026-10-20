# STAGE 287 — PostgreSQL Committed-Audit Outbox API Acceptance

**State:** COMPLETE for the selected full-host redelivery case.

**Actual stage scope:** Re-run the previously migration-blocked API-host case that delivers the same committed entity-audit event from two outbox messages and checks durable deduplication.

**Decisions and ownership:** Used the already initialized dedicated loopback scratch `SCRIPE_SHARED_SF_API_STAGE285_20261020_TEST`. No reset or new migration was needed. The test host applies the actual API composition; audit persistence remains in the configured Identity EF context and is not moved into Core-owned persistence.

**Before → after evidence:** Stage 278's initial full-host test attempt failed during Identity migration startup on the old `SCRIPE_SHARED_SF_API_TEST` due to an existing `audit_logs` relation. On the fresh API scratch, the full host starts and this acceptance reaches its assertions.

**Test:** `CommittedEntityAuditPostgreSqlTests.Outbox_processor_delivers_redelivered_committed_audit_once`.

- Seeds two Identity outbox rows with the same serialized `EntityChangeAuditCommittedEvent` and event ID.
- Runs the composed `OutboxProcessorJob` using the Identity PostgreSQL context registration.
- Asserts no processor failures, both messages processed with zero retries, and exactly one persisted audit row with expected entity/event fields.

**Verification command:** From `SCRIPE-Backend`, with `SCRIPE_API_TEST_POSTGRESQL` privately built from `.env.development` and the database overridden to the approved loopback scratch:

```powershell
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Outbox_processor_delivers_redelivered_committed_audit_once' --logger 'console;verbosity=minimal' -m:1
```

**Result:** Exit 0; 1 passed, 0 failed, 0 skipped; test duration 12 seconds. Actual HTTP host composition and PostgreSQL-backed Identity outbox/audit storage were used. PostgreSQL server version **18.6** was captured afterward from this exact database with a read-only session (`default_transaction_read_only=on`).

**Architecture/security/Party:** No production source, migration, schema, or Party-owned source changed. This verifies only duplicate delivery of one committed-audit event through the API host; it does not prove every audit commit/rollback path, all consumer failure modes, cross-provider runtime behavior, or exactly-once external effects.

**Acceptance:** Strengthens PostgreSQL outbox/audit delivery evidence. Broader `REL-01` remains partial; SQL Server/Oracle and other outbox/inbox paths remain separately scoped.
