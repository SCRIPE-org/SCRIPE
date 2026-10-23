# Stage 242 — HRMS lookup pagination guard (2026-10-18)

**State:** PARTIAL — code changed and owning Infrastructure project builds; focused tests could not be executed because this host's VSTest testhost handshake fails before discovery/execution (Stage 241 evidence).

## Change and behavior

`SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs`, `GetPagedCoreAsync` now clamps `pageSize` to 100, in addition to the existing lower-bound clamp. It computes the page offset using `long`, returns an empty page with the already-scoped `TotalCount` when the offset is beyond the result set, and casts only an in-range offset for EF `Skip`.

Before: an internal caller could request an unbounded page size, and `(page - 1) * pageSize` could overflow `Int32` for a very large page, causing provider-dependent paging failure. After: all repository callers, including the shared `hrms.staff-member` lookup, have a bounded page and an overflow-safe offset. Tenant and soft-delete predicates remain applied before count and page selection; no query filters or authorization decisions changed.

## Ownership and compatibility

This is an HRMS Infrastructure repository correction, not a Core persistence abstraction. Both the normal list and scoped lookup repository paths share this helper, so every caller is bounded. The HRMS list controller already caps the public page-size upper bound; the repository now enforces it for internal callers as well. Requests above 100 now return at most 100 rows, consistent with SCRIPE's repository-wide pagination rule.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

Command:

`dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build src\Modules\Hrms\Hrms.Infrastructure\Hrms.Infrastructure.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal`

**Exit 0.** Build succeeded with 0 warnings and 0 errors (8.71 seconds). No database operation ran. Tests were not run for this change; the Finance acceptance and discovery testhost failures are recorded in Stage 241, and no test-pass claim is made here.

No Party source changed. No migration, commit, branch operation, or remote operation was performed. This change remains uncommitted pending relevant executable tests.

## API host integration build

The API host Release build also completed after the HRMS change:

`dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build src\Host\API\API.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal`

**Exit 0**, 0 errors, 14 warnings, 2:20.89. The build includes the updated HRMS Infrastructure assembly and API host. Warnings were in existing Identity `GuardianTriggerSeeder.cs` EF1002 raw-SQL sites and pre-existing Integrations migration type names; none were in the changed HRMS repository. This is a build result only; it does not replace the blocked VSTest acceptance evidence.
