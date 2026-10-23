# Stage 256 — Exact hierarchy scope in Identity and HRMS lookups

**State:** Implemented; focused repository tests passed in the recorded default configuration. PostgreSQL/HTTP hierarchy behavior and a current Release verification remain unverified.

## Verified problem

The shared lookup registry resolves an explicit list of tenants the caller may access, including authorized hierarchy tenants. Identity User and HRMS Staff lookup queries then relied on ambient EF tenant filters, which can be narrower than that resolved list. Identity Admin search already used the resolved list, but its ID resolution used the generic ambient-filtered repository method. The page and by-ID paths could therefore disagree: an authorized hierarchy row could be omitted from search or resolve as missing.

## Change

The owning Identity and HRMS repository contracts now expose lookup-specific scoped methods. Their implementations apply the exact registry-resolved tenant list in SQL, explicitly restore soft-delete exclusion when bypassing ambient filters, and use the same scope for paged search and ID resolution. Platform scope handles each entity's tenant ownership semantics explicitly. Existing generic repository methods keep their existing behavior. Search remains no-tracking, bounded, and deterministically ordered.

Identity User and Admin providers and the HRMS Staff provider now use those scoped methods for both search and selected-ID resolution. Repository-level EF InMemory tests cover home/authorized-child inclusion, sibling exclusion, deleted-row exclusion, and the applicable platform-row behavior. Provider tests were updated to assert the lookup-specific paths.

## Files touched by this slice

- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Interfaces/IUserRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Interfaces/IAdminRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/UserRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityUserLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityAdminLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Interfaces/IStaffMemberRepository.cs`
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs`
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsStaffLookupProvider.cs`
- `SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityUserLookupHierarchyRepositoryTests.cs`
- `SCRIPE-Backend/tests/Hrms.Application.Tests/EntityLookup/HrmsStaffLookupHierarchyRepositoryTests.cs`
- Existing Identity and HRMS provider tests updated for the new repository contracts.
- `SCRIPE-Backend/tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj` adds the already-used EF Core InMemory test provider to the HRMS test project only.

No Party-owned source, tests, migrations, or UI were changed in this slice. No database was accessed. No migration was generated or applied. No commit was made.

## Verification evidence

Earlier focused test runs after these changes (from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, with `--no-restore`) completed successfully:

| Command | Result | Evidence level |
|---|---|---|
| `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-restore` | PASS: 353 passed, 1 skipped, 0 failed; exit 0. One PostgreSQL audit fact was environment-gated. | E2 — executed repository tests; hierarchy cases use EF InMemory. |
| `dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj --no-restore` | PASS: 255 passed, 1 skipped, 0 failed; exit 0. One PostgreSQL fact was environment-gated. | E2 — executed repository tests; hierarchy cases use EF InMemory. |

A subsequent Release-mode rerun in this checkpoint did **not** produce a usable verification result. Without CLI telemetry opt-out, .NET SDK initialization failed because registry access was denied. With telemetry disabled, the first command exited 1 after package advisory output without a visible terminating diagnostic; a bounded output-capture retry stalled and was interrupted. This is not counted as a pass or as evidence of a source defect. The available earlier Release solution build process ended before its exit code could be retrieved; no build result is claimed here.

The existing PostgreSQL HTTP FLS and tenant tests recorded in earlier stages do not establish hierarchy-child inclusion for these newly changed repository paths. PostgreSQL hierarchy integration remains NOT_RUN in this slice. EF InMemory evidence does not certify PostgreSQL, SQL Server, or Oracle translation/runtime behavior.

Warnings observed in the attempted Release run include .NET SDK `11.0.100-rc.2.26504.105` preview selection and existing NU1902/NU1903 package advisories. The project target was not changed by this slice.

## Remaining risk and follow-up

- Confirm exact hierarchy paging and ID resolution over PostgreSQL through the existing API/integration harness; no new DB setup is authorized by this report.
- Run the changed projects in a Release-capable environment where .NET CLI startup and testhost completion are observable.
- Review the scoped `IgnoreQueryFilters` paths for any module-specific global filters beyond tenant and soft-delete semantics before treating this as a complete security gate.
- The backend nested Git metadata remains inaccessible at `D:\01_PROJECTS\SCRIPE\.git\modules\SCRIPE-Backend` (`Permission denied`), so this slice's branch/baseline and Git diff provenance could not be verified. Do not infer a clean or isolated backend worktree from the root repository status.

## Goal status

This closes one bounded hierarchy-scope correctness gap in two non-Party lookup adopters. It does not complete shared-search adoption, PostgreSQL acceptance, provider certification, Party handoff, or the overall Shared Foundations goal. Historical strict DoD remains **2/37**; no aggregate completion percentage is asserted.
