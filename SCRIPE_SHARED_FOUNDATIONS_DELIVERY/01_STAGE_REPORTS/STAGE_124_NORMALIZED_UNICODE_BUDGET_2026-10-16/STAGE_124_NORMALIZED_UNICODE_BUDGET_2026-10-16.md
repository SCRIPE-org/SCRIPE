# Stage 124 — Bound Unicode-normalized output

**Date:** 2026-10-16  
**Status:** Implemented and verified with Release build and Core Application tests.  
**DoD:** No top-level acceptance gate closed; strict acceptance remains **2/37 (5%)**.

## Defect and change

`TryNormalize` bounded the original UTF-16 input length at 256 but did not bound the output after canonical Unicode decomposition. A 100-character Hangul input (`각` repeated) decomposes into more than 256 UTF-16 units. Normalization previously returned success, while the matcher later rejected that normalized value at its 256-character boundary. This created inconsistent acceptance between the shared normalizer and scorer and could produce oversized normalized index values.

The normalizer now checks the cumulative folded output length before appending each rune and returns `false` as soon as the normalized budget would be exceeded. The input-length guard and existing token budget remain intact. A regression test uses the 100-character Hangul input.

Changed files:
- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchNormalizer.cs` — incremental output-length guard in the canonical-decomposition loop.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchNormalizerTests.cs` — regression for decomposition expansion.

## Reproduction and verification

- Before the fix, the focused regression failed: expected normalization rejection, received success. Command: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Rejects_unicode_decomposition_that_expands_past_normalized_budget' --logger 'console;verbosity=normal' --verbosity normal`; exit 1, 1 failed.
- Release build: `dotnet build tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore -m:1 --verbosity:minimal`; exit 0, 0 errors, 16 warnings (existing `System.Security.Cryptography.Pkcs` advisories and generated lowercase migration-name warnings). The dependency graph includes all API module references; no Party source was changed.
- After the fix, focused regression: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Rejects_unicode_decomposition_that_expands_past_normalized_budget' --logger 'console;verbosity=normal'`; exit 0, 1/1 passed.
- Full Core Application suite: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'`; exit 0, **339 passed, 0 failed, 0 skipped**.

- OrganizationCore non-provider suite: `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~OrganizationCoreSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'`; exit 0, **277 passed, 0 failed, 7 skipped**. Skips were the six guarded PostgreSQL facts and one Oracle fact. This verifies the current module test assembly without claiming provider execution.

These are E2 build/unit results, not provider integration evidence. OrganizationCore PostgreSQL acceptance remains unexecuted because VSTest cannot connect to its testhost after 90 seconds (Stage 123). No database migration or data operation was attempted in this stage.

## Architecture and limits

This fixes the existing Core normalization contract without introducing a new abstraction, dependency, persistence structure, or provider-specific behavior. OrganizationCore remains responsible for persisted search projections; the shared Core helper remains deterministic and provider-agnostic. The change is not evidence for PostgreSQL, SQL Server, or Oracle runtime parity, search relevance, or production-scale performance. The worktree's complete Git provenance and concurrent-work overlap remain unverified.

Delivery Markdown integrity check found one embedded NUL in each of the dashboard and ledger, caused by an earlier malformed path insertion. Both bytes were removed; a scan of all `.md` files under the delivery folder found no other embedded NUL characters.

`SRCH-01` remains PARTIAL. Overall DoD remains **2/37 (5%)**; no enterprise-readiness claim is made.


