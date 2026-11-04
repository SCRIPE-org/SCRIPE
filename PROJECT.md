# Project: SCRIPE CRM Full Architecture, Security & Rules Audit & Refactoring

## Architecture
- **Backend**: .NET 10 Modular Monolith (C#), Clean Architecture (Domain, Application, Infrastructure), AstraFlow CQRS, Result<T> pattern, PBAC 5-Layer Security, Multi-DB persistence (PostgreSQL `SCRIPE_UAT`).
- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS, Nexus Design Token System (`--nx-*`), `@core/ui/*` primitives, strict MVVM data flow (`View -> ViewModel -> Repository -> Service -> IApiService`).
- **Database Architecture**:
  - `SCRIPE_UAT` (PostgreSQL localhost:5432): Target UAT database for migrations, multi-tenant seeding, and acceptance testing.
- **Core Principles**: CLI-First, Architecture-Always, Evidence-Required. Strict 5-Gate Workspace Visibility. Zero Side-Effect Invariant. Zero Oracle Leakage. React 19 Compiler Discipline.

## Feature Inventory
Every feature from the Survey phase is mapped below with its assigned milestone:
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | CRM Menu Provider & 5-Gate Visibility | `ContextScope.TenantOnly`, `FeatureFlag = "CRM.Enabled"`, `crm-overview` non-null composite resource, child items HTTP `.read` | M1 | Survey Exp 1 |
| 2 | Menu Item Resource MaxLength Fix | Increase `Resource` `HasMaxLength(100)` to `HasMaxLength(500)` in `MenuItemConfiguration.cs` and alter column in `identity.menu_items` | M1 | Survey Exp 2 |
| 3 | Menu Permission Evaluator & Suffix Resolution | Ensure `GetBaseResource` strips trailing action suffixes so dotted resource `crm.leads.read` resolves `crm.leads` CRUD actions | M1 | Survey Exp 1 |
| 4 | Identity & Menu Unit Tests | Add `CRMMenuProviderTests.cs` and fix pre-existing `Identity.Application.Tests` compile issues (`TenantDrilldownTenantAccessTests`, `ScopedTenantDetailQueryHandlerTests`) | M1 | Survey Exp 1 |
| 5 | EditionSeeder All Tier Matrices & Sports Editions | Add all 7 `CRM.*` keys across Free, Standard, Enterprise tier matrices and all 4 Sports editions with `CRM.Enabled = "true"`, `CRM.MaxLeads = "-1"`, `CRM.MaxOpportunities = "-1"` | M2 | Survey Exp 2 |
| 6 | EntitlementsDevDataSeeder Community Lookup | Fix starter edition lookup so `DevSeedConstants.CommunityTenantId` correctly maps to `sports-starter` instead of falling back to `sports-enterprise` | M2 | Survey Exp 2 |
| 7 | ProviderSeederParityTests Expansion | Guard all 4 Sports editions in matrices, add missing feature assemblies, verify CRM keys/quotas, verify `IModuleMenuProvider` resources against `IModulePermissionProvider` | M2 | Survey Exp 2 |
| 8 | CRMDevDataSeeder Multi-Tenant Idempotent Seeding | Seed rich, realistic CRM data across all 5 dev tenants (`Ahly`, `City`, `Falcon`, `Apex`, `Community`) idempotently with zero duplicates | M2 | Survey Exp 2 |
| 9 | CRM CQRS & Feature Gate Hardening | Implement `IRequireFeature` with `"CRM.Activities.Enabled"` on activity handlers; use `ICommand<T>`; add `IHasRestrictableFields` to `AssignLeadOwnerCommand` | M3 | Survey Exp 3 |
| 10 | Decouple Tenant Provisioning (Zero Side-Effect) | Remove `ITenantProvisioner` from `CloseOpportunityCommandHandler`; decouple fulfillment to `CrmFulfillmentRequest` per Decision D6 and §7.2 | M3 | Survey Exp 3 |
| 11 | Eliminate Information Oracle Leakage | Replace `400 BadRequest` (`CRM_INVALID_ENCRYPTED_ID`) with indistinguishable `404 NotFound` (`CRM_RECORD_NOT_FOUND`) across all CRM controllers | M3 | Survey Exp 3 |
| 12 | Controller Route & Idempotency Hardening | Remove unauthorized `PUT /api/v1/crm/contacts/{id}`; enforce required `Idempotency-Key` header check on mutation endpoints; fix RowVersion Base64 string | M3 | Survey Exp 3 |
| 13 | React 19 Compiler Discipline in CRM | Remove manual `useMemo` on lightweight date formatting in `KanbanCard.tsx:52-60` | M4 | Survey Exp 3 |
| 14 | Page Permissions Gate Alignment | Update `PAGE_PERMISSIONS["/crm"]` from empty array `[]` to composite CRM overview permissions; add missing routes | M4 | Survey Exp 3 |
| 15 | Global Locale Registry Inclusion | Register all 6 CRM sub-module locales in `SCRIPE-Frontend/src/core/locales/module-registry.ts` for eager startup registration | M4 | Survey Exp 3 |
| 16 | PostgreSQL Reseeding & Universal Verification Gate | Reseed PostgreSQL `SCRIPE_UAT` database; execute `scripe build backend`, `scripe build frontend`, `scripe arch-check`, unit tests, and `scripe validate-locales` | M5 | Survey Exp 1, 2, 3 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Menu Pipeline, Permissions & Identity Seeder Hardening | Features 1, 2, 3, 4 (`CRMMenuProvider.cs`, `MenuItemConfiguration.cs`, `MenuPermissionEvaluator.cs`, `Identity.Application.Tests`) | none | **DONE** (174 CRM tests passed, 80 Identity tests passed) |
| M2 | Edition Matrices, Entitlements, Parity Tests & Multi-Tenant Dev Seeder | Features 5, 6, 7, 8 (`EditionSeeder.cs`, `EntitlementsDevDataSeeder.cs`, `ProviderSeederParityTests.cs`, `CRMDevDataSeeder.cs`) | none | **DONE** (6/6 parity tests passed, 0 build errors) |
| M3 | Backend CRM Architecture, Security, FLS & Controllers Refactoring | Features 9, 10, 11, 12 (`CRM.Application`, `CloseOpportunityCommandHandler.cs`, `LeadsController`, `OpportunitiesController`, `ContactsController`, `AccountsController`) | none | **DONE** (174 tests passed, 0 build errors, arch-check clean) |
| M4 | Frontend CRM MVVM, React 19, Tokens, Locales & Page Permissions | Features 13, 14, 15 (`KanbanCard.tsx`, `permissions.ts`, `module-registry.ts`, frontend tests) | none | **DONE** (45 tests passed, build clean, locales valid) |
| M5 | Database Reseeding & Universal Verification Gate | Feature 16 (PostgreSQL `SCRIPE_UAT` reseeding, `scripe build backend`, `scripe build frontend`, `scripe arch-check`, `scripe test`, `scripe validate-locales`) | M1, M2, M3, M4 | **DONE** (Reseeding clean, 0 build errors, 0 arch violations, 204 backend tests passed, 45 frontend tests passed) |

## Interface Contracts
### Identity / Menu ↔ CRM
- `CRMMenuProvider` implements `IModuleMenuProvider`:
  - `Workspace.ContextScope`: `WorkspaceContextScope.TenantOnly`
  - `Workspace.FeatureFlag`: `"CRM.Enabled"`
  - `Workspace.RequiredPermission`: `null`
  - `crm-overview` `Resource`: `"crm.leads.read|crm.opportunities.read|crm.accounts.read|crm.contacts.read|crm.activities.read|crm.pipelines.read|crm.reports.read"`
  - Child items: `crm.leads.read`, `crm.opportunities.read`, `crm.accounts.read`, `crm.contacts.read`, `crm.activities.read`
- `identity.menu_items` table:
  - `resource` column length: `character varying(500)`

### Entitlements ↔ CRM
- Edition keys:
  - `CRM.Enabled`: `"true"` for `sports-starter`, `sports-pro`, `sports-ultra`, `sports-enterprise`
  - `CRM.MaxLeads`: `"-1"`
  - `CRM.MaxOpportunities`: `"-1"`
  - `CRM.MaxPipelines`: `"1"` for starter/pro, `"-1"` for ultra/enterprise
  - `CRM.Pipelines.Custom`: `"true"` for ultra/enterprise
  - `CRM.ManagerGrants.Enabled`: `"true"` for ultra/enterprise
  - `CRM.Activities.Enabled`: `"true"` for all sports editions

### CRM Backend ↔ Frontend API
- All encrypted IDs: 404 NotFound on failure (no 400 info leakage).
- All mutation endpoints (`POST /leads`, `POST /accounts`, `POST /contacts`, `POST /activities`, `POST /opportunities`): require `Idempotency-Key` header.
- RowVersion on DTOs: 24-character Base64 string of 16-byte token.

## Code Layout & File Boundaries
- **Milestone 1 Exclusive Files**:
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMMenuProvider.cs`
  - `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/EntityConfigurations/MenuItemConfiguration.cs`
  - `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/MenuPermissionEvaluator.cs`
  - `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyMenuQueryHandler.cs`
  - `SCRIPE-Backend/tests/Identity.Application.Tests/TenantDrilldownTenantAccessTests.cs`
  - `SCRIPE-Backend/tests/Identity.Application.Tests/ScopedTenantDetailQueryHandlerTests.cs`
  - `SCRIPE-Backend/tests/CRM.Application.Tests/CRMMenuProviderTests.cs` (new)
- **Milestone 2 Exclusive Files**:
  - `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs`
  - `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EntitlementsDevDataSeeder.cs`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/Seeding/CRMDevDataSeeder.cs`
  - `SCRIPE-Backend/tests/Core.Application.Tests/ProviderSeederParityTests.cs`
- **Milestone 3 Exclusive Files**:
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/**` (excluding `CRMDevDataSeeder.cs`)
  - `SCRIPE-Backend/src/Host/API/Controllers/CRM/**`
- **Milestone 4 Exclusive Files**:
  - `SCRIPE-Frontend/src/modules/crm/**`
  - `SCRIPE-Frontend/src/app/(modules)/(workspace-crm)/crm/**`
  - `SCRIPE-Frontend/src/core/common/types/permissions.ts`
  - `SCRIPE-Frontend/src/core/locales/module-registry.ts`
- **Milestone 5 Shared Verification**:
  - PostgreSQL database `SCRIPE_UAT` reseeding script & verification commands.

## Founder Directive: Clean-Slate Re-architecture & Monorepo Parity Law
- **Zero Workarounds Law**: Dev database was dropped by the founder. No legacy backward-compatibility constraints or dirty workarounds. Complete root-cause refactoring across backend, frontend, seeders, and configurations.
- **Monorepo Menu & Permission Parity Law**: Audit and verify all 18 `IModuleMenuProvider` implementations in `SCRIPE-Backend/src/Modules/` and declare cross-module tests in `ProviderSeederParityTests.cs` verifying that every single menu item's `Resource` and `FeatureFlag` resolves to valid registered permissions and features.
- **Clean Database Lifecycle**: Recreate database from clean migrations and seeders (`dotnet run --project SCRIPE-Backend/src/Host/API/API.csproj -- --migrate --seed --seed-dev`), verifying 0 errors and idempotent multi-tenant dev seeding.
