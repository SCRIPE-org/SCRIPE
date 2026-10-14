# Stage 12 — Conservative Search Profile v2

Date: 2026-10-14
Scope: Core multilingual search normalization and OrganizationCore branch lookup compatibility.

## Change

- `MultilingualSearchNormalizer.CurrentProfileVersion` is now 2. Profile 2 preserves Arabic Alef Maqsura (ى) as distinct from Ya (ي); profile 1 remains supported with its original folding semantics.
- OrganizationCore branch reads match current profile-2 keys, legacy profile-1 keys, and the existing raw-name fallback for unindexed rows while the approved bounded manual backfill is in progress.
- New branch writes and backfill use profile 2. No schema change was needed.
- Added a PostgreSQL acceptance assertion proving an unbackfilled profile-1 row remains searchable while a row is backfilled to profile 2.
- Recorded the compatibility decision as ADR-007 in `.agents/memory/DECISION_LEDGER.md`.

## Verification

| Check | Result |
|---|---|
| `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Debug --no-restore --filter FullyQualifiedName~MultilingualSearchNormalizerTests` | PASS: 6 passed, 0 failed, 0 skipped |
| `dotnet build tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Debug --no-restore --verbosity:minimal` | PASS: 0 warnings, 0 errors |
| `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Debug --no-build --no-restore` | PASS: 266 passed; 3 PostgreSQL facts skipped because the per-process test connection variable was not set |
| Same OrganizationCore PostgreSQL facts with a guarded in-memory connection derived from `src/Host/API/.env.development` and retargeted only from local `SCRIPE_SHARED` to approved `SCRIPE_SHARED_SF_ORGCORE_TEST` | PASS: 3 passed, 0 failed, 0 skipped; migration, write/backfill, profile-1 dual-read, tenant scope/count, and stable pagination exercised |
| `dotnet build src/Host/API/API.csproj -c Debug --no-restore --verbosity:minimal` | PASS: 0 warnings, 0 errors |

The PostgreSQL command ran with local loopback access enabled; no connection string was printed or stored in this report. A separate initial sandboxed invocation timed out before producing results and is not counted as a pass.

## Remaining acceptance work

Fuzzy/token candidate search and its performance evidence are not implemented by this stage; branch search still uses normalized substring matching. PostgreSQL was verified for this stage only. SQL Server and Oracle live migration/query execution remain unverified.
