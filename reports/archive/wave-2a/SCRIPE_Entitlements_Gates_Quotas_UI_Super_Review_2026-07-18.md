> **RECOVERED HISTORICAL EVIDENCE**
>
> Not current implementation authority.
> Current code and the current Wave 2B authority stack take precedence.
>
> Recovered from `cb5f962^:reports/SCRIPE_Entitlements_Gates_Quotas_UI_Super_Review_2026-07-18.md` on 2026-07-27 (deleted by commit `cb5f962`).
> The Docker-based `NO-GO` verdict in this archive is **historical**; Wave 2B status is governed by
> decision D-06 (`DEFERRED ENVIRONMENT VALIDATION`), not by this file.

---

# SCRIPE Entitlements Gates, Quotas, and UI Super-Review

**Date:** 2026-07-18
**Branch:** root `feature/scale-up`; backend/frontend submodules `Feature/scale-up`
**Review mode:** repository-grounded audit with targeted remediation
**Droprompt:** attempted first; skipped because the Windows sandbox helper failed before the external brief could run.

## Executive result

The entitlement foundation is materially stronger after this review, but the audit does **not** support a claim that every tenant mutation and every numeric limit is fully enforced.

Delivered and verified:

- all 159 provider-declared feature keys now have explicit values in every base edition matrix used by the 12 seeded editions;
- a numeric Marketplace limit is no longer passed through the Boolean feature pipeline;
- plugin installation now uses a numeric `Plugins.MaxInstalled` quota and returns the standard quota failure;
- DSR submission now reads the declared quota key instead of silently resolving unlimited;
- all currently active Media commands detected by the static scan now implement `IRequireFeature`;
- the feature catalog UI is a typed, full-catalog control panel with accurate filters, summary metrics, permission-aware inline switches, an RTL-aware drawer, and EN/AR copy;
- native billing-cycle and pricing-preview buttons in the inspected comparison surface were replaced with `@core/ui/Button`;
- numeric edition controls accept `-1` for the established unlimited convention.

Verification outcome:

- backend Release solution build: **0 warnings, 0 errors**;
- frontend Next.js/Turbopack production build: **passed**, including TypeScript and 123 generated static pages;
- frontend Vitest: **103/103 passed**;
- backend non-container domain/application tests: **548/548 passed** after adding the plugin regression test;
- API integration scan: **119 passed; 32 environment-blocked** because Docker/Testcontainers could not construct the PostgreSQL fixture. No blocked case reached its test assertion.

## Baseline and method

| Evidence | Result | Level |
| --- | --- | --- |
| Initial root/backend/frontend state | Clean at review start | E2 |
| Module request scan | 689 request types: 405 commands, 284 queries | E2 static |
| Feature gate scan | 153 literal gate usages, 41 distinct keys | E2 static |
| Provider catalog | 159 distinct keys | E2 static |
| Seeded edition model | 12 active editions: Free, Pro, Ultra, Enterprise across General, ERP, Healthcare | E2 static |
| Legacy Standard | Retired; `GetStandardFeatureValues` is legacy naming for the Pro matrix, not a fifth active edition | E2 static |

The scan treated a request as a command when its declaration implements `ICommand`, including commands located under query folders. A missing `IRequireFeature` marker is not automatically a defect: authentication/bootstrap, webhook ingestion, internal subcommands, and platform-only administration require explicit semantic exclusions.

## Backend changes made

| File / command | Confirmed defect | Remediation | Status |
| --- | --- | --- | --- |
| `Compliance.Application/Commands/Dsr/SubmitDsrCommandHandler.cs` | Used undefined `Compliance.ActiveDsrLimitPerTenant`; `GetLimitAsync` therefore returned unlimited. | Uses `Compliance.Dsr.MaxActivePerTenant`; returns `ErrorCodes.QuotaExceeded`; regression test verifies the exact key and no write. | Fixed, E3 |
| `Marketplace.Application/Commands/MarketplaceCommands.cs` — `SubmitAppForReviewCommand` | Used numeric `Marketplace.MaxListings` as `IRequireFeature`; Boolean resolution always denied it. | Gate changed to `Marketplace.SubmitApps`. | Fixed, E3 compile/test suite |
| `Plugins.Infrastructure/Providers/PluginsFeatureProvider.cs` | `Plugins.MaxInstalled` was declared Boolean/default false while editions seed `0`, `5`, and `-1`. | Declared Numeric/default `0`. | Fixed, E3 |
| `Plugins.Application/Commands/ActivatePlugin/ActivatePluginCommand.cs` | Activation was gated by numeric `Plugins.MaxInstalled`. | Gate changed to `Plugins.Enabled`. | Fixed, E3 |
| `Plugins.Application/Commands/InstallPlugin/InstallPluginCommandHandler.cs` | No installed-plugin limit check. | `GetLimitAsync` + tenant count + standard quota error; focused regression added. | Fixed, E3 |
| `Media.Application/Commands/MediasCommands.cs` | Create/update/delete mutations lacked a module gate. | Added `Media.Enabled`. | Fixed, E2/E3 build |
| `Media.Application/Queries/DownloadQueries.cs` — `CreateDownloadSessionCommand` | Tenant-accessible action lacked a gate. | Added `Media.Enabled`. | Fixed, E2/E3 build |
| `Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs` | Plugin/Marketplace blocks were commented out and 12–18 provider keys per base matrix relied on implicit fallback values. | Made Plugin/Marketplace, horizontal module, legacy Compliance/Entitlements, review, API-key, and ERP sports-pack values explicit. | Fixed, E2 parity + E3 build |

## Feature-gate audit

### Static coverage by module

| Module | Commands | Missing marker before remediation | Interpretation |
| --- | ---: | ---: | --- |
| Analytics | 0 | 0 | No command surface detected. |
| Communication | 5 | 0 | Marker-complete. |
| Compliance | 18 | 0 | Marker-complete; one quota key was wrong and is fixed. |
| CustomFields | 3 | 0 | Marker-complete. |
| Entitlements | 114 | 108 | Mixed platform admin, public checkout, webhook/internal, and tenant commercial operations; requires explicit policy allowlist. |
| Hrms | 21 | 0 | Marker-complete. |
| Identity | 148 | 130 | Auth/bootstrap exclusions are valid; multiple tenant administration groups remain inconsistent. |
| Integrations | 8 | 0 | Marker-complete. |
| Marketplace | 21 | 16 | Deferred module; administration and listing lifecycle are inconsistent. |
| Media | 6 | 4 → 0 | Remediated in this review. |
| OrganizationCore | 18 | 0 | Marker-complete. |
| PartyKernel | 21 | 0 | Marker-complete. |
| Plugins | 19 | 0 | Marker-complete after numeric-key fixes. |
| WorkManagement | 3 | 0 | Marker-complete. |

### Open gate matrix

These are high-confidence inconsistencies or explicit policy decisions still required. Authentication, verification, refresh-token, signup bootstrap, provider webhook, and internal Stripe subhandler commands must remain outside ordinary tenant feature gating to prevent lockout or recursive enforcement.

| File / command group | Missing element | Proposed declared gate |
| --- | --- | --- |
| `Identity.Application/Commands/Admin/AdminCommands.cs`, `AssignRoleToAdminCommand.cs`, `RemoveRoleFromAdminCommand.cs`, `SyncAdminRolesCommand.cs` | Tenant admin lifecycle mutations are ungated while create paths use entitlement checks. | `Identity.Admins.Enabled`; use `Identity.Admins.ResetPassword.Enabled` and `Identity.Admins.Transfer.Enabled` for specialized actions. |
| `Identity.Application/Commands/Role/*.cs` | Update/delete/permission/bulk actions are inconsistent with gated role creation. | `Identity.Roles.Enabled`; bulk delete additionally `Identity.BulkOperations.Enabled`. |
| `Identity.Application/Commands/User/*.cs` | Update/delete/status/bulk actions are ungated. | `Identity.Users.Enabled`; bulk actions additionally `Identity.BulkOperations.Enabled`. |
| `Identity.Application/Commands/UserGroup/*.cs` | Member, role, update, delete, and bulk actions are ungated. | `Identity.UserGroups.Enabled`; bulk actions additionally `Identity.BulkOperations.Enabled`. |
| `Identity.Application/Commands/IdentityProvider/IdentityProviderCommands.cs` | Create/update/delete/test are ungated. | `Identity.IdentityProviders.Enabled`. |
| `Identity.Application/Commands/OAuthApplication/OAuthApplicationCommands.cs` | OAuth application lifecycle and secret rotation are ungated. | `Identity.OAuthApps.Enabled`. |
| `Identity.Application/Commands/Menu/*.cs` | Menu customization mutations are ungated. | `Identity.MenuCustomization.Enabled`. |
| `Identity.Application/Commands/DashboardPreset/DashboardPresetCommands.cs` | Preset apply/save/delete are ungated. | `Identity.DashboardBuilder.Presets.Enabled`. |
| `Identity.Application/Commands/Tenant/UploadTenantLogoCommand.cs` | Logo upload is ungated. | `Tenancy.Logo.Enabled`. |
| `Identity.Application/Commands/TenantDomain/TenantDomainCommands.cs` | Domain add/remove/primary/verify are ungated. | `Tenancy.CustomDomain.Enabled`. |
| `Identity.Application/Queries/Theme/ThemeQueries.cs` command records | Theme create/update/apply/duplicate/delete actions are implemented in a query file without gates. | `Identity.ThemeMarketplace.Enabled` or a new, specifically owned theme-management Boolean key. |
| `Entitlements.Application/Commands/Features/*` | Feature create/update/delete/direct-apply are platform administration and marker-inconsistent. | Explicitly document as system-only bypass, or use `Entitlements.Features.Enabled` if tenant operators are allowed. |
| `Entitlements.Application/Commands/Editions/*` and `EditionVersions/*` | Edition update/delete/prices/features/version lifecycle are marker-inconsistent. | Explicitly system-only, or `Entitlements.Editions.Enabled` for tenant-owned retail editions. |
| `Entitlements.Application/Commands/TenantPlans/{Update,Publish,Archive,Delete}*` | Lifecycle actions are ungated while the create command is gated. | `Entitlements.TenantPlans.Enabled`. |
| `Entitlements.Application/Commands/UserSubscriptions/{Cancel,ChangeUserPlan,Renew,SelfServiceSubscribe}*` | User-subscription lifecycle is ungated. | `Entitlements.UserSubscriptions.Enabled`. |
| `Entitlements.Application/Commands/Onboarding/**` management commands | Question/option/rule mutations are ungated. Public answer submission is a valid exclusion. | `Entitlements.OnboardingEngine.Enabled` for administration only. |
| `Entitlements.Application/Commands/Billing/{Configure,Verify,Remove}TenantGateway*` | Tenant gateway administration is ungated. Webhook processors are valid exclusions. | `Entitlements.TenantGateways.Enabled`. |
| `Marketplace.Application/Commands/MarketplaceCommands.cs` — listing create/update/delete/publish/unpublish, developer update, pricing | 16 lifecycle commands remain ungated in a business-deferred module. | `Marketplace.SubmitApps`; pricing additionally `Marketplace.Monetization`; reviews use `Marketplace.Reviews`; platform moderation should be a documented system-only exclusion. |

### Gate correctness rule

`FeatureCheckBehavior` calls `IsEnabledAsync`, and enabled means the resolved value equals `true`. Numeric keys must never implement `IRequireFeature`. The static scan found one such misuse (`Marketplace.MaxListings`) and it is fixed.

## Edition seeder parity

The post-change static parity result is:

| Base matrix | Provider keys | Explicit overrides | Missing | Unknown |
| --- | ---: | ---: | ---: | ---: |
| General Free | 159 | 159 | 0 | 0 |
| General Pro | 159 | 159 | 0 | 0 |
| Ultra / Enterprise shared matrix | 159 | 159 | 0 | 0 |
| ERP Free | 159 | 159 | 0 | 0 |
| ERP Pro | 159 | 159 | 0 | 0 |

Healthcare and the individual active editions compose these verified base dictionaries. ERP now explicitly disables Venue, Academy, and Football Intelligence packs. Plugin and Marketplace values are no longer inside comments. `Marketplace.Reviews` and `Integrations.ApiKeys.Enabled` are explicit where applicable.

Remaining hardening: add an architecture test that extracts provider keys and asserts each authoritative base dictionary has exactly one value. A runtime throw was intentionally not added because a database can contain admin-created or legacy feature keys that are not provider-owned.

## Quota and limits audit

Existing enforced creation quotas include Communication templates/manual email, CustomFields, HRMS staff, Integrations API keys/webhooks, Organization branches/departments/teams, Party parties, WorkManagement tasks, Identity admins/roles/groups/providers/OAuth apps/tenant hierarchy/domains, and now Plugins installs and Compliance DSRs.

Open enforcement gaps:

| File / command | Missing element | Proposed exact logic |
| --- | --- | --- |
| `Compliance.Application/Commands/Regulations/CreateRegulationCommandHandler.cs` | `Compliance.Regulations.MaxPerTenant` has no consumer outside provider/seeder code. | Resolve limit for trusted tenant; count active regulation profiles; reject at `>= limit` with `ErrorCodes.QuotaExceeded`. |
| `Compliance.Application/Commands/Reports/GenerateComplianceReportCommandHandler.cs` | `Compliance.Reports.MaxPerMonth` has no consumer. | Count tenant reports in the current UTC billing/month window before generation. |
| `Entitlements.Application/Commands/TenantPlans/CreateTenantPlan/CreateTenantPlanCommandHandler.cs` | `Entitlements.TenantPlans.MaxPerTenant` is not enforced. | Resolve limit against current tenant, count non-deleted tenant plans, return standardized quota failure. |
| `Entitlements.Application/Commands/UserSubscriptions/CreateUserSubscription/CreateUserSubscriptionCommandHandler.cs` | Checks plan capacity but not `Entitlements.UserSubscriptions.MaxPerTenant`. | Apply the edition quota in addition to plan `MaxUsers`/subscriber invariants. |
| `Identity.Application/Commands/User/RegisterUserCommandHandler.cs` | `Identity.Users.MaxPerTenant` is seeded but not consumed. | Add to the trusted `TenantQuotaService` path and count active business users. |
| `Identity.Application/Commands/DashboardPreset/SaveDashboardPresetCommandHandler.cs` | `Identity.DashboardBuilder.Presets.MaxSaved` has no enforcement. | Count saved tenant presets; `-1` unlimited, `0` blocked. |
| Dashboard layout/template selection boundary | `Identity.DashboardBuilder.MaxLayouts` has no consumer. | Enforce the accessible/saved layout set at the owning command, not only in UI. |
| `Marketplace.Application/Commands/MarketplaceCommands.cs` — `CreateAppListingCommand` | `Marketplace.MaxListings` is declared/seeded but not counted. | Count developer-owned active/draft listings for the trusted tenant/developer before create. |
| `Media.Application/Commands/StartUploadSessionCommand.cs` and upload finalization | `Media.MaxFileSizeMB` and `Media.MaxStorageMB` have no consumers. | Reject oversized declared file before session creation; reserve/account storage atomically; revalidate actual accumulated bytes before finalization. |

Canonical pattern:

```csharp
var limit = await featureChecker.GetLimitAsync(trustedTenantId, FeatureKeys.MaxPerTenant, ct);
if (limit == 0)
    return Error.Validation(ErrorCodes.QuotaExceeded, "Resource creation is unavailable.");
if (limit > 0 && await repository.CountForTenantAsync(trustedTenantId, ct) >= limit)
    return Error.Validation(ErrorCodes.QuotaExceeded, $"Maximum limit reached ({limit}).");
```

Count-then-create is still race-prone under concurrency. Hard quotas should ultimately use a tenant-scoped reservation/counter, serializable transaction, or provider-neutral uniqueness/capacity mechanism.

## Security carryover discovered

`Media.Application/Commands/UploadChunkCommand.cs` resolves an upload session by session ID and uses the session’s tenant metadata, but the handler does not independently compare the current actor tenant to that session tenant. A leaked session GUID could therefore bypass the expected tenant ownership check. Add trusted current-tenant context to chunk upload/finalization and a negative cross-tenant API test before calling protected upload E3/E4 complete.

## Frontend UI/UX audit

### Before

| Surface | Pain point |
| --- | --- |
| Feature `CatalogView.tsx` | Generic table/modal, one backend page at a time, no module/type/enforcement filters, hard-coded help/options, `Record<string, any>` view-model contract, weak visual hierarchy. |
| `GenericCrudView` usage | Reusable but too generic for a 159-feature commercial control plane; modal form copy is not sufficiently domain-specific. |
| `EditionComparisonView.tsx` | Native cycle buttons and hard-coded English cycle/savings/loading/price strings. |
| `EditionPricingCard.tsx` | Native, inert CTA buttons implied actions that do not exist in admin preview; substantial English-only commercial copy remains. |
| `FeaturesTab.tsx` | Good shared-control baseline, but numeric controls prohibited `-1`, several aria labels were absent, and some operator copy remains hard-coded. |
| Broader entitlements workspace | Additional native elements remain in onboarding, tenant-plan, detail/floating action, and lead surfaces; they are documented carryover, not silently claimed fixed. |

The source Arabic locale is valid UTF-8. PowerShell’s default console decoding displayed mojibake during inspection; Node/UTF-8 reads confirmed the stored Arabic text is correct.

### Implemented redesign

```text
FeaturesView
└── useFeaturesViewModel
    ├── system catalog → repository.getAllFeatures() (bounded auto-pagination)
    │   └── CatalogView
    │       ├── glass/gradient hero + primary actions
    │       ├── total/module/enforced/marketing KPI cards
    │       ├── search + module + value type + enforcement filters
    │       ├── responsive feature card grid
    │       ├── permission-aware inline Marketing Only switches
    │       ├── RTL-aware create/edit Sheet + @core/ui GenericForm
    │       └── protected delete confirmation
    └── tenant context → existing effective-feature read model
```

Important architecture property: the view does not call HTTP or services. `getAllFeatures()` auto-paginates through Repository → Service → `IApiService`, avoiding the backend’s page-size cap and making filter counts accurate.

### Component cleanup decisions

- Rewrite completed: feature `CatalogView.tsx` and its catalog view-model path.
- Keep: `GenericCrudView` for ordinary low-density CRUD pages; do not force it back onto the feature control plane.
- Keep and refine: `FeaturesTab.tsx`; it already uses `@core/ui` and backend-driven grouping.
- Keep and refine: comparison primitives (`BooleanIndicator`, column/category headers, pricing card).
- Remove/replace pattern: native buttons and inert CTAs in admin preview surfaces.
- Next merge opportunity: extract shared `FeatureValueControl` for Boolean/Numeric/String values so catalog, edition detail, and override editors share `-1`, validation, labels, and accessibility behavior.

### Remaining UI carryover

1. Move all hard-coded comparison/pricing/trial/CTA text into the existing edition EN/AR locale blocks.
2. Replace clickable non-button card headers in `FeaturesTab` with keyboard-operable `Button`/`CollapsibleTrigger` primitives.
3. Add component tests for full-catalog filtering, permission-hidden actions, inline switch mutation, drawer RTL side, `-1` numeric input, and zero-result states.
4. Perform visual EN/AR RTL checks at desktop/tablet/mobile widths; a production build proves type/bundle compatibility, not visual correctness.
5. Audit and replace remaining native controls in the broader entitlements subtree in a separate bounded pass.

## Files changed by this review

Backend:

- `src/Modules/Compliance/Compliance.Application/Commands/Dsr/SubmitDsrCommandHandler.cs`
- `src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs`
- `src/Modules/Marketplace/Marketplace.Application/Commands/MarketplaceCommands.cs`
- `src/Modules/Media/Media.Application/Commands/MediasCommands.cs`
- `src/Modules/Media/Media.Application/Queries/DownloadQueries.cs`
- `src/Modules/Plugins/Plugins.Application/Commands/ActivatePlugin/ActivatePluginCommand.cs`
- `src/Modules/Plugins/Plugins.Application/Commands/InstallPlugin/InstallPluginCommandHandler.cs`
- `src/Modules/Plugins/Plugins.Infrastructure/Providers/PluginsFeatureProvider.cs`
- `tests/Compliance.Application.Tests/SubmitDsrQuotaTests.cs`
- `tests/Plugins.Application.Tests/InstallPluginQuotaTests.cs`

Frontend:

- `features/.../CatalogView.tsx`
- `features/.../useFeaturesViewModel.ts`
- `features/locales/features.en.ts`, `features.ar.ts`
- `editions/.../EditionComparisonView.tsx`
- `editions/.../comparison/EditionPricingCard.tsx`
- `editions/.../FeaturesTab.tsx`

Concurrent unrelated changes appeared in both submodule worktrees during the review. They were preserved and are excluded from the change claims above. The production builds necessarily compiled the combined current worktree; focused lint/tests were scoped to the reviewed surfaces.

## Verification ledger

| Command | Result |
| --- | --- |
| Focused Compliance tests | 3/3 passed |
| Focused Plugins tests after quota regression | 5/5 passed |
| `dotnet build SCRIPE-Backend.sln -c Release --no-restore --nologo` | Passed; 0 warnings, 0 errors |
| Debug solution build | Environment-blocked at API host copy because running API PID 6556 locked `bin/Debug`; no compiler defect reported in changed modules |
| Backend Release solution test scan | 548 non-container domain/application tests passed; API integration 119 passed / 32 fixture-blocked by unavailable Docker |
| Focused frontend ESLint on seven changed UI/locale files | Passed with 0 warnings/errors |
| `pnpm run build` with production app URL | Passed: Next 16/Turbopack, TypeScript, 123 static pages |
| `pnpm exec vitest run --passWithNoTests` | 13 files, 103/103 tests passed |
| `git diff --check` on reviewed submodules | Passed for review edits; line-ending notices exist on concurrent unrelated frontend files |

## Final status

**Complete with documented carryover.** The concrete defects fixed here are E3 build/test verified. Full feature-gate uniformity, the remaining quota consumers, Media tenant ownership, container-backed integration tests, hard-coded edition preview localization, and visual RTL validation remain open and must not be represented as complete.
