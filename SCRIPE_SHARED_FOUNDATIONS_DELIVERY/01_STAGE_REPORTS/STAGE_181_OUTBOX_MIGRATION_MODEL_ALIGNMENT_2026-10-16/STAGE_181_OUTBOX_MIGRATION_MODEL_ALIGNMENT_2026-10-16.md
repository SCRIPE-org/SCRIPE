# Stage 181 — Outbox migration model alignment

**Date:** 2026-10-16  
**Status:** PARTIAL — a verified runtime-model/snapshot ownership mismatch was corrected and regression assertions were added. Test execution remains blocked by the current .NET CLI/build environment; no database was accessed.

## Finding and change

The Stage 179/180 code claimed that `IncludeOutboxInMigrations` controls migration ownership, and current PostgreSQL migration snapshots for Venue and Entitlements contain `ExcludeFromMigrations()` for inbox/outbox tables. However, `BaseDbContext.ApplyOutboxConfigurations` mapped both entities with `ToTable(...)` without consulting that flag. Therefore the live EF model did not enforce the ownership policy represented by the initializer and migration snapshots.

`BaseDbContext` now configures both table mappings with the same flag: when `IncludeOutboxInMigrations` is false (the default), EF migrations exclude the outbox and inbox tables; when true, EF migrations own them. `OutboxTableInitializer` already branches on this flag, so the model and provisioning behavior now share one policy. `IdentityDbContext` explicitly opts in because its provider migrations already own these tables. Added model-level tests assert default exclusion, explicit migration ownership, and the Identity exception. No domain behavior, Party source, migrations, database, or dependency files were changed.

A bounded snapshot inventory showed that 32 of 34 PostgreSQL/Oracle module snapshots containing these tables exclude both; Identity's PostgreSQL and Oracle snapshots own them. Identity's SQL Server snapshot also maps both tables as migration-owned. `IdentityDbContext` therefore explicitly opts into migration ownership; leaving it on the new Core default would have made its current runtime model disagree with its established snapshots.

## Files changed

| File | Change | Evidence |
|---|---|---|
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs` | Apply `ExcludeFromMigrations()` to outbox and inbox table mappings exactly when `IncludeOutboxInMigrations` is false. | Lines 163–189; previous snapshots already excluded these tables. |
| `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/IdentityDbContext.cs` | Explicitly keep existing Identity provider migrations as owner of outbox/inbox tables. | `IncludeOutboxInMigrations => true`; aligns with Identity's PostgreSQL, Oracle, and SQL Server snapshots. |
| `SCRIPE-Backend/tests/Core.Application.Tests/OutboxTableInitializerTests.cs` | Add model assertions for default exclusion, opt-in ownership, and Identity's migration-owned model. | Three new model assertions; probe context exposes the policy. |

## Verification

| Check | Command / result |
|---|---|
| Full backend solution build | `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release --no-restore -v:q` — exit 1 before useful diagnostics; CLI telemetry initialization failed on restricted registry access. |
| Full build with telemetry disabled and build servers disabled | `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release --no-restore --disable-build-servers -v:minimal` — exit 1; preview SDK 11.0.100-rc.2 reported `Build FAILED`, 0 warnings / 0 errors, 17.27s. |
| API integration project build | `dotnet build SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --disable-build-servers -v:minimal` — exit 1 during `ResolvePackageAssets`; 5 NU1902/NU1903 advisories, 0 compiler errors. Verbose rerun confirmed failure in `ResolvePackageAssets`, not C# compilation. |
| New focused Core test, preview SDK | `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --disable-build-servers --filter "FullyQualifiedName~OutboxTableInitializerTests" -v:minimal -p:WarningsNotAsErrors=NU1902%3BNU1903` — exit 1 after package advisory output, with no test-host output and no assertion counts. **NOT_RUN to completion; not a pass.** |
| New focused Core test, installed stable SDK | Invoked via `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test ...` — CLI identified itself as 10.0.400, but test command exited 1 after the same five NU1902/NU1903 warnings and produced no assertion counts. A subsequent diagnostic invocation emitted no output for over 60 seconds and was interrupted; no database operation was active. **NOT_RUN to completion; not a pass.** |
| Earlier Core/API tests | Stage 180 records Core Application 355/355 and API Unit 228/228 before this source change. They do not verify this patch. |

The first build used .NET SDK `11.0.100-rc.2.26504.105`; the stable .NET SDK `10.0.400` is installed and was later invoked directly. Both stable and preview test invocations failed to reach assertion output. Package advisories were not suppressed in repository files. One command-line attempt to pass multiple warning codes failed with `MSB1006`; a corrected escaped-property invocation still did not execute tests. No restore/install was attempted.

## Database, Git, and scope safety

No database command or connection was made in this stage. The Stage 180 note remains the latest database record: an earlier authorized local `SCRIPE_SHARED` reset/migration completed partially, then seeding failed because `identity.permissions` was absent. No further database changes have been made.

The parent repository reports `SCRIPE-Backend` as modified, but Git cannot enter its metadata (`.git/modules/NEXORA-Backend` returns access denied). Consequently, this stage cannot produce a backend submodule diff or independently attribute the complete backend worktree delta. No Git metadata access retry, permission change, or Git mutation was performed. The source files shown above were read and edited in the workspace. Party source remains untouched to the extent visible from the root worktree; metadata-based provenance is unverified.

## Acceptance and DoD

| Measure | Status |
|---|---:|
| Verified acceptance gates | **2/37 — 5%** |
| Gates promoted in this stage | **0** |
| Outbox/inbox model ownership mapping | Core default/Identity exception corrected by inspection; regression tests added, execution unverified |
| PostgreSQL Venue outbox/audit flow after change | UNVERIFIED |
| SQL Server / Oracle runtime parity after change | NOT_RUN |
| Party isolation provenance | Source not intentionally changed; Git provenance unavailable |

The integration failure cannot yet be attributed conclusively to the outbox mapping alone. The ownership mismatch is independently demonstrated by source-versus-snapshot comparison and is now corrected, but the duplicate `inbox_messages` migration failure still requires a successful isolated PostgreSQL test run to confirm whether this correction resolves it.

## Next actions

1. Resolve why the existing .NET 10.0.400 and preview CLI invocations exit during asset resolution/test startup without assertions; then run the three new model tests and Core suite. Do not change dependency versions or repeat package restore attempts without new evidence.
2. Re-run the guarded PostgreSQL Venue acceptance only after the test host/schema migration issue is understood; use a dedicated scratch DB and capture the exact test result.
3. Then verify SQL Server and Oracle ownership behavior before promoting any acceptance gate.

Do not promote the original acceptance gates based on this stage.
