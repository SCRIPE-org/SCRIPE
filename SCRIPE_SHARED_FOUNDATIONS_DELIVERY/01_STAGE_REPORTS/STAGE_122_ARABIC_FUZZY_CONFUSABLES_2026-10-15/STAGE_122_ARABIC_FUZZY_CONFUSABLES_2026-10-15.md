# Stage 122 — Protect Arabic confusable letter pairs in fuzzy search

**Date:** 2026-10-15  
**Status:** Implemented and verified at the shared matcher unit-test boundary; OrganizationCore PostgreSQL revalidation remains pending.  
**DoD:** No acceptance gate closed; strict acceptance remains **2/37 (5%)**.

## Problem and change

The shared fuzzy matcher treated Arabic `ة/ه` and `ى/ي` substitutions as ordinary one-edit typos. This made visually/linguistically meaningful letter distinctions silently equivalent in fuzzy candidate matching. The existing positive sample `القاهرة` / `القاهره` encoded the unsafe behavior.

The regression sample now uses a non-confusable typo (`القاهرة` / `القاهزة`). New negative tests require both protected substitutions to be rejected by direct scoring and matching. `TryMatch` now accepts only the current normalization profile; the legacy profile remains usable for candidate retrieval but not for ranking. `TryScore` declines token pairs that differ only by the protected Arabic pairs.

Changed code:
- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchMatcher.cs` — current-profile gate and protected-pair check (around lines 25–40, 64–100, 242–268).
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs` — safe typo positive, protected-pair negative cases, and legacy scoring rejection (around lines 9, 110, 119).

## Reproduction and verification

Before the fix, the targeted protected-pair test failed **2/2** because both substitutions were accepted. After the fix:

| Check | Command | Result |
|---|---|---|
| Matcher tests | `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~MultilingualSearchMatcherTests --logger 'console;verbosity=minimal'` | PASS, 15/15, exit 0 |
| Core Application suite | `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'` | PASS, 338/338, 0 skipped, exit 0 |

Commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` on 2026-10-15 in the current local .NET environment. These are E2 unit-test results. They do not prove database behavior, precision/recall quality across an Arabic corpus, or production query performance.

## Architecture and scope

The guard is in the existing shared matcher consumed by OrganizationCore, so the behavior is consistent at its scoring boundary without introducing a new service, persistence layer, provider-specific SQL, Party dependency, or Party source change. OrganizationCore already normalizes the query and loaded candidates with the current profile before scoring. Its legacy normalization is confined to candidate retrieval. Search remains an OrganizationCore adopter only; Party remains unadopted and fail-closed.

This does not establish the best Arabic typo policy for every SCRIPE module. The protected pairs are an explicit safety boundary from the shared-foundations objective; any broader equivalence policy requires owning-module evidence and tests.

## Remaining evidence

- Re-run the current OrganizationCore PostgreSQL acceptance after resolving the previously observed VSTest test-host connection timeout; do not count the timeout as a test result.
- Add or identify real-provider acceptance for the protected confusables on the production search path, if the owning-module test fixture can exercise them safely.
- Validate precision/recall with a representative Arabic corpus before claiming search quality or enterprise readiness.
- Oracle and current SQL Server runtime acceptance for this exact behavior are not established by this stage.

## Decision

This is a narrow correctness improvement with a reproduced regression and passing unit suite. Keep `SRCH-01` partial. Do not promote the shared search foundation or overall goal to complete.
