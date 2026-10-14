# STAGE 08 — PostgreSQL Lane, Search Normalization, and Branch Paging

**State:** PARTIAL

**Actual scope:** Verified local PostgreSQL connectivity and executed real OrganizationCore repository queries against the approved scratch database. Added a pure, bounded, versioned English/Arabic name-search normalizer. Fixed repository-level page-size enforcement, offset overflow, and unstable timestamp ties. Party source, tests, migrations, and database were not modified.

**Ownership:** Core provides only the pure normalizer; OrganizationCore owns its repository query and paging. PostgreSQL target was exactly `SCRIPE_SHARED_SF_ORGCORE_TEST`, derived in-process from API `.env.development` after verifying its source database was `SCRIPE_SHARED`. No connection values were emitted.

**Files:**
- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchNormalizer.cs` — Profile v1 uses canonical decomposition, removes combining marks/tatweel, folds common Alef variants, Arabic-Indic digits and Alef maqsura, invariant lowercasing, Unicode letter/digit tokenization, and 256-character/16-token bounds. Unsupported profiles and malformed UTF-16 fail closed.
- `SCRIPE-Backend/src/Core/Core.Application/Search/NormalizedSearchText.cs` — Profile version, normalized value, and tokens.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchNormalizerTests.cs` — English/Arabic positives, ta-marbuta collision boundary, profile and size bounds.
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/BranchRepository.cs` — Maximum page size is now 100; long offset arithmetic prevents integer overflow; out-of-range pages return empty; `Id` breaks `CreatedAt` ties deterministically.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs` — Two opt-in PG tests verify repository search and 101-row paging under tied timestamps. They assert loopback and exact database name, use a transaction, and roll back test rows/updates.

**Before → after:** Name normalization was not available as a shared versioned helper; it now has a tested pure profile. Branch paging previously clamped only values below one, trusted callers to cap page size, and sorted only by a non-unique timestamp. It now caps size at 100 and has stable ordering. Production branch matching itself still uses the existing lowercase substring specification: this stage does **not** claim multilingual matching, fuzzy matching, or persistent candidate-index adoption is complete.

**PostgreSQL evidence:** PostgreSQL server version 18.6. Focused test command: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests --logger "console;verbosity=normal"`; exit 0, 2/2 passed. The tests called `MigrateAsync`; all current source migrations were already recorded. Search returned the exact synthetic row. Paging returned 100 + 1 rows, total count 101 on both pages, stable by ID. Test data and timestamp updates were rolled back.

**Other verification:** Normalizer focused suite: `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~MultilingualSearchNormalizerTests --logger "console;verbosity=minimal"`; exit 0, 5/5 passed after the malformed UTF-16 guard. Full Core suite: exit 0, 297/297 passed (before the final guard-only adjustment; the focused suite passed afterward). Full OrganizationCore suite: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build`; exit 0, 261 passed, 2 PG-only tests skipped without an opt-in connection. SQL Server and Oracle were not run.

**Known gap:** The scratch database contains a `20261013_AddBranchSearchCandidateKeys` history row and `branch_search_keys` table, but the current checkout contains no matching migration, entity, or query code. It is treated as residue from another code state and was left untouched. The production branch query does not use that table. There is still no verified fuzzy matching, candidate ranking, multilingual repository adoption, manual backfill command, or cross-tenant/FLS negative PostgreSQL test.

**Acceptance:** Initial SRCH-01 normalizer corpus: partial. Repository paging and PostgreSQL branch-query execution: verified. SRCH-06 and provider parity remain open. No enterprise-readiness claim.

**Next:** Continue with a justified, module-owned searchable representation and bounded adoption only after adding source migrations for all supported providers and an operator-invoked backfill path; do not rely on the unmatched schema residue.
