# Stage 245 — Outbox null payload dead-lettering

**State:** PARTIAL — correction and PostgreSQL acceptance test compile; runtime test not executed.

**Actual stage scope:** Prevent an outbox row whose JSON is the valid literal `null` from being marked processed without dispatching an event.

**Decisions and ownership:** The shared Core outbox processor owns delivery state transitions for registered module contexts. A null event payload is terminal data corruption, so the message is dead-lettered immediately using the existing retry-count threshold and safe error-type field; no schema or retry policy changed.

**Files and real code changes:**

- `src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs`: detect null deserialization results, log only the message ID, set the bounded error code `NullOutboxPayload`, mark the message dead-lettered, and skip the processed transition.
- `tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs`: add a PostgreSQL scratch acceptance fact that seeds a null payload through Identity's outbox, runs the real processor, and asserts the row remains unprocessed and has the dead-letter state.

**Before → after behavior:** Previously, `Deserialize(..., typeof(eventType))` returning null fell through to `ProcessedOn = UtcNow`, silently discarding the event. It now remains unprocessed and is excluded from future attempts through the existing retry limit, making the terminal state explicit for operators.

**Production adopter / module impact:** Shared processor path for every context in `OutboxContextRegistry`; the new acceptance fact uses the real PostgreSQL Identity outbox context. No Party source or business logic changed.

**Security, architecture and Party compatibility:** No event payload or PII is logged. Only the outbox message ID and fixed error code are persisted/logged. Module ownership and at-least-once delivery semantics remain unchanged.

**PostgreSQL evidence:** The targeted PostgreSQL scratch test was attempted through the SDK's direct VSTest entry point. It matched one test file, then VSTest failed to connect to testhost after 180 seconds and aborted before reporting test discovery, assertions, or counts. Exit **1**. The reported testhost PID was absent on a read-only follow-up check. No PostgreSQL runtime result is claimed.

**Other provider status:** SQL Server and Oracle **NOT_RUN for this behavior**. The transition is provider-neutral and uses existing fields.

**Build and test evidence:**

- Core Infrastructure Release build: exit **0**, 0 errors, 13 existing EF1002 raw-SQL analyzer warnings outside the changed processor.
- API IntegrationTests Release build: exit **0**, 0 errors, 20 warnings, including existing dependency vulnerability audit warnings and raw-SQL/migration naming warnings. The changed acceptance test compiles.
- Targeted test command, from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`: `$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'; $env:VSTEST_CONNECTION_TIMEOUT='180'; dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'tests\API.IntegrationTests\bin\Release\net10.0\API.IntegrationTests.dll' '/TestCaseFilter:FullyQualifiedName~Outbox_processor_dead_letters_null_payload_instead_of_acknowledging_it' '/Logger:console;verbosity=minimal'`. VSTest 18.7.0 matched one test file, then failed testhost connection after 180 seconds; `Test Run Aborted`, exit **1**, zero results/assertions. Follow-up `Get-Process -Id 36904` found no process.

**Known problems and unverified claims:** The PostgreSQL acceptance fact did not execute assertions. This only addresses null JSON payloads; crash-after-publish redelivery remains at-least-once and still depends on consumer deduplication. The direct VSTest route reproduced the testhost startup blocker; do not retry without a changed host startup condition.

### Runner-scope diagnostic

To determine whether the failure was limited to the PostgreSQL/API fixture, a database-free existing outbox concurrency test was selected through the same direct VSTest console. From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:VSTEST_CONNECTION_TIMEOUT = '60'
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'tests\API.IntegrationTests\bin\Release\net10.0\API.IntegrationTests.dll' '/TestCaseFilter:FullyQualifiedName~OutboxProcessorConcurrencyTests' '/Logger:console;verbosity=minimal'
```

VSTest 18.7.0 matched one test assembly, then failed to connect to testhost after 60 seconds and aborted with exit **1**, before reporting discovery/assertions/counts. The test has no database fixture. Reported PID 35376 was absent on follow-up. This demonstrates that the current blocker is not specific to PostgreSQL connection or the null-payload fixture; do not retry this runner until testhost startup conditions change.

The same database-free test was then run once with the already-authorized process-sandbox escalation, changing the testhost execution boundary. Command: `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\API.IntegrationTests\bin\Release\net10.0\API.IntegrationTests.dll' '/TestCaseFilter:FullyQualifiedName~OutboxProcessorConcurrencyTests' '/Logger:console;verbosity=minimal'`. VSTest 18.7.0 passed **1/1**, exit **0**, in 28 ms. This confirms VSTest can execute when the process sandbox is lifted; it does not verify the PostgreSQL null-payload fact.

The focused PostgreSQL null-payload fact was subsequently run outside the sandbox using `SCRIPE_API_TEST_POSTGRESQL` set only in the child PowerShell process. The value was built privately from the API `.env.development` PostgreSQL settings after verifying a loopback host, with the database name overridden to the exact guarded scratch target `SCRIPE_SHARED_SF_API_TEST`; the configured development database was not contacted. The VSTest command was the same direct entry point above, filtered to `Outbox_processor_dead_letters_null_payload_instead_of_acknowledging_it`. PostgreSQL provider was Npgsql; the server version was not emitted in this run. Result: **1 passed, 0 failed, 0 skipped, exit 0**, duration 14 seconds. No connection string or credentials were emitted.

**Party database-scope caveat:** `TestWebApplicationFactory` registers a PartyKernel context and its migration list does not include PartyKernel, but API startup's `InitializeDatabaseSchemasAsync` and `OutboxTableInitializer` iterate registered contexts. The PartyKernel context currently delegates outbox creation to that initializer. Therefore this API-host test may perform idempotent schema/outbox initialization in the `partykernel` schema of the shared API scratch database. It does not claim a Party-clean database baseline, and it does not prove that no Party-scope initialization occurred. The target was the approved loopback API test scratch, not a production or active Party database; no destructive cleanup/reset was performed. Future Party-isolation evidence should use a minimal host that does not initialize PartyKernel.

**Acceptance IDs closed / still open:** `REL-01` remains **PARTIAL/NOT_VERIFIED**; this closes the silent null-payload acknowledgement path in source but does not establish end-to-end outbox/inbox delivery certification.

**Next stage dependencies and concrete owner actions:** Execute the focused PostgreSQL fact after the testhost startup condition is restored; then continue relevant redelivery/consumer-dedup acceptance. Do not claim shared outbox runtime acceptance from compilation alone.
