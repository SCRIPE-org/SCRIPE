# Stage 92 — Venue idempotency binding correction

**State:** PARTIAL — unsafe unused adapter removed and current source builds; test execution was blocked by VSTest test-host startup.

**Actual stage scope:** Remove Venue's generic persistent `IIdempotencyStore` implementation and its module registration after checking the backend source and test trees for consumers. Keep Venue's durable receipt entity/repository/mapper used by booking lifecycle handlers.

**Decisions and ownership:** Venue receipt identity remains module-owned. A unique receipt constraint does not make a callback and receipt atomic; handlers must commit their business effects and receipt through the same owning transaction, and resolve a concurrency winner only after the losing transaction is rolled back. Core's interface documentation now states the adapter-specific boundary and no longer implies a unique receipt constraint alone supplies cross-process correctness.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/DependencyInjection.cs` — removed the `IIdempotencyStore` to `PersistentBookingIdempotencyStore` registration and now-unused usings.
- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Idempotency/PersistentBookingIdempotencyStore.cs` — removed the unused adapter whose callback executed before the receipt's separate `SaveChangesAsync`.
- `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IIdempotencyStore.cs` — documented that transaction atomicity is not provided by the interface and durable implementations must enlist mutation and receipt in the owning transaction.
- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Services/BookingIdempotencyRecordMapper.cs` — clarified that the mapper serves module-owned lifecycle handlers and provides no generic transaction.
- `SCRIPE-Backend/src/Modules/Venue/Venue.Domain/Entities/BookingIdempotencyRecord.cs` — clarified that the unique receipt key is only receipt identity; the handler transaction couples it to effects.

**Before → after behavior:** Before, a host composing Venue could resolve Core's generic idempotency contract to Venue persistence. That adapter ran the operation first, then wrote its receipt; if an operation committed its own effects before the receipt write, a retry could repeat those effects. After, the unsafe adapter is absent and no longer registered. Current Venue booking handlers retain their direct module-owned transactional receipt paths unchanged.

**Production adopter / module impact:** No `IIdempotencyStore` constructor, property, or service-resolution consumer was found in `SCRIPE-Backend/src` or `SCRIPE-Backend/tests`. Venue's lifecycle handlers continue to use `IBookingIdempotencyRecordRepository` directly. This is a backend-repository consumer check; consumers outside this repository cannot be ruled out.

**Security, architecture and Party compatibility:** Removes a Core-contract-to-Venue-persistence binding and avoids advertising a weaker transaction guarantee than the real handlers provide. No Party source, test, migration, branch, or database was edited. Party Git provenance remains subject to the existing metadata-access limitation; this stage did not repeat Git metadata access.

**PostgreSQL evidence:** NOT_RUN for this correction. The Venue PostgreSQL opt-in variable was not supplied, and no database target was passed to the test invocation.

**Other provider status:** SQL Server / Oracle NOT_RUN for this correction.

**Build and test evidence:**

- `dotnet build src\Modules\Venue\Venue.Infrastructure\Venue.Infrastructure.csproj -c Release --no-restore` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` — exit 0; 0 errors, 4 NU1902/NU1903 package advisories.
- `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` — exit 0; 0 errors, 25 warnings. Warnings include existing Pkcs advisories, lowercase generated migration type names in Integrations, and a Finance test nullability warning. The solution build compiled PartyKernel projects; their source was not changed.
- `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` — exit 1 after VSTest failed to connect to the testhost after 90 seconds. No test counts or assertions were produced, so the run is NOT evidence of a test pass or failure. The reported testhost PID was no longer visible on follow-up process inspection; CIM inspection was denied. No database environment variable was configured for this run.
- One changed-condition retry used `VSTEST_CONNECTION_TIMEOUT=180` and `--no-build --no-restore` against the already-built binaries. It also exited 1 after 180 seconds with the same testhost connection failure and no counts/assertions. The reported PID was no longer visible on follow-up process inspection. `SCRIPE_VENUE_POSTGRESQL_TEST` was confirmed unset; this was not a PostgreSQL run. No further retry was made.

**Known problems and unverified claims:** Venue tests remain unverified on the post-change source because the testhost did not start in either the 90-second build-and-test attempt or the 180-second no-build retry. The Venue suite's previously recorded PostgreSQL result predates this correction. Public concrete-type consumers outside the SCRIPE backend repository were not assessed. No lifecycle atomicity claim is expanded by this stage.

**Acceptance IDs closed / still open:** No gate closed. `VEN-02` remains PARTIAL pending the optional-module composition and external consumer matrix. `IDEM-05` remains BLOCKED pending provider-backed failure-boundary evidence. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Rerun the Venue suite only under a test-host environment that can start successfully, with the approved loopback scratch database explicitly configured for PostgreSQL acceptance. Continue the remaining mutation-path and provider matrix afterward.
