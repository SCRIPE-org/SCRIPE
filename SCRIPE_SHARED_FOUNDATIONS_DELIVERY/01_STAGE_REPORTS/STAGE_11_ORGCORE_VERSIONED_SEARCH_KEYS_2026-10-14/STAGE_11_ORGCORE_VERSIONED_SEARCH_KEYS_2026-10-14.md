# Stage 11 — OrganizationCore versioned search keys

## Outcome

OrganizationCore branch writes now maintain Core search-normalization profile v1. Existing rows can be upgraded through an explicit platform-operator endpoint in batches of at most 500. Branch lookup uses the normalized value after backfill and retains the original lowercase query fallback for rows not yet backfilled. The branch query remains within OrganizationCore’s repository and ambient tenant/soft-delete filters.

## Changes

- Added nullable `Branch.NormalizedSearchName` and `Branch.SearchProfileVersion` fields and a module-owned composite index `(TenantId, SearchProfileVersion, NormalizedSearchName)`.
- Branch create/update handlers apply the existing Core normalizer and reject inputs outside its bounds before persistence.
- `BranchSearchSpec` matches normalized indexed values, with a legacy lowercase fallback for rows awaiting the operator backfill.
- `IBranchRepository.BackfillNormalizedSearchNamesAsync` updates one key-ordered batch of at most 500 non-deleted rows, bypassing tenant filters only on the platform-operator maintenance path. Malformed legacy names receive an empty v1 search key so a single row cannot block later batches.
- Added `POST /api/v1/Branches/search-index/backfill?batchSize=200`; the handler requires `ICurrentUser.IsSuperAdmin`, validates the batch bound, and returns the number updated. Operators repeat until zero.
- Generated SQL Server, PostgreSQL, and Oracle migrations and model snapshots for the two nullable columns and composite index through EF design-time tooling. The SCRIPE migration wrapper attempted to build the API startup project but the active API process held its Release output files; EF was run against the module’s design-time factories with `--no-build` after compiling the module. No Party source was changed.
- Added handler tests for platform-operator authorization/bounds and PostgreSQL acceptance coverage for backfill plus Arabic Alef and Latin diacritic normalization.

## Verification

- `dotnet build SCRIPE-Backend/src/Host/API/API.csproj -c Debug --no-restore` — **PASS**, 0 warnings, 0 errors; confirms API route and module references compile while leaving the active Release host untouched.
- Full OrganizationCore suite: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore` — **PASS**, 268 passed, 0 failed, 0 skipped. This run preceded the final PostgreSQL fixture-only adjustment; the affected acceptance tests were rerun afterward.
- PostgreSQL acceptance: same test project filtered to `OrganizationCorePostgreSqlAcceptanceTests` against `SCRIPE_SHARED_SF_ORGCORE_TEST` — **PASS**, 2 passed. `MigrateAsync` applied the new PostgreSQL migration; the test inserted an unindexed synthetic branch, backfilled exactly one row, then found it using normalized Arabic/Latin query text. Pagination remained 101 rows across stable pages.
- EF snapshot checks via `dotnet ef migrations has-pending-model-changes` — **PASS** for SQL Server, PostgreSQL, and Oracle after rebuilding the design-time project.
- Initial PostgreSQL suite found a legacy fallback regression for punctuation-normalized queries (0 results for a hyphenated key). The fallback was corrected to retain the original query; the full suite and focused PostgreSQL tests then passed.

## Limits

PostgreSQL is the only provider whose new migration was applied to a real database. SQL Server and Oracle migrations were generated and their model snapshots have no pending changes, but neither provider was executed against a database. The backfill endpoint is bounded per request, not a complete data migration by itself; operators must repeat it until it returns zero. This stage delivers normalized substring search, not token ranking or typo-tolerant fuzzy matching. Search profile v1 remains limited to name-like text and is not applied to phone, email, legal identifiers, or Party data.
