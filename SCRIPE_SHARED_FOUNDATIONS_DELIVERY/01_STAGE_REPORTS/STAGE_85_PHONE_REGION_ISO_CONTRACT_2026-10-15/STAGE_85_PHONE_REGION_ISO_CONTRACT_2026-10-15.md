# STAGE 85 — Strict phone region-code contract

**State:** COMPLETE for the bounded shared normalization defect; contact search adoption remains partial.

**Actual stage scope:** Enforce the documented requirement that phone normalization receives an explicit ISO 3166-1 alpha-2 region. Preserve region-scoped digit keys and all behavior for valid region codes.

**Decisions and ownership:** The code remains a pure `Core.Application` normalization helper. It does not infer a calling code, validate E.164, authorize fields, or persist/search contact data. No Party-owned behavior or policy was changed.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/ContactSearchNormalizer.cs`, `NormalizePhone`: after trimming the supplied region, reject values unless they contain exactly two ASCII letters, then validate through `RegionInfo` as before.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/ContactSearchNormalizerTests.cs`: add `en-US` and `Egypt` invalid-region cases to the existing phone validation theory.

**Before → after behavior:** `RegionInfo` accepted culture identifiers such as `en-US` as a region and produced a searchable key, despite the public contract requiring an explicit two-letter ISO region. The helper now returns `Invalid` with no key for non-ISO shapes. Existing `EG` and `US` examples retain their prior versioned key behavior.

**Production adopter / module impact:** No production caller of `ContactSearchNormalizer` was found by repository search. The change corrects the shared API contract, but does not create or claim a production contact-field search adopter. OrganizationCore remains the real non-Party adopter for branch-name search.

**Security, architecture and Party compatibility:** No DI, persistence, entity, endpoint, or module dependency changed. The helper stays in Core.Application and owns no Party policy. Party source/tests/migrations/database were not modified. The helper is pure, so no optional-module composition behavior changes.

**PostgreSQL evidence:** Not applicable to this pure input-validation rule; no database work was performed. PostgreSQL branch-search evidence remains in the prior OrganizationCore stage reports.

**Other provider status:** SQL Server and Oracle are not applicable to this pure helper. This stage does not change any provider-specific query or persistence behavior.

**Build and test evidence:**

- Red test: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~ContactSearchNormalizerTests --logger "console;verbosity=normal"`, working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; exit 1, 21 passed / 1 failed / 22 total. The failing assertion demonstrated that `en-US` returned `RegionScopedDigits` instead of `Invalid`.
- Focused green test after the fix: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~ContactSearchNormalizerTests --logger "console;verbosity=minimal"`, same working directory; exit 0, 22 passed / 0 failed / 0 skipped.
- Shared-layer regression: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --logger "console;verbosity=minimal"`, same working directory; exit 0, 333 passed / 0 failed / 0 skipped.
- The focused build emitted existing NU1902/NU1903 package advisories for `System.Security.Cryptography.Pkcs` 9.0.11 and existing migration-name warnings; no new package or dependency was added.

**Known problems and unverified claims:** Contact phone/email keys still have no production database-search adopter. Phone keys are formatting-only, exact, and region-scoped; E.164 equivalence and validated national/international equivalence remain unsupported. No phone key is an identity or uniqueness assertion.

**Acceptance IDs closed / still open:** `SRCH-02` remains PARTIAL; this closes the invalid culture-name acceptance gap only. Contact-field production adoption, tenant/FLS query predicates, and DB-backed phone/email lookup remain open. Overall strict DoD remains 2/37 (5%).

**Next stage dependencies and concrete owner actions:** Continue with safely testable original acceptance items. Party contact adoption remains Party-owner work under the immutable Party boundary; no owner action is needed for this correction.
