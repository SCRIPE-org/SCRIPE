# Stage 174 — Bilingual search relevance and collision corpus

**Date:** 2026-10-16  
**Status:** PASS — added a small synthetic acceptance corpus for the current shared matcher; this does not establish production search precision, query performance, or database behavior.  
**Strict original DoD:** **2/37 (5%)**, unchanged.

## Progress snapshot

| Measure | Result |
|---|---:|
| Strict DoD gates passed | **2 / 37 — 5%** |
| New corpus/ranking tests | **2/2 passed** |
| Complete Core search namespace | **51/51 passed** |
| Production code changed | **No** |
| PostgreSQL execution | **NOT_RUN** — pure matcher test stage |
| Party source changed | **No** |

## Change

Added `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchRelevanceCorpusTests.cs`. The corpus labels synthetic English and Arabic exact, prefix, token, and one-edit cases, and includes explicit rejections for short-token near matches, distant names, and the protected Arabic pairs `ة/ه` and `ى/ي`. A separate assertion verifies deterministic relevance class ordering from exact through fuzzy.

No production algorithm, shared contract, API, migration, dependency, Party file, or database was changed. The matcher and normalization code remain the implementations exercised by this test.

## Verification

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~MultilingualSearchRelevanceCorpusTests"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | **PASS, exit 0:** 2 passed, 0 failed, 0 skipped. Build used .NET SDK 11.0.100-rc.2; existing preview-SDK and dependency vulnerability advisories appeared. |
| `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-build --filter "FullyQualifiedName~Core.Application.Tests.Search"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | **PASS, exit 0:** 51 passed, 0 failed, 0 skipped; 58 ms. |

Stage 173 separately compiled the full backend Release solution: 0 errors, 107 warnings. No tests are inferred from that build.

## Limits and remaining work

The corpus contains deterministic examples, not a representative labeled production dataset. It supplies explicit examples for reviewing future changes but does not provide measured false-positive rate, false-negative rate, relevance calibration, or latency. OrganizationCore remains the real non-Party adopter for authorized fuzzy branch-name search on PostgreSQL and SQL Server; contact normalization/scoring still has no production contact-field consumer. Party adoption remains a read-only handoff task. Strict DoD stays **2/37 (5%)**; no search or enterprise-wide gate is promoted by this stage.
