# `IgnoreQueryFilters()` review — 2026-10-21 (targeted, read-only)

## Verdict

One confirmed tenant-scope write path was found. `UploadLogo` is permission-gated but does not validate the target tenant against the caller before updating it. Other reviewed bypasses mostly fall into explicit tenant-list lookups, login/tenant discovery, or platform maintenance. Several are broad system operations by design, but their security depends on server-side job/permission boundaries and are not equivalent to a reusable tenant-safe repository API.

No application source or tests were changed, no migrations were run, and this specialist pass ran no tests. Droprompt was skipped because the repository helper `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` was not available in this environment; the repository instruction allows proceeding with local reasoning and noting the skip.

## Confirmed finding: cross-tenant tenant-logo/settings write

`SCRIPE-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs:646-665` exposes `POST /tenants/{id}/logo`, protected by `[AdminOnly]` and `[PermissionRequired("tenants.update")]`. The permission authorization handler checks that the authenticated admin has the permission, but does not receive or validate a target tenant resource (`Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs:53-79`). The `tenants.update` catalog definition has no `PlatformOnly` flag (`Modules/Identity/Identity.Infrastructure/Providers/IdentityPermissionProvider.cs:323-332`); tenant bootstrap can grant tenant roles non-platform permissions. Other tenant mutation handlers call `IDataScopeService.GetAccessibleTenantIdsAsync("tenants.update")`; the logo handler does not.

`UploadTenantLogoCommandHandler.Handle` decrypts the caller-supplied tenant ID and calls `ITenantRepository.GetByIdWithSettingsAsync` without a caller scope check (`Modules/Identity/Identity.Application/Commands/Tenant/UploadTenantLogoCommandHandler.cs:47-63`). The repository deliberately ignores all query filters then selects by ID alone (`Modules/Identity/Identity.Infrastructure/Persistence/Repositories/TenantRepository.cs:27-33`). It writes that tenant's `Settings.LogoUrl` after uploading a file (`UploadTenantLogoCommandHandler.cs:91-124`). Therefore a tenant admin who holds `tenants.update` and supplies a valid encrypted ID for a tenant outside their accessible set can change that tenant's login branding. This is a confirmed code-path authorization gap; no live exploit was run.

The current test `SCRIPE-Backend/tests/Identity.Application.Tests/UploadTenantLogoCommandHandlerTests.cs:46-89` verifies file registration and the intentionally null `MediaFile.TenantId`; it mocks the repository and has no caller identity or wrong-tenant refusal case. It does not cover the tenant ownership boundary. The controller's opaque ID is an input constraint, not authorization.

**Recommendation:** inject `ICurrentUser`/`IDataScopeService` into the handler, resolve the permitted target tenant set for `tenants.update`, and return masked NotFound when the target is outside it. Add a handler refusal test and an API integration test with tenant A calling a tenant B logo route. Keep the registered public file semantics separate from the authorization to mutate the tenant record.

## Other reviewed bypass families

| Purpose | Evidence and classification |
|---|---|
| Authentication and account recovery | Admin repository lookups (`AdminRepository.cs:34-54, 744-806, 809-842, 873-966`) deliberately search without the ambient tenant during login, setup, magic-link, OTP, password-reset, and workspace discovery. Login by tenant ID applies an exact tenant or platform-only predicate. Cross-tenant discovery is a deliberate authentication flow; subsequent handlers require the corresponding token/OTP or explicit workspace choice. User lookups (`UserRepository.cs:21-84`) also operate without a tenant filter; user username/email are configured as global unique indexes (`Configurations/UserConfiguration.cs:39-40`), while SSO lookup applies supplied TenantId. No authenticated cross-tenant data leak was demonstrated in these call paths. Phone lookup/uniqueness is global; keep it behind unauthenticated verification flows and non-enumerating responses. |
| Admin direct-ID reads and mutations | `AdminRepository.GetWithRolesAsync` (`AdminRepository.cs:108-112`) is ID-only after bypass; `GetAdminByIdQueryHandler` performs a data-scope check and strips roles/permissions outside the caller's accessible tenants (`Identity.Application/Queries/Admin/GetAdminByIdQueryHandler.cs:38-115`; targeted regression tests in `tests/Identity.Application.Tests/GetAdminByIdQueryHandlerTests.cs`). `GetByIdIgnoreFiltersAsync` is used by self-settings and transfer flows; transfer and protection-transfer handlers explicitly compare the target TenantId to the caller unless protected platform admin (`Commands/Admin/TransferAdminCommandHandler.cs:62-82`; `TransferProtectionCommandHandler.cs:56-78`). The self-settings query uses the authenticated user's own ID (`Queries/Tenant/GetMyAdminSettingsQueryHandler.cs:37-44`). No leak confirmed there. |
| Tenant administration | `TenantRepository.GetByIdWithSettingsAsync` is unsafe as a generic method because it bypasses all filters (`TenantRepository.cs:27-33`); its three uses include one confirmed unsafe upload path above, self-branding based on `ICurrentUser.TenantId` (`GetMyTenantBrandingQueryHandler.cs:49-76`), and domain/code resolution where the tenant is first resolved by a verified domain or code (`ResolveTenantByDomainQueryHandler.cs:48-78`). `UpdateTenant`, `UpdateTenantSettings`, `UpdateTenantPermissions`, delete, and domain handlers contain explicit tenant/data-scope checks. |
| Recycle bin and restore | Repository reads/restores intentionally bypass soft-delete and tenant filters. Request handlers apply caller TenantId to admins/users/roles/groups; tenant listing/restore/cascade is restricted to a null-TenantId platform caller (`GetDeletedItemsQueryHandler.cs:47-63`; `RestoreDeletedItemCommandHandler.cs:64-90, 104-137`; `BulkRestoreDeletedItemsCommandHandler.cs:59-116`). Controller adds AdminOnly plus `recycle_bin.view`/`recycle_bin.restore` (`Host/API/Controllers/System/RecycleBinController.cs:19-80`). Repository predicates include tenantId for tenant-owned restore targets (`RecycleBinRepository.Restore.cs:30-106, 180-226`). Platform authority is inferred from null TenantId in the handler, so the route and claim-construction invariant are important; tests reviewed here do not prove every null-TenantId principal is a platform admin. |
| DSR export, review and erasure | `DataSubjectRequestRepository.GetApprovedForExecutionAsync` and export cleanup are system job sweeps (`Compliance.Infrastructure/Persistence/Repositories/DataSubjectRequestRepository.cs:28-63`). `GetWithHistoryForUpdateAsync` is ID-only for jobs, but three HTTP handlers re-check `dsr.TenantId == currentUser.TenantId` before update (`Compliance.Application/Commands/Dsr/{Review,Cancel,ConfirmErasure}CommandHandler.cs`, each near lines 20-30); background escalation operates on job-selected rows. Module providers/anonymizers use subject ID with `IgnoreQueryFilters`, not TenantId (`ComplianceUserDataProvider.cs:26-76`; `ComplianceUserDataAnonymizer.cs:28-43`; CustomFields provider/anonymizer at respective lines 68-124 and 53-78). DSR execution passes SubjectId and SubjectType but not DSR.TenantId into those interfaces (`Compliance.Infrastructure/BackgroundJobs/DsrExecutionJob.cs:90-118`). The review did not prove a collision-based cross-tenant exposure; however, tenant ownership cannot be independently re-applied at this seam, so safety relies on globally unique subject IDs and correct subject identity mapping. No such cross-tenant uniqueness guarantee was found for arbitrary custom-field OwnerEntityId. Add TenantId to the provider/anonymizer contract and match it in every module. |
| Hierarchy-aware query extension | `Core/Core.Infrastructure/Extensions/TenantHierarchyQueryExtensions.cs:12-42` calls `IgnoreQueryFilters` then filters only by the supplied accessible tenant ID list. It therefore also bypasses soft-delete and any other global filters; it does not itself add `!IsDeleted`. No production source caller of `WithTenantHierarchy()` was found, so this is a latent helper risk rather than an observed endpoint leak. Callers must prove list authorization and restore soft-delete/other invariants. |
| OrganizationCore and HRMS hierarchy lookups | Branch/Team/Staff lookup methods bypass ambient tenant filtering only after obtaining a registry-authorized tenant list and then apply explicit tenant and soft-delete predicates (`OrganizationCore/.../BranchRepository.cs:58-66,112-120`; `TeamRepository.cs:48-58`; `Hrms/.../StaffMemberRepository.cs:40-68,86-105`). These are reviewed as scoped lookup paths. Branch search-term deletion/creation uses IDs from already tracked branches inside the DbContext save path (`OrganizationCoreDbContext.cs:83-87`); no request-supplied tenant list was found in that method. |
| Entitlements and billing | Tenant-facing repository paths pair bypass with an explicit TenantId or internal token/idempotency key: subscription lookups (`SubscriptionRepository.cs:54-63`), commission ledger tenant query (`CommissionLedgerRepository.cs:20-26,38-44`), analytics snapshots (`AnalyticsSnapshotRepository.cs:23-59,100-110`), and invoice stripe lookup (`InvoiceRepository.cs:89-94`). Unbounded retry/reconciliation sweeps and invoice overdue/sequence methods are system jobs (`UserSubscriptionReconciliationJob.cs:77-170`; `InvoiceRepository.cs:113-139`; `CommissionInvoiceRepository.cs:56-111`; `RecurringBillingAttemptRepository.cs:18-33`). Sequence-number max queries reveal only an aggregate integer. No request-controlled tenant leak was established. |
| Integrations, communication, marketplace and plugins | Webhook retry/cleanup/stat queries are system workers or explicitly derive delivery-log rows from tenant-owned subscriptions (`WebhookRepository.cs:202-221,347-390,408-420`); direct webhook ID lookup at line 28 is not used by a request-facing caller in the reviewed source search. API-key stats/quota reset/alerts sweep all keys and update by key ID in dedicated jobs (`ApiKeyStatsAggregatorJob.cs:27-75`; `ApiKeyQuotaResetJob.cs:28-45`; `ApiKeyQuotaAlertJob.cs:29-49`). Scheduled emails and marketplace payouts are cross-tenant batch jobs that use each row's TenantId (`SentEmailLogRepository.cs:98-106`; `PayoutBatchJob.cs:62-82`). Plugin cleanup intentionally compares all installations and data rows (`PluginDataCleanupJob.cs:26-36`). These are appropriate only as trusted system jobs; they must not be exposed through user query paths. |
| Custom fields and party records | Global-definition collision preflight and data migrations deliberately scan across tenants (`CustomFieldRepository.cs:93-103,135-146`; `FieldGroupRepository.cs:56-71`; `Backfill*` and type-migration handlers). Cross-tenant option-set usage count is for blocking destructive set deletion (`OptionSetVersionRepository.cs:68-95`). Entity-reference cleanup intentionally searches by stable target type+ID across tenants on a domain delete event (`EntityReferenceCleanupService.cs:50-65`); event TenantId is documented but not part of these predicates, so duplicate target IDs across tenants could clear unrelated references. Party identity checks and duplicate probes include explicit TenantId (`PartyIdentityAuditReader.cs:22-29,75-84`; `PartyPersonRepository.cs:130-138`; `PartyOrganizationRepository.cs:172-180`). |
| Core audit and soft-delete maintenance | Audit idempotency reads use exact globally unique AuditLog.Id for outbox redelivery (`Core.Infrastructure/Services/AuditService.cs:151-158,171-178`). Soft-delete cleanup hard-deletes only rows marked deleted and older than configured cutoff, in a capped maintenance batch (`Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs:173-181`). Generic repository methods `AsQueryableIgnoreFilters`/`AsNoTrackingIgnoreFilters` remove all EF filters and append only `!IsDeleted` (`Core.Infrastructure/Persistence/Repositories/Repository.cs:184-191`); they are broad reusable escape hatches. Current helper use sites must always add tenant predicates where called from request paths. |

## Test and verification evidence

This was a source review; no test command was run in this pass. Relevant existing evidence includes:

- `tests/Identity.Application.Tests/UploadTenantLogoCommandHandlerTests.cs:46-89` covers logo registration but not wrong-tenant refusal (it mocks the tenant repository and handler has no current-user dependency).
- `tests/Identity.Application.Tests/GetAdminByIdQueryHandlerTests.cs` covers trimming other-tenant roles from an admin response.
- `tests/AuthorizationGates.Tests/IdentityAdminAndTenantDomainOwnershipRefusalTests.cs` covers cross-tenant admin transfer and tenant-domain ownership refusals, not logo upload.
- `tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs` checks normal tenant query-filter behavior; it does not verify these explicit bypass call paths.
- `tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs` exercises hierarchy lookup scope, and `tests/OrganizationCore.Application.Tests/Persistence/*AcceptanceTests.cs` contains provider acceptance suites; database acceptance tests are environment-dependent and were not run here.
- Existing DSR handler tests cover request logic with mocked repositories. They do not establish that subject-scoped provider/anonymizer bypasses cannot match another tenant's same OwnerEntityId.

Recommended security acceptance tests: tenant A with `tenants.update` posts logo for tenant B and receives NotFound with B unchanged; tenant A can still update A; mismatched-tenant DSR subject export/erase does not access B; hierarchy extension excludes soft-deleted rows; recycle-bin null-TenantId authorization rejects non-platform principals; system jobs process rows from multiple tenants without invoking API authorization.

## Coverage limits and file census

Search scope: `SCRIPE-Backend/src/**/*.cs`, regex `IgnoreQueryFilters\s*\(`, excluding source paths whose names contain `Seeding` or `Seeder`. The search returned **66 source files and 198 raw matching lines**. Those lines include comments and documentation, so 198 is not a count of executable invocations. The 66 files span Identity (16), CustomFields (13), Entitlements (12), Integrations (5), Compliance (4), Core.Infrastructure (4), OrganizationCore (3), PartyKernel (3), Plugins (2), Communication (1), HRMS (1), Marketplace (1), and Venue (1). Each matched file was inventoried; review depth concentrated on request-reachable repository methods, authorization handlers, direct-ID operations, batch jobs, and the scoping predicates shown above. Not every enclosing method and every transitive caller/test for all 198 text matches was traced.

The review did not inspect generated migration snapshots or every module's query behavior; it is not a claim that every repository line was reviewed. It also did not review provider-native RLS or run an adversarial live API exploit. `IgnoreQueryFilters()` bypasses all EF global filters (including tenant, soft-delete, and any future filters), so the safer long-term interface is purpose-specific scoped APIs rather than a raw bypass exposed on generic repositories.


Matched source files (path list):

- `SCRIPE-Backend/src\Core\Core.Infrastructure\BackgroundJobs\SoftDeleteCleanupJob.cs`
- `SCRIPE-Backend/src\Core\Core.Infrastructure\Extensions\TenantHierarchyQueryExtensions.cs`
- `SCRIPE-Backend/src\Core\Core.Infrastructure\Persistence\Repositories\Repository.cs`
- `SCRIPE-Backend/src\Core\Core.Infrastructure\Services\AuditService.cs`
- `SCRIPE-Backend/src\Modules\Communication\Communication.Infrastructure\Persistence\Repositories\SentEmailLogRepository.cs`
- `SCRIPE-Backend/src\Modules\Compliance\Compliance.Infrastructure\Compliance\ComplianceUserDataAnonymizer.cs`
- `SCRIPE-Backend/src\Modules\Compliance\Compliance.Infrastructure\Compliance\ComplianceUserDataProvider.cs`
- `SCRIPE-Backend/src\Modules\Compliance\Compliance.Infrastructure\Persistence\Repositories\ConsentRepositories.cs`
- `SCRIPE-Backend/src\Modules\Compliance\Compliance.Infrastructure\Persistence\Repositories\DataSubjectRequestRepository.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Application\Commands\BackfillEntityFieldValuesCommandHandler.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Application\FieldVersions\DiscardFieldVersionDraftCommand.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Application\FieldVersions\GetFieldVersionsQuery.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\BackgroundJobs\FieldValueSnapshotPurgeJob.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\BackgroundJobs\TenantKeyRewrapJob.Cluster.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\BackgroundJobs\TenantKeyRewrapJob.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\BackgroundJobs\TenantKeyRewrapJob.Tenant.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Compliance\CustomFieldsUserDataAnonymizer.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Compliance\CustomFieldsUserDataProvider.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Persistence\Repositories\CustomFieldRepository.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Persistence\Repositories\FieldGroupRepository.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Persistence\Repositories\OptionSetVersionRepository.cs`
- `SCRIPE-Backend/src\Modules\CustomFields\CustomFields.Infrastructure\Services\EntityReferenceCleanupService.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\BackgroundJobs\AnalyticsSnapshotJob.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\BackgroundJobs\SignupReconciliationSweepJob.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\BackgroundJobs\TenantHealthScoreJob.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\BackgroundJobs\UserSubscriptionReconciliationJob.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\AnalyticsSnapshotRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionChargeAttemptRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionInvoiceRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\CommissionLedgerRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\InvoiceRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\PaymentTransactionRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\RecurringBillingAttemptRepository.cs`
- `SCRIPE-Backend/src\Modules\Entitlements\Entitlements.Infrastructure\Persistence\Repositories\SubscriptionRepository.cs`
- `SCRIPE-Backend/src\Modules\Hrms\Hrms.Infrastructure\Persistence\Repositories\StaffMemberRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Application\Services\IdentityAdminLookupProvider.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Domain\Interfaces\IRecycleBinRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\BackgroundJobs\IdentitySoftDeleteCleanupJob.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Compliance\IdentityUserDataAnonymizer.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\DependencyInjection.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\AdminRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\RecycleBinRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\RecycleBinRepository.Restore.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\RolePermissionRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\RoleRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\SignupSessionRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\TenantDomainRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\TenantPermissionRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\TenantRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\UserGroupRepository.cs`
- `SCRIPE-Backend/src\Modules\Identity\Identity.Infrastructure\Persistence\Repositories\UserRepository.cs`
- `SCRIPE-Backend/src\Modules\Integrations\Integrations.Infrastructure\BackgroundJobs\ApiKeyQuotaAlertJob.cs`
- `SCRIPE-Backend/src\Modules\Integrations\Integrations.Infrastructure\BackgroundJobs\ApiKeyQuotaResetJob.cs`
- `SCRIPE-Backend/src\Modules\Integrations\Integrations.Infrastructure\BackgroundJobs\ApiKeyStatsAggregatorJob.cs`
- `SCRIPE-Backend/src\Modules\Integrations\Integrations.Infrastructure\Persistence\IntegrationsDbContext.cs`
- `SCRIPE-Backend/src\Modules\Integrations\Integrations.Infrastructure\Persistence\Repositories\WebhookRepository.cs`
- `SCRIPE-Backend/src\Modules\Marketplace\Marketplace.Infrastructure\BackgroundJobs\PayoutBatchJob.cs`
- `SCRIPE-Backend/src\Modules\OrganizationCore\OrganizationCore.Infrastructure\Persistence\OrganizationCoreDbContext.cs`
- `SCRIPE-Backend/src\Modules\OrganizationCore\OrganizationCore.Infrastructure\Persistence\Repositories\BranchRepository.cs`
- `SCRIPE-Backend/src\Modules\OrganizationCore\OrganizationCore.Infrastructure\Persistence\Repositories\TeamRepository.cs`
- `SCRIPE-Backend/src\Modules\PartyKernel\PartyKernel.Infrastructure\Persistence\PartyIdentityAuditReader.cs`
- `SCRIPE-Backend/src\Modules\PartyKernel\PartyKernel.Infrastructure\Persistence\Repositories\PartyOrganizationRepository.cs`
- `SCRIPE-Backend/src\Modules\PartyKernel\PartyKernel.Infrastructure\Persistence\Repositories\PartyPersonRepository.cs`
- `SCRIPE-Backend/src\Modules\Plugins\Plugins.Infrastructure\BackgroundJobs\PluginDataCleanupJob.cs`
- `SCRIPE-Backend/src\Modules\Plugins\Plugins.Infrastructure\PluginHost\Tier2PluginGateway.cs`
- `SCRIPE-Backend/src\Modules\Venue\Venue.Infrastructure\Persistence\Repositories\SchedulableResourceRepository.cs`

## Fresh count and follow-up review (2026-10-22)
A repeat search against the current checkout with `IgnoreQueryFilters\s*\(`, excluding source paths containing Seeding/Seeder, files named `*Seeder.cs`, and migrations, returns 66 C# source files and 198 raw matching lines in the current reproducible run. A directory-only exclusion counts one additional file, `CustomFieldsModuleSeeder.cs`; the earlier report recorded 199 lines, but that count is not reproduced by the standardized command. The earlier 198-line count above is the 2026-10-21 snapshot and happens to match the current total. The follow-up reviews now add per-module evidence in `BYPASS_CORE_IDENTITY_v1.md`, `BYPASS_CUSTOM_MODULES_v1.md`, and `BYPASS_OPERATIONAL_MODULES_v1.md`. This improves call-path coverage but still does not trace every transitive caller or dynamically execute every occurrence.
