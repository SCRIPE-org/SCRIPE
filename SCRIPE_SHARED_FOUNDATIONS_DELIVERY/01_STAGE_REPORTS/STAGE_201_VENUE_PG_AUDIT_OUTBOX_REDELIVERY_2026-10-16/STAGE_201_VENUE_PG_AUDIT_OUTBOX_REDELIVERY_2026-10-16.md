# Stage 201 — Venue PostgreSQL audit outbox redelivery

**Date:** 2026-10-16  
**Outcome:** The previously testhost-blocked Venue-to-central-audit PostgreSQL acceptance now passes **1/1** on the existing backend integration path.

| Measure | Result |
|---|---:|
| Strict overall DoD | **2 / 37 — 5%** (unchanged) |
| Venue → Identity PostgreSQL redelivery fact | ✅ 1 passed, 0 failed, 0 skipped |
| Runtime | ✅ Local PostgreSQL; the focused Stage 200 fact measured PostgreSQL 18.6 on this development server; this test did not print its version |
| Scratch databases | API `SCRIPE_SHARED_SF_API_FRESH_20261016_214926_TEST`; Venue `SCRIPE_SHARED_SF_VENUE_TEST` |
| Party source / migrations | No Party source edit. The API test fixture registered Party context types but its explicit migration sequence does not call PartyKernel migrations. |

## Behavior exercised

The existing `CommittedEntityAuditPostgreSqlTests.Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once` scenario runs the Venue `PostgreSqlVenueDbContext` with the real audit and transaction interceptors. It creates a synthetic `SchedulableResource`, persists its committed audit event in the Venue outbox, then simulates a publisher timeout after the central Identity audit transaction has committed. The first delivery remains retryable with `RetryCount = 1`, records only the safe error type, and does not disclose the synthetic sensitive sentinel. A second delivery succeeds and marks the outbox row processed; the test asserts exactly one central audit row exists for the entity. Cleanup deletes only the generated Venue resource/outbox rows and central audit event; the API test fixture's standard Respawn reset returns its dedicated API scratch data to baseline while retaining migration metadata.

The test uses two distinct disposable databases: the new API scratch allows the normal API test host to apply its configured module migrations from a clean database state, and the guarded Venue scratch is used for Venue migrations and persistence. The test fixture's migration sequence does not migrate PartyKernel. No Party tables, contracts, or source were modified by this stage.

## Execution and attempts

The API test project had just been rebuilt in Stage 200 after a bounded test-fixture correction. The focused invocation ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` with .NET SDK **10.0.400**:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal'
```

Both connection values were derived in memory from the development PostgreSQL configuration only after resolving its host addresses as loopback; database names were redirected to the test targets above. No credentials were printed or persisted.

| Attempt | Result | Interpretation |
|---|---|---|
| Existing `SCRIPE_SHARED_SF_API_TEST` plus the approved Venue target | Exit 1; failed before method assertions with `42P07: relation "audit_logs" already exists` in API host Identity migration. | Existing API scratch has a schema/migration-state collision. It was not reset; earlier module migrations in the same host sequence may have committed before Identity failed, so its complete post-attempt state is unverified. |
| New API scratch plus Venue target before its creation | Exit 1; API host migrations completed, then Venue connection failed with `3D000: database "SCRIPE_SHARED_SF_VENUE_TEST" does not exist`. | No Venue assertion ran. The approved target was verified absent and then created as a dedicated local scratch database. |
| New API scratch + created Venue scratch | **Exit 0; 1 passed, 0 failed, 0 skipped; 45s.** | Real PostgreSQL migrations, audit transaction, retry after ambiguous delivery, redelivery, deduplication, and cleanup all passed for this scenario. |

The new API scratch database was created through an in-memory Npgsql connection after loopback validation; the normal test host applied migrations. No data directories, existing database files, or active Party workspace were touched. The existing API scratch collision remains unresolved and should not be used for this fixture until it is reconciled or replaced under its disposable-test ownership.

## Limits

This is one real PostgreSQL E3 redelivery scenario. It does not prove Venue SQL Server or Oracle parity, cross-process distributed-lock behavior, concurrent duplicate delivery, all audit event types, or global outbox retention. It does not change the original acceptance matrix gate count; strict DoD remains **2/37 (5%)**. See Stage 200 for the separate PostgreSQL initializer test and Stage 199 for OrganizationCore SQL Server alignment.
