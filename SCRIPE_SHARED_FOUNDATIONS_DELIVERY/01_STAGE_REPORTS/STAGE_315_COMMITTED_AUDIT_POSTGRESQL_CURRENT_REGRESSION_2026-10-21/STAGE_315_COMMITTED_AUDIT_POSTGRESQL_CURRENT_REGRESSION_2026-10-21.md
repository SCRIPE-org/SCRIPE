# Stage 315 — Current committed-audit PostgreSQL regression

**State:** COMPLETE for the two selected committed-audit delivery facts; broader reliability gates remain open.

**Scope:** Revalidate Core committed audit/outbox delivery after the owner-entity audit-redaction metadata changes in Stages 304/305. No production source, tests, migrations, Party files, or database reset changed.

**Tests:**

- `CommittedEntityAuditPostgreSqlTests.Outbox_processor_delivers_redelivered_committed_audit_once` — seeds two duplicate outbox envelopes for one committed audit event, executes the registered processor, and verifies both envelopes are processed and one central audit row persists.
- `CommittedEntityAuditPostgreSqlTests.Concurrent_committed_audit_delivery_with_same_event_id_persists_once` — forces concurrent initial lookups for the same event and verifies a single persisted audit row.

**Environment:** Stable .NET SDK 10.0.400, `net10.0`, exact guarded disposable loopback `SCRIPE_SHARED_SF_API_STAGE302_34346644_TEST`. The repaired `.env.development` value was parsed with Npgsql and only the database name changed in process. The test host independently enforced the approved loopback `SCRIPE_SHARED_SF_API_*_TEST` pattern. No reset or direct business-data manipulation occurred; test fixtures clean their own synthetic rows. PostgreSQL version was not emitted by this invocation.

**Command:**

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/API.IntegrationTests/API.IntegrationTests.csproj --configuration Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~Outbox_processor_delivers_redelivered_committed_audit_once|FullyQualifiedName~Concurrent_committed_audit_delivery_with_same_event_id_persists_once' --logger 'console;verbosity=minimal'
```

**Result:** Exit 0; **2 passed, 0 failed, 0 skipped**, 36 seconds. The existing API test host and its current compiled project graph ran the assertions against PostgreSQL.

**Limits:** This verifies only these two event-delivery/deduplication paths. It does not certify all audit transaction cases, inbox consumers, multi-host fencing, Redis, crash recovery, other providers, or complete `REL-01`/`LOCK-01`. No Party-owned code or data was touched.
