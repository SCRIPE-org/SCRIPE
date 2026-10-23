# Stage 54 — OrganizationCore literal punctuation search

**State:** IMPLEMENTED; focused PostgreSQL acceptance passed.  
**Date:** 2026-10-15

## Finding and change

The branch search normalizer intentionally removes punctuation from indexed terms. In `GetPagedCoreAsync`, a non-empty search whose normalized value was empty skipped the search predicate. A real PostgreSQL regression first reproduced the behavior: a tenant-scoped `%` search returned all four in-scope test branches instead of only the branch containing a literal percent sign. The test was initially misconfigured without an active tenant and returned zero due to the global tenant query filter; it was corrected to use the seeded tenant before treating the reproduction as evidence.

`BranchRepository.GetPagedCoreAsync` now applies exact raw-name equality to non-empty input when normalization yields no searchable letters or digits. This conservative fallback preserves literal `%` and `_` behavior without adding an unbounded substring scan. The query remains under the repository's existing tenant and soft-delete filters. PostgreSQL verified exact `%` and `_` names against longer decoys that contain those characters.

The regression seeds four branches (`%`, `%X`, `_`, `_X`), invokes `GetFuzzyLookupPagedAsync` for `%` and `_`, asserts one exact literal match and count per query, and rolls back the transaction. Punctuation-only input intentionally uses exact-name semantics; substring matching is not claimed. No Party files or databases were accessed. No logs or data files were created.

## Verification

Target: the approved local loopback PostgreSQL scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST`; no connection values are recorded here.

Focused command:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Punctuation_only_search_treats_postgresql_wildcards_as_literal_text' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Exit code: **0**  
Result: **1 passed, 0 failed, 0 skipped**.

The PostgreSQL acceptance class was then run with the same project, database, and logger, filtered by `FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests`. Exit code: **0**; **5 passed, 0 failed, 0 skipped**. Finally, the complete OrganizationCore test project ran with PostgreSQL facts enabled: exit code **0**, **281 passed, 0 failed, 0 skipped**. The first failing test run after fixing tenant context reported expected count 1, actual count 4 and established the defect. The earlier zero-count result was a test setup error and is not used as defect evidence.

Build output reported existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. No dependency changes were made. PostgreSQL version was not independently queried during this stage.

## Scope limits and DoD

This verifies exact punctuation handling through the real OrganizationCore repository on PostgreSQL. It does not establish performance at production tenant sizes, SQL Server/Oracle translation, HTTP dispatch, broad search relevance, or Party adoption. The production query uses provider-neutral equality; only PostgreSQL behavior was exercised.

Strict overall DoD remains **2/37 (5%)**. Search acceptance remains partial. Docker and Redis were skipped per owner instruction.
