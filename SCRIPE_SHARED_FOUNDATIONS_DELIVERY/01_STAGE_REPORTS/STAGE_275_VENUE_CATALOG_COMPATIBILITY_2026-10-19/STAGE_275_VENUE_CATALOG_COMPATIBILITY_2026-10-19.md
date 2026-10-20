# Stage 275 — Venue entity catalog compatibility

**Outcome:** Corrected the active Venue catalog contract exposed by the full frontend suite. The canonical `venue.*` aliases are now backend-resolvable but are not falsely advertised as frontend custom-field screens; the current screens continue using their existing `facilityoperations.*` keys. Venue startup registers one consolidated catalog, while retaining both legacy and canonical existence checkers.

## Evidence and changes

| Repository / file | Change | Verification |
|---|---|---|
| Backend `src/Modules/Venue/Venue.Application/DependencyInjection.cs` | Removed startup registration of the two obsolete catalogs; kept both existence checkers and the consolidated catalog. This eliminates nine duplicate runtime key registrations. | Venue DI unit test; API entity-existence completeness test. |
| Backend `src/Modules/Venue/Venue.Application/VenueEntityTypeCatalog.cs` | Set the canonical profile/facility aliases to `hasFrontendScreen: false`; legacy aliases remain screen-enabled to match the actual UI key literals. | Catalog unit assertions; frontend/backend contract test. |
| Backend `src/Modules/Venue/Venue.Application/Services/FacilityOperationsEntityExistenceChecker.cs` | Added canonical profile/facility/resource-profile aliases to single and batch existence lookup, preserving legacy behavior. | API entity-existence completeness test; Venue suite. |
| Backend `src/Modules/Venue/Venue.Application/Services/ResourceSchedulingBookingEntityExistenceChecker.cs` | Added canonical Venue aliases to single and batch existence lookup, preserving legacy behavior. | API entity-existence completeness test; Venue suite. |
| Backend Venue catalog tests | Pin screen-flag semantics, canonical plus legacy checker keys, and DI registration of only the consolidated catalog while retaining checkers. | Final Release-filtered catalog run: 12 passed, 0 failed. |
| Frontend `src/modules/custom-fields/custom-fields/custom-field/src/presentation/registries/entityScreenManifest.backendContract.test.ts` | Compares the frontend manifest with catalogs registered by module DI, not obsolete source files that are no longer initialized. | Focused cross-repo contract: 9/9 passed. |

No Party-owned source, migrations, or database were modified in this stage.

## Verification

| Command | Directory | Result |
|---|---|---|
| `node node_modules/vitest/vitest.mjs run --no-file-parallelism --maxWorkers=1 --reporter=dot` | `SCRIPE-Frontend` | Before the correction: exit 1, 272 files, 2,635 passed / 3 failed. All failures were the entity-screen catalog contract assertions documented above. |
| `$env:TEMP='D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend\.next\cache'; $env:TMP=$env:TEMP; $env:TMPDIR=$env:TEMP; node node_modules/vitest/vitest.mjs run src/modules/custom-fields/custom-fields/custom-field/src/presentation/registries/entityScreenManifest.backendContract.test.ts --reporter=dot` | `SCRIPE-Frontend` | Exit 0; 1 file / 9 tests passed. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-build --logger "console;verbosity=minimal"` | `SCRIPE-Backend` | Exit 0; 538 passed, 27 skipped, 0 failed (565 total). Provider acceptance tests requiring unconfigured DBs were skipped. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj --no-build --filter "FullyQualifiedName~EntityTypeCatalogTests" --logger "console;verbosity=minimal"` | `SCRIPE-Backend` | Exit 0; 9 passed, 0 failed. |
| `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj --no-restore --filter FullyQualifiedName~EntityExistenceRegistryCompletenessTests --logger "console;verbosity=minimal"` | `SCRIPE-Backend` | Exit 0; 7 passed, 0 failed. This verifies each registered entity type has an existence checker; it is not database-backed behavior evidence. |
| `dotnet build tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --verbosity quiet` | `SCRIPE-Backend` | Exit 0; Release build succeeded with 65 warnings and 0 errors. Warnings include existing obsolete Venue compatibility interfaces. |

The backend build performed by the test commands targeted `net10.0`; the installed SDK emitted a .NET 11 preview warning. No project target-framework upgrade was made. The frontend production build from Stage 274 remains the latest build evidence; Stage 275 changed only the frontend contract test.

## PR and migration status

- Backend PR #80 was already merged before this stage; this stage only fixes a runtime catalog duplication/contract gap revealed by the merged source.
- Frontend PR #88 was not created or merged by this agent and remains open/conflicting. The only prior selective integration is the Stage 274 Venue locale registration; this stage does not resolve the PR itself.
- Four uncommitted Venue PostgreSQL migration/snapshot edits from earlier work were restored to their tracked versions in Stage 276. They were not executed against a database.
- No commit, push, merge, branch change, migration operation, or database operation was performed.

## Acceptance state

This catalog-compatibility defect is corrected and focused tests pass. The prior full frontend run is still a pre-fix failing run; the complete suite was not repeated after the narrowly scoped test-only change. PR #88 is still unresolved, Finance migration provenance remains open, PostgreSQL release acceptance remains partial, and the strict historical DoD remains **2/37**. This stage does not recalculate or claim an overall completion percentage.
