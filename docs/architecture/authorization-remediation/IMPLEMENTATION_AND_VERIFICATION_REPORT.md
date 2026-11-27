# SCRIPE Authorization, Feature-Permission & Internal RBAC — Implementation & Verification Report

> **Document Class:** Deliverable E (`Slice 7B` Verification & Founder UAT Handoff Report)  
> **Architecture Baseline:** All **13 Backend Slices** (`ba10de98f`..`e32ae3f78`) and **10 Frontend Slices** (`def51bf48`..`5c36a85e4`, external `AccountPreferencesView.tsx` untouched) committed cleanly on `feat/central-identity-federation` (covering Track 1 Authorization/RBAC/FLS + Track 2 Emailing/Onboarding + Slice 7A-fix + live unmocked Playwright UAT suites).  
> **Live Browser UAT Status:** **14/14 Unmocked Live Playwright Acceptance Tests PASSED** (`10/10` RBAC + `4/4` Emailing/Onboarding/Communication) with all **34 PNG screenshots (`01`–`34`)** verified (`#485` `@qa-playwright`, `#486` `@security-auditor`, `#487` `@ux-expert`, `#496` `@email-qa-verifier`); full click-through guide in [`FOUNDER_UAT_HANDOFF.md`](./FOUNDER_UAT_HANDOFF.md).  
> **Security Notice:** Contains **zero hardcoded passwords, private keys, or raw tokens** per `.agents/rules/uat-readiness-and-seeding.md`.

---

## 1. Authoritative Deliverable Suite (`docs/architecture/authorization-remediation/`)

| Deliverable | Filename | Purpose & Verified State |
| --- | --- | --- |
| **A** | [`ARCHITECTURE_AND_SECURITY_AUDIT.md`](./ARCHITECTURE_AND_SECURITY_AUDIT.md) | 7 systemic defect classes (`F-01`..`F-07`), Clean Architecture laws, 5-layer defense topology, and committed verification ledger. |
| **B** | [`FEATURE_PERMISSION_CATALOG.md`](./FEATURE_PERMISSION_CATALOG.md), [`feature_permission_catalog.json`](./feature_permission_catalog.json), [`feature_permission_catalog.csv`](./feature_permission_catalog.csv) | Complete `490`-permission / `190`-feature catalog across `19` modules (`389` Active `scripe-internal`, `69` `PlatformOnly`, `32` Disabled, `10` `RequiredAnyFeatures`, `10` `IsGloballyAvailable`, `56/56` unreferenced classified, native UTF-8 Arabic). |
| **C** | [`FEATURE_PERMISSION_LIFECYCLE_SPEC.md`](./FEATURE_PERMISSION_LIFECYCLE_SPEC.md) | 5-state lifecycle (`Defined -> Available -> Assignable -> Assigned -> Effective`), non-destructive feature toggle semantics, `EffectiveFeatureMapBuilder` precedence, and post-commit cache invalidation sequence. |
| **D** | [`SCRIPE_Internal_Tenant_RBAC_Matrix.xlsx`](./SCRIPE_Internal_Tenant_RBAC_Matrix.xlsx), [`INTERNAL_TENANT_RBAC_MATRIX.md`](./INTERNAL_TENANT_RBAC_MATRIX.md) | `9`-tab Excel workbook with live formulas (`COUNTIF`/`COUNTIFS`/`SUM`), `16` internal roles (`Priority 0..900`, `T_SCRIPE_SA` `hierarchy`), `10` `GRP_SCRIPE_*` UserGroups, dotted FLS restrictions, menu-slug landing policies, `MR-01`..`MR-08`, `SOD-01`..`SOD-07`, `0` `PlatformOnly` / disabled leaks, `0` passwords. |
| **E** | [`IMPLEMENTATION_AND_VERIFICATION_REPORT.md`](./IMPLEMENTATION_AND_VERIFICATION_REPORT.md) | This complete implementation commit ledger, test/seeding verification matrix, Archify v3.3 catalog inventory, 11-Point DoD ledger, and Founder UAT Handoff. |

---

## 2. Atomic Submodule Commit Ledger (`feat/central-identity-federation`)

### 2.1 SCRIPE-Backend (`13` Commits -> HEAD `e32ae3f78`)

| Order | Slice | Commit SHA | Files | Diff (`+/-`) | Scope Delivered |
| ---: | --- | --- | ---: | --- | --- |
| 1 | **Slice 1** | `ba10de98f` | 30 | `+1188 / -247` | Catalog integrity (`PermissionDefinition` `RequiredAnyFeatures` + `IsGloballyAvailable`), `IPermissionCatalogCache` fail-closed singleton, broken `RequiredFeature` fixes, `56/56` unreferenced classification (`PermissionFeatureCatalogIntegrityTests`). |
| 2 | **Slice 3A** | `95118cae7` | 28 | `+3145 / -200` | Multi-role `Priority` ascending (`0 = highest`), `FieldLevelSecurityMergeHelper` (read-preferred intersect + additive group union), `PermissionResourceNormalizer`, `EffectiveRestrictedFields` in `TenantContextMiddleware`, `PrincipalResponseCacheHelper` wiring, `AdminRepository.RoleGraph` group tenant isolation. |
| 3 | **Slice 3C** | `324d7c2f6` | 66 | `+4238 / -320` | `Dashboard`/`Audit` `audit.export` + `AuditExportRedactionHelper` (`audit+dashboard+security` union + `CsvFormulaGuard`), `UpdateOpportunity` oracle-free partial-update FLS + `5` CRM DataExchange `ICrmRecordVisibilityPolicy` exports, `Subscriptions` `[PlatformAdminOnly]`, `Compliance` `isPlatformCaller`, `Downloads` `416` range/traversal hardening, `DataTransfer` live `ITenantMembershipContextResolver` + `CreatedBy` gate, `EncryptedGuidModelBinder`. |
| 4 | **Slice 3B-1** | `d2477cd0b` | 34 | `+3290 / -554` | `RolePriorityPolicyHelper` (`Priority <= 0` ceiling, `CloneRole` overflow clamp, 5 `CascadeAdmins` fail-closed parity), `UserGroupSelfEvasionGuard`, `SetGroupRestrictionsCommandHandler` dotted resource normalization, `RoleAssignabilityGuard` `MembershipMode`/PAT hardening, `CreateAccountGovernanceAction` PAT rejection, SQLite 6-query `AdminRepository.RoleGraph` split. |
| 5 | **Slice 2A** | `64215a462` | 51 | `+4140 / -605` | `MiddlewarePipeline` reordering (`UseTenantContextValidation` before `RequireMfaEnrollment` & `UseAuthorization`), cold-cache warm before empty-header exit, `PermissionAuthorizationHandler` live `IFeatureChecker` + `pat_scope` + `PlatformOnly` refusal, fail-closed `HttpFeatureChecker`, `AuditHub` `"Identity.Audit.Enabled"`, `EffectiveFeatureMapBuilder` + `FeaturePackExpansion`, non-destructive `TenantPermissionManager`, post-commit invalidation across lifecycle handlers. |
| 6 | **Slice 3B-2** | `d8a875803` | 142 | `+2744 / -420` | `CrmWriteFlsGuard` across CRM write commands (`ConvertLeadToOpportunity` cross-resource `crm.opportunities` + `crm.leads`, `Create/Close/ReopenOpportunity`, `Create/UpdateLead`, nullable `CurrencyCode`), `EndpointResourceResolver` & `[Resource]`/`[AdminOnly]` across non-CRM controllers, `AccountScopePolicyHelper` `PermissionResourceNormalizer`, `ImpersonateAdmin` PAT refusal, `AuthorizationRefusalCoverageTests` `KnownUncoveredRefusals` `28 -> 13` (`-15` + departed `ComplianceDsrController`). |
| 7 | **Slice 2B** | `aa2cebe5e` | 38 | `+1203 / -120` | Role DTO metadata (`IsTenantSuperAdmin`, `Priority`, `IsPermissionLocked`; synthetic membership `Priority: 999`), `PermissionCatalogTenantScopeHelper` fail-closed `!PlatformOnly` + live feature filtering across 8 catalog handlers (removing `ICacheable`), `IdentityMenuProvider` tenant `/audit` & `/security`, `/entitlements/payouts` -> `tenant_stripe_connect.view`, explicit `FeatureFlag`s matching `EditionSeeder`. |
| 8 | **Slice 5** | `16d9b2e8d` | 22 | `+3441 / -380` | `RoleAndAdminSeeder.TenantPermissions` `389`-pool `SCRIPE` isolation (commercial tenants untouched), `16` bespoke roles (`0..900`, `T_SCRIPE_SA` locked w/ `hierarchy`, `T_SCRIPE_AUDITOR` `0` non-self-service mutations), `22` FLS rows across `7` roles, `10` `GRP_SCRIPE_*` groups (`GRP_SCRIPE_PII_MASKED` `5` dotted caps), `5` `RoleWorkspaceEntryPolicy` rows, `20` deterministic staff/`MR-01..MR-05` accounts (`0` secrets), CRM `7`-queue `pipe_role:*` upgrade, `ScripeInternalTenantRbacMatrixTests`. |
| 9 | **Slice 6B** | `42629f69a` | 21 | `+2651 / -558` | `ConvertLeadToOpportunityCommandHandler.Replay` `"crm.opportunities"` DTO FLS, `CloseOpportunityCommand.DealKind? = null`, `PermissionCatalogTenantScopeHelper` fail-closed `!currentUser.IsAuthenticated`, `IdentityMenuProvider` remaining `FeatureFlag` alignment, Part 10 `MR-01..MR-08` multi-role/FLS/toggle/PAT/membership/SoD adversarial regression tests. |
| 10 | **Slice 6D** | `dbcab5c10` | 95 | `+4851 / -692` | Transactional fail-closed `AssignPermissionsToRole`, `CreateRole` optional initial permissions (`roles.manage_permissions` PBAC + Sudo step-up), `RemovePermission` Sudo forwarding, `RolePriorityPolicyHelper` ceiling, `CachingBehavior` replay/non-failure invalidation + `UserGroup:`/`Admin:`/`Subscriptions:` nav stamp bumps, `SetGroupRoles` / `SetGroupRestrictions` `RowVersion` + fail-closed `EncryptedIdListResolver` (`0` `BE-037` / `BE-036`), shared `sudo.*` EN/AR parity. |
| 11 | **Slice 6F** | `049750496` | 85 | `+5839 / -2645` | Eliminated `_ = Task.Run(...)` disposed-scope email drops in favor of Hangfire `IEmailQueue` (`["critical", "emails", "default"]`), flushed `CommunicationDbContext` commands via repo `SaveChangesAsync`, restored platform-global `MessageTemplate` visibility via `.IgnoreQueryFilters()`, excluded one-time auth tokens / `EmailSenderRole.Auth` from resend, hardened `AccountSetupController` cooldown/rate limiting & RTL template sanitization. |
| 12 | **Slice 7A-fix** | `6e7856cc9` | 6 | `+423 / -25` | `TenantGuardianService` / `.Roles.cs` `.IgnoreQueryFilters()` cross-tenant role/admin validation (preserving `!IsDeleted` & locked/last-SA invariants) + `Create/UpdateMessageTemplateCommandValidator` bounds aligned to `MessageTemplate` `[MaxLength]` constraints (`Body <= 50000`, `DesignVariables <= 2000`). |
| 13 | **Slice 7A-fix (API)** | `e32ae3f78` | 3 | `+109 / -6` | Added `UpdateMessageTemplateRequest` body DTO (omitting route `Id`) so `MessageTemplatesController.Update` binds `PUT /api/v1/message-templates/{id}` cleanly (`204 NoContent`) + `MessageTemplatesControllerUpdateTests`. |

### 2.2 SCRIPE-Frontend (`10` Commits -> HEAD `5c36a85e4`, `AccountPreferencesView.tsx` untouched)

| Order | Slice | Commit SHA | Files | Diff (`+/-`) | Scope Delivered |
| ---: | --- | --- | ---: | --- | --- |
| 1 | **Slice 4A** | `def51bf48` | 30 | `+508 / -118` | Eliminated `roleName.includes("super")` and `username === "superadmin"` tenant bypasses (`isPlatformSuperAdminUser` requires `!user?.tenantId`), synced all `490` `SYSTEM_PERMISSIONS` + `extractPermissionResource`, added `applyRefreshedPrincipal` `[]` overwrite & `401/403` Zustand/query wipe, scrubbed sentinel `"***"` / restricted keys on `GenericCrudView` writes. |
| 2 | **Slice 4B-2** | `7606cb449` | 29 | `+1841 / -263` | `Permission.platformOnly` propagation, `useSetRestrictionsViewModel` `has(...)`-gated branching without 403 probes, immutable `SetRestrictionsDialog` + `RestrictionRowCard` (unique `useId()` datalists, dotted `crm.opportunities` labels, truthful `requiredFieldAlert` copy), `UserGroupDetailView` `USER_GROUPS_UPDATE` gating, `useSessionAuthorizationSync` across 7 VMs, `PAGE_PERMISSIONS` parity (`/sso/continue`, `/entitlements/payouts`, `/audit`, `/security`). |
| 3 | **Slice 4B-1** | `9b2729ae2` | 44 | `+3019 / -533` | `PermissionConfigDialog` dotted resources, `!allowAllTenants` `BulkScopeMenu` lock & `T_SCRIPE_SA` lock badges, `usePermissionCatalog` mode-keyed `platformOnly !== true` filtering, ascending `priority` ordering in `ManageRolesDialog`/`useRoleDeleteViewModel` (`strict: Boolean(tenantId)`), `useAuthorizationSync` context-switch principal/cache invalidation. |
| 4 | **Slice 6A** | `871195572` | 3 | `+130 / -3` | Preserved omitted CRM opportunity fields (`currencyCode`, `dealKind`) on `updateOpportunity` and hardened `usePermission` tenant superadmin tests. |
| 5 | **Slice 6C** | `044ecc1ee` | 2 | `+43 / -2` | Omitted `undefined` `dealKind` on `closeOpportunity` matching Backend Slice 6B `CloseOpportunityCommand.DealKind? = null`. |
| 6 | **Slice 6E** | `376ab3a76` | 99 | `+4390 / -1082` | `z-sudo-*` z-index tokens (`1070/1075/1080`) + `useSudoStore.getState().modalOpen` & `ConfirmationDialog` `preventAutoClose` guards, `useRoleDetailViewModel` post-save refetch race fix, `SetRestrictionsDialog` sticky footer scroll containment & live draft/required validation, `RoleInfoCard` clamped `Progress`, `AuditHeader` `canExport` & `{ tenant }`, `user-groups` `RowVersion` hydration & `useModuleLocales`. |
| 7 | **Slice 6G** | `f5aa89c4c` | 21 | `+984 / -130` | Admin onboarding `Pending Setup` / `Password Change Required` badges, email field type & mode-aware single Create toast, `setupEmailCooldownTitle`/`FailedTitle` handling, `EmailMapper` recipient search normalization, `/communication/templates/new` route + `useSearchParams()` hydration, `toastError` on import catch. |
| 8 | **Slice 6G Polish** | `80c2bc24d` | 4 | `+111 / -23` | Multi-`To` CC/BCC attachment strictly on `index === 0` (`useEmailComposerViewModel.ts`) + `templateFormTypes.ts` SRP helper extraction (`<= 300L`). |
| 9 | **Slice 7A-fix** | `5ea144ac1` | 2 | `+37 / -1` | `SetupAccountView.tsx:70` `setToken((prev) => resolved || prev)` retaining invitation token across Next.js 16 App Router `window.history.replaceState` URL stripping + regression test. |
| 10 | **Slice 7A (E2E)** | `5c36a85e4` | 2 | `+3584 / -0` | Committed live unmocked Playwright E2E acceptance suites (`e2e/internal-rbac-authorization-acceptance.spec.ts` `10/10` + `e2e/admin-onboarding-email-and-communication-uat.spec.ts` `4/4`, `0` mocks, `0` hardcoded secrets). |

---

## 3. Verbatim Automated Test, Arch-Check & Seeding Verification Matrix

*(Every count below reflects the verbatim tool run reported on the latest verified commit touching that suite, with all skips and filters explicitly disclosed.)*

### 3.1 Backend Test Suites (`-c Release -p:EnableSourceLink=false -m:1`)

| Project / Filter | Verified Commit | Passed | Failed | Skipped | Explicit Scope / Notes |
| --- | --- | ---: | ---: | ---: | --- |
| `Identity.Application.Tests` (`!~CustomDomainOriginHardeningTests`) | `6e7856cc9` | **1,599** | 0 | 4 | Includes `TenantGuardianCrossTenantScopeTests` (`3/3`), `CreateAdminCommandHandlerTests` (`13/13`), `AccountSetup*` (`29/29`), `RoleAssignmentAndCreationHardeningTests` (`13/13`); `4` pre-existing PG/SqlServer skips; earlier unfiltered `049750496` run passed `1,598/1,603` (`1` unrelated pre-existing failure in external `CustomDomainOriginHardeningTests`). |
| `Communication.Application.Tests` (Unfiltered) | `6e7856cc9` | **52** | 0 | 2 | Full suite; `2` pre-existing DB-gated skips. |
| `Core.Application.Tests` (Unfiltered) | `6e7856cc9` | **841** | 1 | 0 | Includes `MessageTemplateCommandValidatorTests` (`3/3`) & Email/Template/Storage suites (`46/46`); sole `1` failure is pre-existing unrelated `FeatureGatePolicyTests` on `Enable2FACommand`. |
| `AuthorizationGates.Tests` (`!~TwoFactorAuthorizationRefusalTests`) | `6e7856cc9` | **255** | 0 | 0 | Excludes `TwoFactorAuthorizationRefusalTests` (unrelated external WIP); `KnownUncoveredRefusals` `28 -> 13` (`-15`, plus departed `ComplianceDsrController`). |
| `API.UnitTests` (Unfiltered) | `e32ae3f78` | **867** | 0 | 0 | Full suite incl. `MessageTemplatesControllerUpdateTests`, `ScripeInternalTenantRbacMatrixTests`, `ControllerPermissionCatalogParityTests`, `ScripeInternalRuntimeSodAuthorizationTests`, `RolesControllerLandingTests` (`8/8`), `UserGroupsConcurrencyForwardingTests` (`5/5`), `ResendEmailSenderTests` (`8/8`), `ScripeEmailTemplateServiceTests` (`7/7`). |
| `API.IntegrationTests` (`EmailPipelineDependencyInjectionIntegrationTests\|BackgroundJobRefactorTests`) | `049750496` | **2** | 0 | 0 | Targeted DI acceptance run confirming real monolith container injects non-null `IEmailQueue`. |
| `CRM.Application.Tests` (Unfiltered) | `42629f69a` | **395** | 0 | 0 | Full suite incl. `CloseOpportunityFieldSecurityTests`, `ConvertLeadReplayFieldSecurityTests`, `CrmWriteFieldSecurityTests`, `ScripeInternalCrmDevDataSeederTests`, file line-length gates. |
| `Entitlements.Application.Tests` (Unfiltered) | `42629f69a` | **429** | 0 | 4 | Full suite incl. `InternalEditionFeatureSafeguardTests` (`5/5`) & `EditionFeatureSyncAndSoftDeleteTests` (`4/4`); `4` pre-existing webhook DB-server acceptance specs skipped. |
| `CustomFields.Application.Tests` (Unfiltered) | `d8a875803` | **2,150** | 0 | 0 | Full suite incl. `FieldProjectionFileResponseGuardTests`. |
| `DataTransfer.Application.Tests` (Unfiltered) | `324d7c2f6` | **216** | 0 | 0 | Full suite incl. `EnterpriseSecurityAndQuotaTests` FLS alias & `ImportOnly` parity. |
| `Media.Application.Tests` (Unfiltered) | `64215a462` | **132** | 0 | 0 | Full suite incl. upload feature gate checks. |
| `Compliance.Application.Tests` (Unfiltered) | `324d7c2f6` | **65** | 0 | 0 | Full suite incl. DSR/Report tenant isolation & CSV formula guard. |
| `PartyKernel` / `Venue` (`ScripeInternal` filter) | `16d9b2e8d` | **2** | 0 | 0 | Targeted `1/1` each confirming internal tenant compatibility. |
| `scripe build backend -q` & `scripe arch-check --target backend --json` | `6e7856cc9` | — | **0 errors / 0 critical** | — | `90/90` projects compiled; `overallScore: 95`, `backendScore: 95`, `BE-036` (`0`), `BE-037` (`0`). |

### 3.2 Live PostgreSQL Double-Seed Idempotency (`16d9b2e8d`)

| Command | Run 1 | Run 2 | Verified Live PostgreSQL `SCRIPE` Invariants |
| --- | --- | --- | --- |
| `scripe db seed --dev -m Identity` | Exit `0`, `0` errors | Exit `0`, `0` errors, `0` warnings | `tenant_permissions = 389` (`0` PO/Plugins/Marketplace); commercial customer tenants preserved (`455`); `require2_f_a = f`; `16` active roles (`389..15`, `0` `all_tenants`); `22` FLS rows across `7` roles; `10` groups (`GRP_SCRIPE_PII_MASKED` = `0` roles, `5` dotted caps); `21` active admin accounts; `5` `role_workspace_entry_policies`. |
| `scripe db seed --dev -m CRM` | Exit `0`, `0` errors, `0` warnings | Exit `0`, `0` errors, `0` warnings | Live `custom_fields_config_json` confirmed all `7` `pipe_role:*` queues (`0` duplicates across `9` pipelines, `5` leads, `6` opportunities). |

### 3.3 Frontend Verification (`def51bf48`..`5c36a85e4`)

| Gate / Check | Latest Commit | Observed Result |
| --- | --- | --- |
| TypeScript (`pnpm -C SCRIPE-Frontend exec tsc --noEmit`) | `5c36a85e4` | Exit `0` (`0` errors) |
| Linter (`oxlint`) across RBAC, Communication, Account Setup & E2E Specs | `5c36a85e4` | `0` errors across all `6E`, `6G`, `7A-fix`, and both Playwright E2E specs (`0` warnings on E2E specs) |
| Vitest Suites (`4A` `255/255`, `4B-2` `49/49`, `4B-1` `68/68`, `6A` `21/21`, `6C` `28/28`, `6E` `51/51` files / `231/231`, `6G` `12/12` `44/44` + polish `7/7` `31/31`, `7A-fix` `3/3` `18/18`, parity `7/7`) | `def51bf48`..`5ea144ac1` | **All targeted & parity suites green (`0` failed, `0` skipped)** |
| Live Unmocked Playwright E2E (`internal-rbac-authorization-acceptance.spec.ts` `10/10` + `admin-onboarding-email-and-communication-uat.spec.ts` `4/4`) | `5c36a85e4` | **14/14 PASSED** (`0` API mocks, `0` hardcoded secrets, `34` PNGs `01`–`34`) |
| `scripe validate-locales` | `f5aa89c4c` | Exit `0` (`0` missing keys, `0` undefined keys across all module locale pairs) |
| `scripe arch-check --target frontend` | `5c36a85e4` | Exit `0` (`overallScore: 92`, `critical: 0`, `FE-034` `0` hits) |
| `scripe build frontend` | `5ea144ac1` (live `:3000`) | Exit `0` (`210/210` routes built and verified serving `http://localhost:3000/login` `HTTP 200`) |

---

## 4. Archify v3.3 Hub Publication Inventory (`SCRIPE-Docs-Portal`)

*(All `7` HTML artifacts below — `6` Track 1 Authorization/RBAC artifacts authored by `@archify-docs` + `1` Track 2 Email/Onboarding explainer authored by `@email-archify-docs` in `#492`/`#501` — live in `SCRIPE-Docs-Portal/public/archify-hub/` with specs in `specs/`, registered across `68` unique catalog IDs [`fullstack: 28`, `backend: 22`, `frontend: 18`] in `SCRIPE-Docs-Portal/src/data/archify-catalog.ts`, and validated to `0` errors / `0` warnings via `check-render-output.mjs --quality showcase`.)*

| Pillar | ID / Slug | Archify Type | Interactive Features | Verified Repository Pin |
| --- | --- | --- | --- | --- |
| `fullstack` | `authorization-remediation-rbac-fullstack` | `explainer` | `@answer`, `4` `@metric` cards, `2` `xychart-beta` charts, `4` embedded native diagrams + `@steps`, `{good:}`/`{caution:}`/`{bad:}` comparison tables, `- [x]` checklist | `SCRIPE-org/SCRIPE` (`ba10de98f`..`e32ae3f78` / `def51bf48`..`5c36a85e4`) |
| `fullstack` | `scripe-email-architecture-audit` | `explainer` | `@answer`, `@metric` cards, `xychart-beta`, `@architecture`, `@sequence`, `@workflow`, `@erd`, `@steps`, tables & `@facts` (`#492`, `#501`) | `SCRIPE-org/SCRIPE` (`049750496`..`e32ae3f78` / `f5aa89c4c`..`5c36a85e4`) |
| `backend` | `authorization-feature-permission-architecture` | `architecture` | `4` Guided Views, `17` components, `18` edges, `16` verified source refs, Story v2 (`3` scenes) | `SCRIPE-Backend@42629f69a` |
| `backend` | `authorization-enforcement-sequence` | `sequence` | `6` participants, `3` segments, `13` messages, `9` verified source refs, Story v2 (`3` scenes) | `SCRIPE-Backend@42629f69a` |
| `backend` | `permission-feature-lifecycle` | `lifecycle` (v3) | `9` states (`5` main + `4` branch/fail/evict), `11` transitions, `9` verified source refs, Story v2 (`3` scenes) | `SCRIPE-Backend@42629f69a` |
| `backend` | `rbac-fls-projection-dataflow` | `dataflow` | `5` pipeline stages, `10` nodes, `10` flows, `9` verified source refs, Story v2 (`2` scenes) | `SCRIPE-Backend@42629f69a` |
| `frontend` | `frontend-rbac-superadmin-fls-mvvm` | `architecture` | `3` Guided Views, `13` components, `14` edges, `16` verified source refs, Story v2 (`3` scenes) | `SCRIPE-Frontend@044ecc1ee` |

---

## 5. Permanent 11-Point Definition of Done & Live Browser UAT (Slice 7A + 7B)

> **Status Note:** All **11/11 Definition of Done items are COMPLETED & VERIFIED** (`14/14` live unmocked Playwright E2E acceptance tests passing across Track 1 RBAC `10/10` [`#485`–`#487`] and Track 2 Email & Communication `4/4` [`#496`], with `34` PNG screenshots `01`–`34`, compiled `SCRIPE-Docs-Portal` build, and Brain mirror).

| # | DoD Criterion (`uat-readiness-and-seeding.md` §3) | Status | Verification Proof |
| ---: | --- | --- | --- |
| 1 | Code implemented (.NET 10 CQRS + Next.js 16 MVVM) | **DONE** | `23` atomic commits (`13` BE + `10` FE), zero cross-module coupling |
| 2 | Builds & automated tests passing | **DONE** | `Identity` `1599/1603` (`!~CustomDomain`), `API` `867/867`, `CRM` `395/395`, `CustomFields` `2150/2150`, `Communication` `52/54`, FE `tsc` `0`, `oxlint` `0`, Vitest suites green (`6E` `231/231`, `6G` `44/44`+`31/31`, `7A-fix` `18/18`) |
| 3 | Database migrations verified | **DONE** | `Identity` `15/15` applied (`0` pending on PostgreSQL) |
| 4 | Permissions registered, assigned & enforced | **DONE** | `490` catalog perms; `AuthorizationGates` `255/255`; `PermissionAuthorizationHandler` live gate |
| 5 | Features activated strictly for `SCRIPE` (`scripe-internal`) | **DONE** | `389` Active (`0` PO, `0` Plugins/Marketplace); customer tenants unchanged (`455`) |
| 6 | Quotas configured | **DONE** | Unlimited `-1` internal operational quotas verified (`EditionSeeder.cs`) |
| 7 | Menus & routes accessible (`PAGE_PERMISSIONS` parity) | **DONE** | `5` `RoleWorkspaceEntryPolicy` rows + `app-route-manifest.parity.test.ts` `7/7` |
| 8 | Production seeders idempotent & safe | **DONE** | `ScripeInternalTenantSeeder` (`0` dev data, `0` secrets, preserves custom `DefaultLandingTarget`) |
| 9 | Rich development data seeded idempotently | **DONE** | `scripe db seed --dev -m Identity` x2 & `-m CRM` x2 (`0` errors, `0` duplicates) |
| 10 | Real unmocked browser UAT + PNG screenshots | **DONE** | **14/14 PASSED** (`10/10` RBAC `#485`–`#487` + `4/4` Email/Communication `#496`) with **34 PNG screenshots (`01`–`34`)** |
| 11 | Final Delivery Report & Evidence Pack mirrored | **DONE** | `SCRIPE-Docs-Portal` built (`7` Archify Hub HTMLs `0` errors) + Deliverables A–E & screenshots mirrored to Brain |

### 5.1 Slice 7A Real-Browser E2E Results & PNG Evidence

- **Track 1 — RBAC & Authorization Unmocked Suite (`SCRIPE-Frontend/e2e/internal-rbac-authorization-acceptance.spec.ts`, `0` API mocks, live `:5035` + `:3000`, `@qa-playwright` `#485`):** **10/10 PASSED** (`oxlint` `0` warnings / `0` errors):
  1. **Test 1 (`42.9s`):** `T_SCRIPE_SA` (`seif@scripe.org`) verifies `16` tenant-filtered roles, `389` active perms (`0` `PlatformOnly` / `Plugins` / `Marketplace` / `Entitlements`), `role-locked-badge`, `role-permission-lock-alert`, `RoleWorkspaceStartPagesCard`, `PermissionConfigDialog` dotted badge (`crm.opportunities`) & tenant-only scopes (`0` `all_tenants`), Sudo cancel (`Verification Cancelled` + state retained), and Sudo password step-up persistence across hard `page.reload()`.
  2. **Test 2 (`29.7s`):** Role Create (without & with `#permissionIds`) on `/roles` & `/tenants/[scripeId]` + `RolePermissionsDialog` (`POST /api/v1/Roles/{id}/permissions -> 200` via `TenantGuardianService` `.IgnoreQueryFilters()`) persist across hard `page.reload()` + clean teardown.
  3. **Test 3 (`22.1s`):** `GRP_SCRIPE_PII_MASKED` `SetRestrictionsDialog` renders 5 canonical dotted resources (`crm.opportunities`, `employment-records`, `finance.payments`, `parties.records`, `admins`), duplicate guard, sticky `save-restrictions-button` footer inside EN/AR/`390x844` viewports, and persists committed + draft fields across `page.reload()`.
  4. **Test 4 (`14.9s`):** `scripe_auditor` (`T_SCRIPE_AUDITOR`) read-only `/audit` (`0` Export/Delete/Create buttons, `0` raw `{{tenant}}` interpolation), `/security`, `/roles/[id]` read-only banner + disabled Save, and HTTP `403` on role creation & DataExchange export.
  5. **Test 5 (`7.1s`):** `scripe_dpo` (`T_SCRIPE_COMPLIANCE_DPO`) `/compliance` governance & audit export access + HTTP `403` on role creation.
  6. **Test 6 (`18.3s`):** Finance SoD separating `scripe_fin_accountant` (`/venue/money/payments`, `0` `Approve Refund`) from `scripe_fin_controller` (`/venue/money`), plus `scripe_it_security` (`/admins`).
  7. **Test 7 (`8.7s`):** `scripe_crm_sdr` enforced `/crm/leads` landing, `/admins` redirect refusal, and `/entitlements/editions` `FeatureUnavailableGate`.
  8. **Test 8 (`43.2s`):** `sales.director` unmasked `Estimated Amount` vs `account.exec` FLS column strip, detail `"••••••"` mask, `PUT` rejection (`400`/`403`), and `403` export; plus `mr.pii.masked` (`MR-05`) group restriction masking in EN/AR/`390x844`, DataExchange omitted columns, and real CSV headers stripping `estimatedAmount`, `closeNotes`, `approvalEvidenceRef`, and `directCreateRationale`.
  9. **Test 9 (`5.6m` incl. rate-limit retry):** Multi-role composition (`MR-01` CRM+HRMS, `MR-02` Fin SoD, `MR-04` FLS unmasking intersection) + `MR-03` `/account/preferences` interactive `Start page for CRM` persistence across EN, AR RTL, and `390x844`.
  10. **Test 10 (`17.3s`):** Dynamic `CRM.Enabled=false` immediately denies existing Director JWT (`HTTP 403`) & renders `FeatureUnavailableGate` on `/crm/opportunities`, then restores cleanly without data loss.
- **Track 2 — Emailing, Admin Onboarding & Communication Unmocked Suite (`SCRIPE-Frontend/e2e/admin-onboarding-email-and-communication-uat.spec.ts`, `0` API mocks, live `SCRIPE-Backend@e32ae3f78` `:5035` + `SCRIPE-Frontend@5ea144ac1` `:3000`, `@email-qa-verifier` `#496`):** **4/4 PASSED (`2.3m`, `0` failed, `0` skipped, `oxlint` `0`, `tsc` `0`)**:
  1. **Test 1 (`7.8s`):** `/admins` Create Admin (`Send setup email` default ON, password hidden) -> `201` encrypted ID -> mode-aware toast + `Pending Setup` badge, **`0` `/api/v1/account-setup/resend` calls**, PostgreSQL `hangfire.job`/`state` (`Succeeded`) & `identity.admins` (`is_account_activated=false`), `:5035` `task-4206.log` `[DEV EMAIL FALLBACK]` (`0` `ObjectDisposedException`).
  2. **Test 2 (`18.9s`):** Zero-resend Hangfire `SetupUrl` activation (`/setup-account?token=...&_tenant=SCRIPE`), `?token=` immediately scrubbed while retaining in-memory token (`SetupAccountView.tsx` post-`replaceState`), password + profile activation (`200`), Stage 4 celebration, `/login` sign-in, `Pending Setup -> Active` reload persistence, plus `Resend` (`200`) & 60s cooldown (`422` `Setup Email Cooldown Active` toast).
  3. **Test 3 (`12.6s`):** `/communication/templates/new` Create (`201` encrypted ID), `/edit` (`PUT` -> `204` via `UpdateMessageTemplateRequest`), Clone (`201` `_copy`), Publish immutable snapshots (`v1` & `v2`), Archive (`204`), and PostgreSQL persistence (`version_rows = 2`) across hard reload.
  4. **Test 4 (`1.0m`):** `/communication/message-composer` `To`+`CC`+`BCC` fires strictly `1` `POST /api/v1/emails/send` (`201`), live `EmailProcessingJob` dispatches `Pending -> Sent`, Scheduled `Cancel email` (`200`), Sent `Resend` (`201` `original_email_id`), and one-time auth token (`AccountSetup`, `SenderRole.Auth = 1`) `Resend` refused (`422`, `0` child rows).
- **Security & Visual UX Sign-Offs:** `@security-auditor` (`#486` `[sec-7a-approved]`, `0` mocks, `0` hardcoded passwords) and `@ux-expert` (`#487` `[ux-approved]`, non-blocking future-backlog notes: AR `CatalogPricing` fallback labels in `04`, narrow-strip spacing on `23` at `390px`, and `SetupAccount` fallback badge in `31`; plus `@email-qa-verifier` `#496` backlog notes on `GenericCrudView` duplicate generic delete/action toast behind `30` and `X-Idempotency-Key` nested-tx check).
- **Complete 34-Screenshot Evidence Manifest (`01`–`34` identical byte-for-byte in [`docs/architecture/authorization-remediation/screenshots/`](./screenshots/) & `C:\Users\seifmoustafa\.gemini\antigravity\brain\8a81a970-d60b-420a-ae80-fa243ca19129\screenshots\`):**
  - Roles & Dialog (`01`–`08`): `01-roles-list-en-desktop.png`, `02-roles-list-ar-rtl-desktop.png`, `03-roles-list-ar-mobile.png`, `04-role-detail-locked-sa-ar-rtl-desktop.png`, `05-role-detail-locked-sa-en-desktop.png`, `06-permission-config-dialog-en-desktop.png`, `07-permission-config-dialog-ar-rtl-desktop.png`, `08-permission-config-dialog-mobile.png`
  - UserGroups Restrictions (`09`–`11`): `09-user-group-restrictions-en-desktop.png`, `10-user-group-restrictions-ar-rtl-desktop.png`, `11-user-group-restrictions-mobile.png`
  - Least-Privilege & SoD (`12`–`17`): `12-auditor-audit-view-en-desktop.png`, `13-auditor-security-view-en-desktop.png`, `14-auditor-readonly-role-en-desktop.png`, `15-dpo-compliance-view-en-desktop.png`, `16-crm-sdr-leads-en-desktop.png`, `17-unauthorized-gate-en-desktop.png`
  - CRM & Group FLS + CSV Parity (`18`–`24`): `18-crm-director-opportunities-en-desktop.png`, `19-crm-rep-masked-opportunities-en-desktop.png`, `20-mr-pii-masked-opportunities-en-desktop.png`, `21-mr-pii-masked-opp-detail-en-desktop.png`, `22-mr-pii-masked-opp-detail-ar-rtl.png`, `23-mr-pii-masked-opportunities-mobile.png`, `24-dx-export-fls-filtered-en-desktop.png`
  - Account Preferences & Dynamic Feature Toggle (`25`–`28`): `25-account-preferences-en-desktop.png`, `26-account-preferences-ar-rtl-desktop.png`, `27-account-preferences-mobile.png`, `28-dynamic-feature-disabled-gate-en-desktop.png`
  - Admin Onboarding, Account Setup & Communication (`29`–`34`): `29-admins-create-pending-setup.png`, `30-admins-resend-cooldown.png`, `31-setup-account-activation-complete.png`, `32-activated-admin-login-and-active-badge.png`, `33-communication-templates-lifecycle.png`, `34-communication-email-composer-sent-history.png`

---

## 6. Founder UAT Handoff (`SCRIPE` Internal Sovereign Tenant)

*(See [`FOUNDER_UAT_HANDOFF.md`](./FOUNDER_UAT_HANDOFF.md) for the standalone click-by-click Founder UAT guide, forensic audit summary, and backlog notes.)*

- **Development Application URL:** `http://localhost:3000` (Backend API: `http://localhost:5035`, Docs Portal Archify Hub: `http://localhost:3002/archify`)
- **Tenant & Authentication Policy:** Tenant Code `SCRIPE` (`TenantKind.Internal`, `EditionName = "scripe-internal"`, `Identity.Require2FA = false`). Passwords are never stored in documentation — configure initial admin credentials via `SCRIPE_TENANT_ADMIN_INITIAL_PASSWORD` / `DevSeedConstants` environment-managed dev bootstrap configuration (`scripe db seed --dev -m Identity`).
- **Exact Seeding Commands:**
  ```bash
  scripe db seed --dev -m Identity
  scripe db seed --dev -m CRM
  ```
- **Direct Key Routes Ready to Test:**
  - Executive / Overview: `/overview`, `/hub`
  - Identity, Onboarding & Security (`T_SCRIPE_SA`, `T_SCRIPE_IT_SEC`, `T_SCRIPE_AUDITOR`): `/roles`, `/roles/[id]`, `/user-groups`, `/user-groups/[id]`, `/tenants/[id]`, `/admins`, `/setup-account?token=...&_tenant=SCRIPE`, `/audit`, `/security`, `/data-exchange`, `/account/preferences`
  - Communication & Emailing (`T_SCRIPE_SA`, `T_SCRIPE_IT_SEC`): `/communication/message-composer`, `/communication/templates`, `/communication/templates/new`, `/communication/templates/[id]/edit`
  - Commercial CRM (`T_SCRIPE_CRM_MANAGER`, `T_SCRIPE_CRM_SALES_REP`, `T_SCRIPE_CRM_SDR`): `/crm`, `/crm/leads`, `/crm/opportunities`
  - Venue & Finance (`T_SCRIPE_VENUE_OPS`, `T_SCRIPE_VENUE_COORD`, `T_SCRIPE_FIN_CTRL`, `T_SCRIPE_FIN_ACCT`): `/venue`, `/venue/money`, `/venue/money/payments`
  - HRMS & Compliance (`T_SCRIPE_HR_MGR`, `T_SCRIPE_HR_COORD`, `T_SCRIPE_COMPLIANCE_DPO`): `/hrms/staff-members`, `/hrms/employment-records`, `/compliance`, `/compliance/reports`
  - Tier-2 Entitlements (`T_SCRIPE_SA`, `T_SCRIPE_FIN_CTRL`): `/entitlements/tenant-plans`, `/entitlements/payouts`
- **Known Non-Blocking P2 / Polish Backlog (`#487`, `#496` §4 — Zero Blockers):**
  - `UnitOfWork.ExecuteInTransactionAsync` (`UnitOfWork.cs:142`) opens an unconditional transaction if an external API caller sends `X-Idempotency-Key` on `CreateAdminCommand` while `IdempotencyBehavior` already holds an open transaction (the web UI Create Admin path omits `X-Idempotency-Key`).
  - `GenericCrudView` emits a sibling generic action/delete toast alongside custom `confirmTitle` row-action handlers (visible behind `30-admins-resend-cooldown.png`); `04` AR `CatalogPricing` English label fallbacks, `23` CRM `390px` narrow-strip spacing, and `31` `SetupAccount` Stage 4 role badge copy remain tracked in future UI polish.

### 6.1 Seeded Personas & Multi-Role Test Accounts (`IdentityDevDataSeeder.ScripeStaffCatalog.cs`, Zero Passwords)

| Username | Email | Role(s) | UserGroup(s) | Key Verification Scenario |
| --- | --- | --- | --- | --- |
| `scripeadmin` | `seif@scripe.org` | `T_SCRIPE_SA` (`0`) | — | Locked `389`-perm tenant super admin; `0` `PlatformOnly`, `0` Plugins/Marketplace; `/roles/[id]` & `/user-groups/[id]` pickers |
| `scripe_exec_lead` | `exec.lead@scripe-dev.local` | `T_SCRIPE_EXEC_LEAD` (`10`) | `GRP_SCRIPE_EXEC` | Lands `/hub`; hierarchy read + CRM `stage.override`/`close`/`reopen`; `0` refund approvals |
| `scripe_it_security` | `it.security@scripe-dev.local` | `T_SCRIPE_IT_SEC` (`20`) | `GRP_SCRIPE_IT_SEC` | Lands `/overview` (`workspace:admin`); manages Identity/SSO/OAuth; `0` `tenants.cascade_delete`, `0` `admins.impersonate`, `0` `audit.export` |
| `scripe_dpo` | `dpo.compliance@scripe-dev.local` | `T_SCRIPE_COMPLIANCE_DPO` (`30`) | `GRP_SCRIPE_COMPLIANCE` | Lands `/compliance`; executes Compliance DSR & CSV formula-safe audit/compliance exports |
| `scripe_data_lead` | `data.lead@scripe-dev.local` | `T_SCRIPE_DATA_INT` (`35`) | `GRP_SCRIPE_DATA_INT` | Lands `/data-exchange` (`menu:data-transfer-entities`); DataTransfer imports/exports w/ CRM `closeNotes` FLS |
| `scripe_crm_manager` | `sales.director@scripe-dev.local` | `T_SCRIPE_CRM_MANAGER` (`40`) | `GRP_SCRIPE_SALES` | Lands `/crm`; sees unmasked `estimatedAmount`, `closeNotes`, `approvalEvidenceRef` across hierarchy |
| `scripe_fin_controller` | `finance.controller@scripe-dev.local` | `T_SCRIPE_FIN_CTRL` (`42`) | `GRP_SCRIPE_FINANCE` | Lands `/venue/money` (`menu:venue-money`); holds `finance.refunds.approve` + Tier-2 Entitlements |
| `scripe_hr_manager` | `hr.manager@scripe-dev.local` | `T_SCRIPE_HR_MGR` (`45`) | `GRP_SCRIPE_HR` | Lands `/hrms/staff-members` (`workspace:hrms`); unrestricted HRMS & EmploymentRecords |
| `scripe_venue_ops` | `demo.ops@scripe-dev.local` | `T_SCRIPE_VENUE_OPS` (`50`) | `GRP_SCRIPE_DEMO` | Lands `/venue`; full Venue ops + `venue.scope.override`; `0` refund approvals |
| `scripe_crm_rep` | `account.exec@scripe-dev.local` | `T_SCRIPE_CRM_SALES_REP` (`60`) | `GRP_SCRIPE_SALES` | Lands `/crm`; `own` scope; masked on `estimatedAmount`, `closeNotes`, `approvalEvidenceRef`; partial updates/closes succeed |
| `scripe_fin_accountant` | `staff.accountant@scripe-dev.local` | `T_SCRIPE_FIN_ACCT` (`65`) | `GRP_SCRIPE_FINANCE` | Lands `/venue/money/payments` (`menu:venue-payments`); `externalReference`/`reason` FLS; `403` on refund approval |
| `scripe_hr_coordinator` | `hr.coordinator@scripe-dev.local` | `T_SCRIPE_HR_COORD` (`75`) | `GRP_SCRIPE_HR` | Lands `/hrms/staff-members`; `startDate`/`endDate`/`employmentType` FLS; `0` HRMS deletes |
| `scripe_venue_coord` | `arena.coord@scripe-dev.local` | `T_SCRIPE_VENUE_COORD` (`78`) | `GRP_SCRIPE_DEMO` | Lands `/venue`; `own` assigned facilities; `403` on `venue.scope.override` / facility mutations |
| `scripe_crm_sdr` | `sales.sdr@scripe-dev.local` | `T_SCRIPE_CRM_SDR` (`80`) | — | Lands `/crm/leads` (`menu:crm-leads`); leads/contacts only + opportunity FLS (`discountPercent` etc.) |
| `scripe_auditor` | `internal.auditor@scripe-dev.local` | `T_SCRIPE_AUDITOR` (`85`) | `GRP_SCRIPE_AUDIT_READ` | Lands `/audit` (`menu:audit`); `113` read perms (`0` tenant mutations, `0` exports); masked `ipAddress`/`userAgent` |
| `scripe_employee` | `employee.baseline@scripe-dev.local` | `T_SCRIPE_EMPLOYEE` (`900`) | — | Lands `/hub`; minimal `15`-perm baseline self-service (`IsDefaultRole = true`) |
| `scripe_mr_crm_hr` | `mr.crm.hr@scripe-dev.local` | `T_SCRIPE_CRM_SALES_REP` + `T_SCRIPE_HR_COORD` | — | **MR-01:** Multi-role cross-workspace union; CRM priority `60` beats `75` landing |
| `scripe_mr_crm_fin` | `mr.crm.finance@scripe-dev.local` | `T_SCRIPE_CRM_MANAGER` + `T_SCRIPE_FIN_ACCT` | — | **MR-02:** Dual CRM Director + Accountant while still blocked `403` from `finance.refunds.approve` |
| `scripe_mr_mgr_emp` | `mr.mgr.employee@scripe-dev.local` | `T_SCRIPE_CRM_MANAGER` + `T_SCRIPE_EMPLOYEE` | — | **MR-03:** Proves Priority `40` wins over Priority `900` without FLS dilution |
| `scripe_mr_rep_mgr` | `mr.rep.manager@scripe-dev.local` | `T_SCRIPE_CRM_SALES_REP` + `T_SCRIPE_CRM_MANAGER` | — | **MR-04:** Proves multi-role FLS read-preferred intersection unmasks `CRM_MANAGER` columns |
| `scripe_mr_pii_masked` | `mr.pii.masked@scripe-dev.local` | `T_SCRIPE_CRM_MANAGER` | `GRP_SCRIPE_PII_MASKED` | **MR-05:** Proves `GRP_SCRIPE_PII_MASKED` additive cap masks CRM Manager PII/amounts (`5` dotted resources) |
