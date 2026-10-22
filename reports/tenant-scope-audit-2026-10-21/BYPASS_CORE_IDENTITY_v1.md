# Core and Identity-family query-filter bypass re-audit (2026-10-22)

## Scope and method

This is a static source review of the current checkout. Droprompt was skipped because the configured helper was unavailable. I searched non-migration, non-seeding C# source under `SCRIPE-Backend/src/Core` and the `Identity`, `Entitlements`, `OrganizationCore`, and `PartyKernel` modules for `IgnoreQueryFilters`, then inspected all enclosing executable call sites in the matches. The scoped inventory is **51 files, 165 text matches: 135 code-context lines and 30 comments/XML documentation lines**. This is not a repository-wide or runtime review. `git -C SCRIPE-Backend status` could not run because the parent workspace denied access to the submodule Git directory.

## High-priority finding: role ID endpoints do not restore tenant scope

`Identity.Infrastructure/Persistence/Repositories/RoleRepository.cs:24-33` implements `GetWithPermissionsAsync` as `DbSet.IgnoreQueryFilters().Where(r => r.Id == id && !r.IsDeleted)`, with no `TenantId` predicate. It loads the full role and its permission graph.

Three request paths consume it without checking the target role’s tenant:

- `Identity.Application/Queries/Role/GetRoleByIdQueryHandler.cs:34-54` decrypts the supplied ID, fetches the role, and maps the role plus permission graph. It has no `IDataScopeService`, current-user, or tenant-scope check.
- `Identity.Application/Queries/Role/GetRolePermissionsQueryHandler.cs:35-71` accepts either a raw GUID or encrypted ID, fetches the role, and returns its permissions. It has no target-tenant check.
- `Identity.Application/Commands/Role/CloneRoleCommandHandler.cs:31-82` fetches the source role, filters copied permissions by the caller’s permission names, then sets the new role’s `TenantId = sourceRole.TenantId`. It does not validate source or destination tenant authority.

`Host/API/Controllers/Identity/RolesController.cs:130-165,328-342` exposes the role read routes behind only `[PermissionRequired("roles.view")]` and cloning behind only `[PermissionRequired("roles.create")]`. `Core.Application/Authorization/PermissionAuthorizationHandler.cs:46-89` checks that the actor is an admin with the permission and enforces the PlatformOnly catalog restriction; it has no target-resource or tenant comparison. No general pipeline validator that checks role target scope was found in these handler/controller paths. Therefore source inspection supports a cross-tenant role/permission disclosure for a caller who has the action permission and knows a target role ID, plus a foreign-tenant role creation path for a caller with `roles.create` who knows a source ID. Encryption is not a scope check; the permission endpoint explicitly accepts raw GUIDs. I did not reproduce these paths against a running API or database.

Coverage is weak: `tests/Identity.Application.Tests/GetRolePermissionsQueryHandlerTests.cs` tests encrypted/raw ID parsing and happy-path mapping, with no tenant boundary case. No `GetRoleByIdQueryHandler` or `CloneRoleCommandHandler` test file was found under `SCRIPE-Backend/tests/Identity.Application.Tests`. `AuthorizationRefusalCoverageTests.cs:478-555` places the clone handler in the `ScopeOnlyDecisions` inventory, not in a refusal-test list; its rationale says `IsSystemProtectedAdmin` decides whether a system role may be cloned across tenants. The handler actually uses that flag only to bypass permission-copy filtering and does not check the source role's tenant, so the inventory rationale overstates the implemented target-scope guard. The inventory is not runtime proof. No focused clone test was found.

## Other scope conclusions

- **Generic Core repository helper:** `Core.Infrastructure/Persistence/Repositories/Repository.cs:184-192` exposes `AsQueryableIgnoreFilters`/`AsNoTrackingIgnoreFilters`, which remove all EF filters and restore only `!IsDeleted`. They are convenience methods, not tenant-safe by themselves. Each caller must add tenant or authorized-ID scope. `TenantHierarchyQueryExtensions.cs:40-41` restores the supplied accessible tenant-ID list but not soft-delete or other filters. No production caller of that extension was found in the prior repository-wide caller search, so it is a latent helper hazard rather than an observed read path.
- **Core audit and cleanup:** `Core.Infrastructure/Services/AuditService.cs:155-177` bypasses filters for exact audit-log ID idempotency checks in outbox processing. `Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs:172-181` is an intentional system retention sweep with explicit deleted/cutoff/batch predicates. Neither returns tenant data to a caller.
- **OrganizationCore lookups:** `BranchRepository.cs:58-66,112-120` and `TeamRepository.cs:51-58` bypass only after the lookup registry returns an authorized tenant-ID list, then reapply the exact tenant list and soft-delete predicate. Those paths depend on the registry producing a correct list; the previously confirmed hierarchy target-access flaw remains relevant to hierarchy grants. `OrganizationCoreDbContext.cs:83-87` removes old search terms only for IDs from tracked Branch rows in its save path. `BranchRepository.cs:387-401` is a cross-tenant index-maintenance batch; it filters deleted rows and batches by ID, and does not expose rows to request callers.
- **PartyKernel:** `PartyPersonRepository.cs:134-138` and `PartyOrganizationRepository.cs:176-180` include explicit `TenantId`, party ID, and optional exclusion ID. `PartyIdentityAuditReader.cs:22-29,75-84` scopes roots and profile rows by the requested tenant and uses cross-tenant lookups only to count mismatched references for integrity diagnostics. It does not project foreign party details.
- **Identity login and account recovery:** `AdminRepository.cs:34-54,744-966` and `UserRepository.cs:18-83` deliberately support unauthenticated login, token verification, password reset, SSO, phone lookup, and workspace discovery. Tenant-specific login/password-reset paths add an exact tenant predicate; cross-tenant workspace discovery is an intentional authentication flow and subsequent handlers require the appropriate credentials/token or workspace choice. `DependencyInjection.cs:379-396` uses exact principal IDs for auth-time entity resolution. Global username/email/phone existence methods can reveal account-existence bits if callers return distinct responses; this is an authentication/privacy concern, not evidence of row data disclosure. No runtime enumeration test was performed.
- **Identity direct-ID operations:** `AdminRepository.GetWithRolesAsync` is ID-only, but reviewed admin query/command handlers include explicit `IDataScopeService` checks, self settings use the authenticated admin ID, and transfer/protection flows compare tenant ownership. The earlier `FILTER_BYPASS_REVIEW_v2.md` and hierarchy report contain those exact caller paths. `RoleRepository.GetWithPermissionsAsync` is the exception found in this pass: the three routes above omit the target-scope check.
- **Identity permission repositories:** tenant permission methods in `TenantPermissionRepository.cs:24-159` reapply explicit tenant IDs or a supplied tenant-ID list. `TenantDomainRepository.cs:56-84` uses global domain lookup for routing/uniqueness and explicit tenant ID for tenant enumeration and cleanup. `TenantRepository.cs:27-31,180-195` has exact-ID hierarchy lookup and explicit tenant permission counts; `CountChildrenAsync` does not exclude `IsDeleted`, so it conflicts with accepted ADR-023 quota lifecycle. `RoleRepository.cs:52-66,216-220` uses explicit tenant predicates for super-admin role/count paths; role-permission management paths keyed only by role IDs require caller-side role authorization. The `Role` ID detail, permissions, and clone callers do not provide that authorization.
- **Recycle-bin paths:** `RecycleBinRepository.cs` and `.Restore.cs`, the matching interface, and the Identity recycle-bin handlers bypass tenant and soft-delete filters intentionally. The request handlers filter tenant-owned records to the caller tenant and gate tenant deletion/restore/cascade operations as platform-only. Repository methods alone are privileged and must remain behind those handlers. Reviewed tests cover selected branches but not every tenant-null/platform claim construction invariant.
- **Background jobs and Entitlements:** `IdentitySoftDeleteCleanupJob`, `IdentityUserDataAnonymizer`, `SignupSessionRepository` cleanup queries, `QrLoginSessionRepository` cleanup, `UserSubscriptionReconciliationJob`, `SignupReconciliationSweepJob`, `TenantHealthScoreJob`, and `AnalyticsSnapshotJob` are cross-tenant system jobs. They use explicit status/soft-delete/tenant/month/cutoff predicates as appropriate; intentional global summaries are aggregate/job-only. `AnalyticsSnapshotRepository.cs:23-227` has explicit tenant predicates for tenant reads and batch upserts; platform/cohort/paged aggregates are global summary APIs and must be reachable only by their platform-authorized query handlers.
- **Entitlements billing repositories:** `InvoiceRepository.cs:87-142` limits bypasses to authenticated Stripe webhook lookup, job-only overdue invoices, and a global invoice sequence projection; normal list/detail reads retain the ambient tenant filter or explicit tenant ID. `CommissionInvoiceRepository.cs:22-112`, `CommissionLedgerRepository.cs:20-121`, `CommissionChargeAttemptRepository.cs:15-35`, `RecurringBillingAttemptRepository.cs:14-33`, `PaymentTransactionRepository.cs:46-53`, and `SubscriptionRepository.cs:53-416` use explicit tenant IDs, globally unique gateway/event/idempotency keys, exact entity IDs after a scoped parent lookup, system jobs, or scalar sequences. The exception is the `GetForSystemChargeAsync` use from an HTTP retry handler; unlike an unguarded bypass, `RetryCommissionInvoiceChargeCommandHandler.cs:26-47` performs an explicit caller-tenant comparison and permits null-tenant access only for `IsSystemProtectedAdmin`. This is source-level guard evidence, not a runtime authorization test.
- **Comment-only matches:** `Core.Application/Abstractions/EntityLookupScope.cs`, `IEntityLookupRegistry.cs`, `Identity.Domain/Interfaces/IRecycleBinRepository.cs`, and comments in lookup providers and handlers describe the bypass contract; their matches are documentation, not executable calls.

## Exact inventory

The 51 matching files inspected in this scoped pass:

- `SCRIPE-Backend/src/Core\Core.Application\Abstractions\EntityLookupScope.cs`
- `SCRIPE-Backend/src/Core\Core.Application\Abstractions\IEntityLookupRegistry.cs`
- `SCRIPE-Backend/src/Core\Core.Infrastructure\BackgroundJobs\SoftDeleteCleanupJob.cs`
- `SCRIPE-Backend/src/Core\Core.Infrastructure\Extensions\TenantHierarchyQueryExtensions.cs`
- `SCRIPE-Backend/src/Core\Core.Infrastructure\Persistence\Repositories\Repository.cs`
- `SCRIPE-Backend/src/Core\Core.Infrastructure\Services\AuditService.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Application\Commands\Commissions\RetryCommissionInvoiceCharge\RetryCommissionInvoiceChargeCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\BackgroundJobs\AnalyticsSnapshotJob.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\BackgroundJobs\SignupReconciliationSweepJob.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\BackgroundJobs\TenantHealthScoreJob.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\BackgroundJobs\UserSubscriptionReconciliationJob.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\AnalyticsSnapshotRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionChargeAttemptRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionInvoiceRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionLedgerRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\InvoiceRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\PaymentTransactionRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\RecurringBillingAttemptRepository.cs`
- `SCRIPE-Backend/src/Modules/Entitlements\Entitlements.Infrastructure\Persistence\Repositories\SubscriptionRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Commands\Admin\RemoveRoleFromAdminCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Commands\Admin\SyncAdminRolesCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Commands\Auth\RequestMagicLinkLoginCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Commands\RecycleBin\BulkRestoreDeletedItemsCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Commands\RecycleBin\RestoreDeletedItemCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Queries\Admin\GetAdminRolesQueryHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Queries\RecycleBin\GetDeletedItemsQueryHandler.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Services\IdentityAdminLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Services\IdentityEntityExistenceChecker.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Application\Services\IdentityUserLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Domain\Interfaces\IRecycleBinRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\BackgroundJobs\IdentitySoftDeleteCleanupJob.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Compliance\IdentityUserDataAnonymizer.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\DependencyInjection.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\AdminRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\QrLoginSessionRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\RecycleBinRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\RecycleBinRepository.Restore.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\RolePermissionRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\RoleRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\SignupSessionRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\TenantDomainRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\TenantPermissionRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\TenantRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\UserGroupRepository.cs`
- `SCRIPE-Backend/src/Modules/Identity\Identity.Infrastructure\Persistence\Repositories\UserRepository.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore\OrganizationCore.Infrastructure\Persistence\OrganizationCoreDbContext.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore\OrganizationCore.Infrastructure\Persistence\Repositories\BranchRepository.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore\OrganizationCore.Infrastructure\Persistence\Repositories\TeamRepository.cs`
- `SCRIPE-Backend/src/Modules/PartyKernel\PartyKernel.Infrastructure\Persistence\PartyIdentityAuditReader.cs`
- `SCRIPE-Backend/src/Modules/PartyKernel\PartyKernel.Infrastructure\Persistence\Repositories\PartyOrganizationRepository.cs`
- `SCRIPE-Backend/src/Modules/PartyKernel\PartyKernel.Infrastructure\Persistence\Repositories\PartyPersonRepository.cs`

The list is the exact filename inventory from this search; detailed review depth follows the path families above. It does not claim all transitive callers or runtime behavior were exercised.
