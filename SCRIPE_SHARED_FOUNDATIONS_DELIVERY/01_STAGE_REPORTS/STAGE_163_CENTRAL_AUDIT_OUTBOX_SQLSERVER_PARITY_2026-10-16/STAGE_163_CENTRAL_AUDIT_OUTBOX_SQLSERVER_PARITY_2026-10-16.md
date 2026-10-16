# Stage 163 — SQL Server source outbox to central audit parity

**State:** IMPLEMENTED AND VERIFIED for the tested SQL Server LocalDB source-outbox path with the real PostgreSQL central audit receiver.

## Actual scope

The PostgreSQL acceptance previously proved Venue entity-change audit outbox delivery, receiver commit followed by simulated acknowledgment loss, retry, and one final central audit record. This stage applies that same acceptance contract to Venue's SQL Server LocalDB source context. No production implementation, schema, or migration changed in this stage.

## Test behavior and architecture

`CommittedEntityAuditPostgreSqlTests` now uses one generic provider helper for PostgreSQL and SQL Server Venue contexts. It creates a `SchedulableResource` through the real Venue EF context and audit/transaction interceptors, reads the resulting committed `EntityChangeAuditCommittedEvent`, and processes the source outbox with Core's actual `OutboxProcessorJob`. The publisher is the real API `IDomainEventPublisher`, backed by the real Identity PostgreSQL test host. A test wrapper throws a synthetic timeout after the central handler commits, simulating lost acknowledgment. The retry must mark the source message processed while the central audit table contains exactly one matching row. The unique synthetic resource, source outbox message, and central audit row are removed in `finally`.

This preserves ownership: Venue owns its source database and event; Identity owns central audit persistence; the Core outbox processor is the generic delivery mechanism. The test uses no Party tables or source, and adds no cross-module DbContext access to production code.

## Files

| File | Change | Scope |
|---|---|---|
| `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` | Extracts the existing PostgreSQL source test into a shared provider test helper, adds SQL Server Venue context creation and an exact LocalDB scratch guard, and adds the SQL Server source-outbox end-to-end fact. | Integration tests only. |

## PostgreSQL evidence

- Test: `Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once`.
- Command: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --no-build --disable-build-servers -m:1 --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal'`.
- SDK: stable **10.0.400**, target `net10.0`; command ran from a temporary SDK-pinned directory.
- Targets: exact approved loopback scratch databases `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_VENUE_TEST`; the connection string was held in process and not emitted.
- Result: **exit 0; 1 passed, 0 failed, 0 skipped; 40 seconds**.

## SQL Server evidence

- Test: `Venue_change_flows_through_its_sqlserver_outbox_to_central_audit_and_redelivers_once`.
- Command: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Venue_change_flows_through_its_sqlserver_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal'`.
- SDK: stable **10.0.400**, target `net10.0`; changed test code compiled in this invocation.
- Targets: SQL Server LocalDB source scratch `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` and PostgreSQL API/Identity scratch `SCRIPE_SHARED_SF_API_TEST`; integrated SQL Server authentication and guarded database names were validated. No credentials were emitted.
- Result: **exit 0; 1 passed, 0 failed, 0 skipped; 44 seconds**. Existing Pkcs/Xml package vulnerability advisories appeared during compilation.

## Limits and acceptance

The test verifies one Venue entity-change event kind and one real central audit receiver. It does not prove every module/source context, every consequential receiver, Oracle behavior, multiple competing workers, lease expiry/fencing, physical process-crash recovery, or atomic transactions across source and central databases. The expected delivery model remains at-least-once with receiver-side deduplication; no exactly-once external delivery claim is made.

This closes no broad gate by itself. `REL-01`, `SEC-02`, `DB-PG`, and `DB-SS` remain **PARTIAL**; Oracle remains unverified, and strict overall DoD remains **2/37 (5%)**.
