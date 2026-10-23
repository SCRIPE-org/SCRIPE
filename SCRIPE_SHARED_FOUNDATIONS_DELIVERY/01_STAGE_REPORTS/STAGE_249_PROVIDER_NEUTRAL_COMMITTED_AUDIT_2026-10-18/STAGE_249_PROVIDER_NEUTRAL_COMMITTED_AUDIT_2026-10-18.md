# Stage 249 — Provider-Neutral Committed Audit Delivery

**Date:** 2026-10-18  
**Scope:** Remove PostgreSQL-specific persistence from the central committed-entity-audit outbox consumer.  
**Acceptance ledger:** No original strict gate promoted; historical DoD remains **2/37**. No overall completion percentage is asserted.

## Change and behavior

Committed audit delivery previously selected PostgreSQL raw SQL (`ON CONFLICT DO NOTHING`) for one provider and EF persistence for others. It now uses the existing `IAuditDbContext` EF path for every provider: check the stable audit event ID without tenant filters, add and save the audit row, and on a concurrent `DbUpdateException`, verify the ID using a fresh scope. If the row exists, redelivery is treated as successful; otherwise the persistence error propagates so the source outbox can retry. This keeps the committed-delivery path provider-neutral while retaining its duplicate-delivery contract. The unrelated request-audit write path was not changed.

## Changed implementation

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Services/AuditService.cs` — removed the committed-event PostgreSQL SQL branch; retained stable-ID lookup, EF save, concurrent duplicate verification, and error propagation.

No migration, Party source, frontend source, database schema, or Git metadata was changed. No commit was created.

## Verification

Commands ran with .NET SDK **10.0.400**, Release, no restore, single MSBuild worker; the API integration test was configured only for the fixture-approved loopback scratch database `SCRIPE_SHARED_SF_API_TEST`. Connection values were not printed. PostgreSQL server version observed by the acceptance fixture: **18.6**.

| Command/check | Result |
|---|---|
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --filter 'FullyQualifiedName~Outbox_processor_delivers_redelivered_committed_audit_once' --logger 'console;verbosity=minimal'` | PASS, exit 0; 1 passed, 0 failed, 0 skipped; PostgreSQL 18.6 integration; 31 seconds test duration. |
| `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --filter 'FullyQualifiedName~CommittedEntityAuditDeliveryTests' --logger 'console;verbosity=minimal'` | PASS, exit 0; 1 passed, 0 failed, 0 skipped; SQLite unit coverage of stable-ID redelivery. |

Both builds emitted existing repository warnings, including package advisories and an EF1002 warning in an unrelated API integration test. No warning was introduced as an observed failure in this change. These checks do not certify SQL Server or Oracle runtime behavior.

## Limits and next closure work

- PostgreSQL-backed redelivery and SQLite behavior pass for this code path. SQL Server and Oracle execution remain unverified here.
- Finance migration history/queue ownership remains unresolved; do not apply the reviewed unsafe Finance migration set.
- Search multilingual profile changes from Stage 248 remain implemented and tested, but Party adoption remains handoff-only and requires Party owner integration.
- No Git status/diff was attempted because the repository metadata access limitation is already documented; source provenance/commit review remains unresolved.
- Strict historical DoD remains **2/37**. This stage adds evidence but does not close a complete enterprise acceptance gate.

## Completion dimensions

| Dimension | Stage result |
|---|---|
| Functional implementation | Provider-neutral committed-audit persistence path implemented and focused tests pass. |
| PostgreSQL release acceptance | Focused PostgreSQL 18.6 audit redelivery test passes; broader acceptance remains open. |
| SQL Server / Oracle compatibility | NOT CERTIFIED by this stage. |
| Deployment and operations | No deployment or operational configuration changed. |
| Party/Contacts adoption | No Party source changed; handoff remains pending owner adoption. |
