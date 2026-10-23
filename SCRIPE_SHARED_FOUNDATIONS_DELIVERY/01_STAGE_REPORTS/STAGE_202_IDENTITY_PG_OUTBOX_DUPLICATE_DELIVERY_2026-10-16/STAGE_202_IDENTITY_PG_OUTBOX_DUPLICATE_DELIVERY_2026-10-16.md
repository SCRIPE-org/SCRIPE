# Stage 202 — Identity PostgreSQL duplicate outbox delivery

**Date:** 2026-10-16  
**Outcome:** The existing Identity outbox duplicate-delivery integration fact passes against the isolated API scratch database.

| Measure | Result |
|---|---:|
| Strict overall DoD | **2 / 37 — 5%** (unchanged) |
| Duplicate committed audit delivery | ✅ 1 passed, 0 failed, 0 skipped; 42s |
| Provider/database | ✅ PostgreSQL API scratch `SCRIPE_SHARED_SF_API_FRESH_20261016_214926_TEST` |
| Party source / migration | No Party source change; the fixture's explicit migration sequence excludes PartyKernel |

## Behavior verified

`CommittedEntityAuditPostgreSqlTests.Outbox_processor_delivers_redelivered_committed_audit_once` creates one committed audit event and writes two distinct Outbox messages carrying that same event identity. It executes the real `OutboxProcessorJob` with the Identity PostgreSQL context, then checks both messages are marked processed with no retries and that only one matching audit row exists. `BaseIntegrationTest` resets synthetic rows from the dedicated API test database after execution while preserving migration history.

This complements Stage 201's Venue-to-central-audit test, which exercises a failure after central commit followed by retry and exactly-once central audit persistence.

## Verification

The Release API integration assembly was built in Stage 200; this run reused it with `--no-build --no-restore`. The development PostgreSQL connection was parsed in memory, its resolved host addresses were required to be loopback, and the database was overridden to the exact scratch name above. No credentials or connection values were emitted.

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Outbox_processor_delivers_redelivered_committed_audit_once' --logger 'console;verbosity=minimal'
```

**Result:** exit **0**; **1 passed, 0 failed, 0 skipped**; 42 seconds.

## Limits

This is one PostgreSQL duplicate-delivery fact. It does not establish consumer-wide Inbox atomicity, cross-process locking, every module's audit mapping, SQL Server/Oracle parity, or full outbox retention and concurrency behavior. It closes no complete acceptance gate; strict DoD remains **2/37 (5%)**. The existing `SCRIPE_SHARED_SF_API_TEST` migration collision documented in Stage 201 remains unresolved; this test ran on the separate fresh API scratch.
