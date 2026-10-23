# STAGE 50 — Duplicate-Candidate Ownership Review

**State:** COMPLETE — implementation intentionally deferred to the owning module

**Actual stage scope:** Review whether a cross-module candidate scorer belongs in Core. A provisional helper was implemented and tested during this stage, then removed after the ownership review.

**Decisions and ownership:** Candidate retrieval, tenant scoping, field-level authorization, reason disclosure, duplicate thresholds and duplicate/merge policy remain with the owning module. Hard-coding a generic weight/threshold policy in Core without a real adopter or labeled corpus would create an unowned policy surface, so the helper is not delivered.

**Files and real code changes:**

- Provisional files `SCRIPE-Backend/src/Core/Core.Application/Search/DuplicateCandidateScorer.cs` and `SCRIPE-Backend/tests/Core.Application.Tests/Search/DuplicateCandidateScorerTests.cs` were removed before delivery.

**Before → after behavior:** No shared candidate scoring existed, and none is delivered. The review prevents Core from taking ownership of duplicate policy by implication. Party-specific duplicate detection remains unchanged and outside this goal's write boundary.

**Production adopter / module impact:** No production adopter exists. No persistence, migration, endpoint, or Party source change was made. Future adoption requires the owning module to define its own candidate and human-review policy.

**Verification evidence:**

| Command | Result |
|---|---|
| `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --filter FullyQualifiedName~DuplicateCandidateScorerTests --logger "console;verbosity=minimal" -m:1` | Exploratory implementation passed 6/6 before removal. Historical only; does not verify final delivered code. |
| `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal" -m:1` | Final source after removal: 330 passed, 0 failed, 0 skipped. |
| `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal" -m:1` | Final source after removal: 273 passed, 0 failed, 0 skipped, PostgreSQL 18.6, dedicated `SCRIPE_SHARED_SF_ORGCORE_TEST`. |

The focused test command rebuilt its project graph and emitted existing NU1902/NU1903 warnings for `System.Security.Cryptography.Pkcs` 9.0.11 and lowercase generated migration-name warnings. These warnings were not introduced or changed in this stage. No database or network service was used for these unit tests.

**Residual risks / not proven:** Duplicate candidate search/scoring is not implemented as a shared capability. Party-owned requirements and tests are still required before Party adoption. The broader goal's `SEARCH-DUP-CANDIDATE` acceptance gate remains PARTIAL.

**DoD disposition:** `SEARCH-DUP-CANDIDATE` remains PARTIAL and Party-owner-dependent; no original 37-gate status promoted. Overall remains **2/37 (5%)**.
