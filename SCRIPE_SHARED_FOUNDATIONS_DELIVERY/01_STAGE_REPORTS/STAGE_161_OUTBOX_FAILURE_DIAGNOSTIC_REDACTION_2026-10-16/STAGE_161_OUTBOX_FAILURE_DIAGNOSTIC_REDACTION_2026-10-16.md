# Stage 161 — Outbox failure diagnostic redaction

**State:** IMPLEMENTED AND FOCUSED-TESTED on the PostgreSQL integration path. This verifies bounded failure diagnostics and one receiver-commit/lost-ack redelivery scenario; it does not close the wider outbox/reliability acceptance gate.

## Change

The shared Core outbox processor previously stored exception messages in `OutboxMessage.Error` and supplied exception objects to its warning/error logger calls. Exceptions can include sensitive payload fragments, database details, or transport information. Failed deliveries now persist and log only the bounded exception type name (maximum 128 characters); unresolved event types use the fixed `UnresolvableEventType` diagnostic. Retry counting, the five-attempt dead-letter threshold, cancellation propagation, and successful delivery marking remain in place.

The PostgreSQL integration test now throws a unique sensitive sentinel as part of a synthetic lost acknowledgment after the central audit receiver has committed. It checks that the sentinel is absent from persisted error text and captured log messages, no exception object reaches the logger, the first attempt remains retryable, the second attempt marks the source message processed, and exactly one central audit row exists.

## Files and ownership

| File | Owner | Behavior changed | Compatibility |
|---|---|---|---|
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs` | Core shared infrastructure | Replaces free-form exception text in persisted retry/dead-letter state and failure logs with bounded exception type metadata; unresolved type gets a fixed diagnostic. | Consumers reading `OutboxMessage.Error` will now see a type name or fixed code instead of `Type: message`. No schema/API contract changed. |
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxMessage.cs` | Core shared infrastructure | Updates the XML property comment to accurately say `Error` contains safe failure metadata, not exception message text. | Documentation-only. |
| `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` | API integration acceptance; exercises Core outbox and Venue source DB | Adds a sensitive-sentinel assertion around a real PostgreSQL source/central-audit delivery retry. | Test-only change. |

The change stays in Core-owned generic outbox behavior. It adds no module dependency, persistence owner crossing, service, schema, configuration, or package.

## Verification

- Command: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Venue_change_flows_through_its_postgresql_outbox_to_central_audit_and_redelivers_once' --logger 'console;verbosity=minimal'`.
- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests`.
- Initial preview-SDK result: **exit 0; 1 passed, 0 failed, 0 skipped; test duration 50 seconds**. The changed production and test code compiled as part of the run.
- Stable-SDK rerun: **exit 0; 1 passed, 0 failed, 0 skipped; test duration 42 seconds**. Stable SDK selection was pinned to **10.0.400** through a temporary `global.json` under the system temp directory; the changed production and test code recompiled successfully.
- Stable-SDK sibling regression: the full `CommittedEntityAuditPostgreSqlTests` class was run with `--no-build` after the stable compilation above. Result: **exit 0; 2 passed, 0 failed, 0 skipped; class duration 2 minutes 17 seconds**. It covers the API/Identity audit delivery fact and the Venue source-outbox lost-ack/redelivery fact.
- Environment: local PostgreSQL development connection was parsed without printing it; the host was verified as loopback, then the process-only database overrides targeted `SCRIPE_SHARED_SF_API_TEST` and `SCRIPE_SHARED_SF_VENUE_TEST`. The API test host ran its migrations against its guarded API scratch DB and the acceptance migrated the guarded Venue scratch DB. No Docker was used. Credentials were not emitted.
- Runtime: the first run used **.NET SDK 11.0.100-rc.2.26504.105** targeting `net10.0`; the stable rerun used **.NET SDK 10.0.400** targeting `net10.0`. Both emitted existing Pkcs/Xml package vulnerability advisories and existing source warnings. The stable run resolves the SDK caveat for this focused acceptance.
- Evidence grade: **E3 for these two scoped PostgreSQL audit/outbox behaviors**, with the updated failure-redaction case compiled and run under stable SDK. No SQL Server or Oracle execution was part of this stage.
- After these runs, the `OutboxMessage.Error` XML summary was corrected to match the already-tested storage semantics; that final edit changed comments only and did not change executable code.

## Result limits and remaining risks

This test proves only that the exercised exception message sentinel is not persisted or logged on the tested lost-ack path and that redelivery results in one central audit row. It does not prove every logger path is free of sensitive data, multi-worker delivery safety, lock lease fencing/renewal, crash recovery, transaction atomicity across databases, or behavior on SQL Server and Oracle. Exception type names improve operational categorization but omit exception details; any richer diagnostics require an independently reviewed safe classification scheme.

`REL-01`, `SEC-02`, and database provider acceptance remain PARTIAL under their broader scopes. Strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.
