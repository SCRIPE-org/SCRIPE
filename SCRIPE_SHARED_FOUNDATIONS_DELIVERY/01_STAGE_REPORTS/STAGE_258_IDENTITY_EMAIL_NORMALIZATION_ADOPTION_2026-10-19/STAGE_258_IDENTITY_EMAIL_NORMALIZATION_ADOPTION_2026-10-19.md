# Stage 258 — Identity lookup adoption of shared email normalization

**State:** Implemented and Release-compiled; runtime test assertions remain blocked by the established VSTest testhost failure.

## Change

Identity User and Admin lookup providers now use the existing `ContactSearchNormalizer` when the query is a complete supported email address. They pass its ASCII IDNA and Unicode-domain search aliases to the owning repositories. The Identity domain search specs use those aliases for exact normalized-domain candidates while retaining the existing substring search and case-insensitive matching. Invalid or non-email search strings continue through the existing name/username/email substring predicates without aliases.

The repository methods apply aliases only inside the existing search predicate. Tenant scope and restricted-field checks still run before the query/count; email search is suppressed when Email is restricted. No stored email or contact identity is rewritten, and the shared normalizer remains non-authoritative for identity or uniqueness.

Repository regression facts now cover a Unicode-domain query matching a stored ASCII IDNA email in both User and Admin lookups. They compile but have not produced assertion results in this runner environment.

## Files

- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityUserLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityAdminLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Interfaces/IUserRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Interfaces/IAdminRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Specifications/UserSpecifications.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Specifications/AdminSpecifications.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/UserRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs`
- `SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityUserLookupHierarchyRepositoryTests.cs`

This is an owning-module adoption of an existing Core Application helper, not a new shared abstraction. It changes no endpoint DTO or stored schema. No Party source, migration, database, or Git history was changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; .NET SDK 10.0.400; target remains `net10.0`.

| Command | Exit | Result |
|---|---:|---|
| `DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal` | 0 | Release build succeeded, **0 errors / 13 warnings**. NU1902/NU1903 package advisories and existing EF1002 warnings remain. |
| Identity repository regression facts | NOT_RUN after this change | The prior selected-test attempt compiled and discovered its test assembly but VSTest failed to connect to testhost after 90 seconds. The same runner condition remains; no post-change assertion result is claimed. |

No PostgreSQL, SQL Server, or Oracle query was executed. EF InMemory tests, when runnable, will prove repository predicate behavior only; real provider acceptance remains required for translation/runtime claims.

## Verification update — 2026-10-20 (Stage 289)

The focused fact `Identity_user_and_admin_lookup_match_unicode_and_ascii_email_domains` was executed and passed **1/1**, exit 0, duration 1 second under stable .NET SDK 10.0.400 using the existing Release `net10.0` test assembly. The stable-SDK rerun used local process/IPC access after the sandboxed runner hit the known 90-second testhost timeout. The fixture uses EF Core InMemory, so this resolves only the prior assertion-result gap; it does not provide PostgreSQL/SQL Server/Oracle runtime evidence. A preceding default `dotnet` run selected .NET SDK 11.0.100-rc.2.26504.105 and emitted preview-SDK, NU1900 and existing EF1002 warnings; no project target or SDK installation was changed. See Stage 289 for detail.

## Remaining search gaps

- Stage 268 later verified the original Identity U-label-query/A-label-stored repository path on PostgreSQL 18.6 and SQL Server LocalDB. Stage 290 verifies the reverse alias direction through the PostgreSQL API. Oracle runtime remains unverified.
- Phone normalization/matching is not adopted by these Identity lookups; phone remains outside this slice.
- This work does not complete Party/Contacts owner adoption, duplicate candidate discovery, or the overall Shared Foundations goal. Historical strict DoD remains **2/37**, not an overall completion percentage.
