# Stage 185 — Single-database outbox initializer verification

**State:** PARTIAL — focused unit verification passed; PostgreSQL acceptance was added but the API integration test project could not reach compilation/test discovery in this environment.

## Scope and behavior

The current initializer skips only contexts whose EF migrations own outbox/inbox tables. A Core unit test still modeled an older rule in which single-database mode itself implied migration ownership; its non-owning probe used an intentionally unreachable PostgreSQL endpoint. The test now exercises the actual ownership rule in both single- and multi-database modes. A standalone PostgreSQL acceptance fact was added to verify that a non-owning context in single-database mode creates its outbox/inbox tables, indexes, and UTC timestamp columns in an isolated generated schema. The fact does not start `TestWebApplicationFactory` or run PartyKernel migrations.

## Changed files

- `SCRIPE-Backend/tests/Core.Application.Tests/OutboxTableInitializerTests.cs` — corrected the single-database test to mark the probe as migration-owning, matching the behavior it asserts.
- `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` — added a standalone PostgreSQL initializer fact and made the existing scratch context helper accept an explicit database mode.

No production code, PartyKernel source, migrations, or database state changed in this stage.

## Verification

| Check | Result |
|---|---|
| Focused Core unit tests | **PASS 2/2**, exit 0. Command: `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~OutboxTableInitializerTests" --logger "console;verbosity=minimal"`. Working directory: `SCRIPE-Backend`. SDK: `11.0.100-rc.2.26504.105`. The test rebuild compiled the current shared dependencies. Existing package advisories and preview-SDK notice were emitted. |
| PostgreSQL acceptance | **NOT_RUN**. The API test project build stopped in `ResolvePackageAssets` with exit 1, 0 errors and five existing NU1902/NU1903 advisories; no test count or PostgreSQL assertion was produced. An earlier SDK 11 launch also failed reading the CLI telemetry device ID from the Windows registry before test discovery; disabling telemetry did not resolve the later assets-resolution failure. |
| PostgreSQL target safety | The test process was configured in memory from the development provider configuration, replacing only the database name with guarded loopback scratch `SCRIPE_SHARED_SF_API_TEST`. The runner failed before test discovery, so no database connection or mutation occurred. No credentials were emitted. |

## Limits and next action

The added acceptance fact remains uncompiled and unverified. Do not claim single-database PostgreSQL initializer behavior from the unit tests. Resume this test when the existing API integration project can resolve its current package assets; then run only `IdentityPostgreSqlOutboxInitializerTests` against the guarded scratch database. SQL Server and Oracle initializer runtime checks remain separate and unverified. Strict DoD remains **2/37 (5%)**; no acceptance gate is promoted.
