# Permission, seeder, and quota boundary challenge — 2026-10-22

Independent read-only challenge of current permission, role-seed, feature-seed, and quota paths, compared with the existing audit package. This is a targeted source/test-tree review, not a complete API/runtime audit. No application code was changed. Droprompt was skipped because `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` is unavailable in this environment.

## Result

This pass found **no additional distinct authorization or quota defect** beyond the findings already recorded in `PERMISSION_QUOTA_REAUDIT_v1.md`, `ROLE_SCOPE_REVIEW_v1.md`, `QUOTA_LIFECYCLE_REFRESH_2026-10-22.md`, `ENTITLEMENT_QUOTA_REVIEW_v2.md`, and `TENANT_WRITE_PATHS_REVIEW_v2.md`. Targeted reinspection supports those reports' central claims. The findings below are a source-level reconciliation and boundary check, not new issues to count separately.

## Cross-checks

### Organization CRUD permissions are action gates, not data grants

- `SCRIPE-Backend/src/Host/API/Controllers/OrganizationCore/BranchesController.cs:23,38-39,71-72,83-84,107-108,133-134` applies authentication plus `branches.view/create/update/delete` to ordinary CRUD endpoints. `DepartmentsController.cs:23,38-39,58-59,70-71,94-95,120-121` does the same for Department CRUD.
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Providers/OrganizationCorePermissionProvider.cs:111-143,195-227` registers those four CRUD permissions. They contain no branch/department target set or effective interval; they cannot substitute for the accepted explicit grants and independent membership model.
- Creation handlers independently derive the tenant from `ICurrentUser.TenantId` and validate related Branch/BusinessUnit/Department references through tenant-filtered repositories (`CreateBranchCommandHandler.cs:44-62`; `CreateDepartmentCommandHandler.cs:44-105`). This supports same-tenant structural checks for these writes; it does not establish per-Branch/Department authorization, pair grants, or query-level row filtering.
- Branch `search-index/backfill` remains a special exception: it is authenticated/rate-limited but has no `PermissionRequired` attribute (`BranchesController.cs:58-65`). The prior `BACKEND_REVIEW_v1.md:150` already records the role-name based `IsSuperAdmin` guard and its limits. This is not a new finding from this pass.

### Tenant-admin role seeding does not create inner-scope grants

- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/RoleAndAdminSeeder.cs:184-256` adds each non-PlatformOnly permission to a tenant's permission pool and adds missing permissions to its tenant-superadmin role with `ScopeOverride = "hierarchy"`.
- This is broad action/tenant-hierarchy permission seeding, not a Branch or Department grant. Existing report `HIERARCHY_REVIEW_v1.md` correctly separates these concepts. The assignment handler's raw `ScopeOverride` persistence, missing allowlist/grantor ceiling, and unverified target-role tenant boundary remain as described in `ROLE_SCOPE_REVIEW_v1.md`; this challenge found no source change that closes them.
- Therefore the tenant-admin seed must not be described as having Branch/Department data scope merely because its permissions carry `hierarchy`.

### Feature definitions and quota values are configuration, not proof of enforced capacity

- `OrganizationCoreFeatureProvider.cs:14-28` declares module switches and Branch/Department/Team limits. `EditionSeeder.cs:520-521,563-564,606-607,649-650` and later edition entries seed tier-dependent values. These are plan/catalog defaults; they do not prove a particular tenant's effective cap. No Branch/Department group-pool reservation is expected under ADR-038; per-tenant atomic reservation is still missing.
- `FeatureSeeder.cs:47-78` is insert-only for existing feature definitions (except hiding three internal keys). A provider/default edit alone therefore does not reconcile an already-seeded Feature row. This behavior is already noted in `QUOTA_LIFECYCLE_REFRESH_2026-10-22.md`; it is not a newly discovered break in the no-database greenfield premise.
- `FeatureChecker.cs:49-60,114-175,184-190` resolves a tenant override before active subscription edition values and provider fallback, but parses the limit as an `int` and returns `-1` when missing/malformed; resolver exceptions become an empty value set. `SetFeatureOverrideCommandHandler.cs:181-188` accepts any parseable integer for numeric values. `CreateBranchCommandHandler.cs:65-81` and `CreateDepartmentCommandHandler.cs:59-76` treat all negative limits as unlimited and perform count-then-insert. These concrete paths confirm the existing fail-open, sentinel, and race findings; they conflict with the accepted ADR-034–036 semantics.
- The `features.override` permission is PlatformOnly in `EntitlementsPermissionProvider.cs:61-69`, and `TenantFeaturesController.cs:66-105` gates override endpoints on that permission. Thus source evidence does **not** support saying that an ordinary tenant administrator can directly set a tenant cap via this route. The platform override remains high impact and weakly validates numeric state, as already reported.
- `QuotaCounterProvisioner.cs:30-47,163-216` does not atomically reserve Branch/Department per-tenant caps. The shared pool should remain tenant-only per ADR-038; its explicit root/member reservation is a separate child-tenant gap. Do not conflate organization-resource quotas with the child-tenant pool.

## Test evidence inspected

Reviewed (source only):

- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Commands/CreateBranchCommandHandlerTests.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Commands/CreateDepartmentCommandHandlerTests.cs`
- `SCRIPE-Backend/tests/Identity.Application.Tests/AssignPermissionsToRoleCommandHandlerTests.cs`
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/Quota/QuotaCounterAtomicityTests.cs`
- `SCRIPE-Backend/tests/Entitlements.Application.Tests/Quota/QuotaProvisioningAndFailClosedTests.cs`

The OrganizationCore handler tests use mocked feature limits and do not demonstrate finite/zero/unlimited boundary behavior, concurrent last-slot contention, or scope-grant enforcement. The quota-counter tests cover a different reservation subsystem, not Branch/Department count-and-create. Role assignment tests do not establish the runtime scope ceiling. No tests were run during this challenge; these statements are based on inspected test source and the existing reports, not execution output.

## Confidence and limits

Confidence is **high** that the inspected current source matches the scoped claims above, because the call sites, controller attributes, providers, seeders, and handler branches were directly re-read. Confidence is **moderate** for the negative statement that no further distinct gap exists: the review was limited to the cited OrganizationCore, Identity role-seeding, Entitlements feature/override/quota paths and existing audit artifacts. It did not execute an API attack, inspect deployed data/configuration, or exhaustively inspect every permission-bearing endpoint, provider migration, startup ordering, or background job.
