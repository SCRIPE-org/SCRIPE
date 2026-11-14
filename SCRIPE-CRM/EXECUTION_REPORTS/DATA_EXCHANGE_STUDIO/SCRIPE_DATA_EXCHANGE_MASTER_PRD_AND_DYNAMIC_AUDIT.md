# SCRIPE Data Exchange Studio — Master PRD, Deep-Dive Architecture Audit & Wave 2 Blueprint

> **Document Purpose:** Complete end-to-end Product Requirements & Engineering Reference answering every architectural, operational, security, UX, and extensibility question for **SCRIPE Data Exchange Studio** — from first line to last line — including a line-by-line **Dynamic vs. Hardcoded Audit** and **Wave 2 Module Expansion Blueprint**.

---

## Executive Summary

| Question | Definitive Answer |
|---|---|
| **What is Data Exchange Studio?** | SCRIPE's metadata-driven, tenant-isolated universal intake, formula-safe export, and multi-sheet relational migration engine (`Scripe.Module.DataTransfer` + `@core/data-exchange`). |
| **Platform-only or Tenant-scoped?** | **Strictly Tenant-Scoped** (`ITenantAwareEntity` + `TenantId` required). Platform Super Admins use the top-bar **Tenant Switcher** to enter a tenant before running imports/exports. In global Platform Context (`TenantId == null`), `RequiresTenantContext: true` hides the menu entries cleanly instead of failing with `422`. |
| **Why do Admin pages (`/admin/data-exchange`, `/jobs`, `/presets`) have different actions?** | Each page has a clear domain role: **Entities (`/admin/data-exchange`)** is a live capability registry + launcher; **Jobs (`/admin/data-exchange/jobs`)** is the execution monitor + launcher; **Presets (`/admin/data-exchange/presets`)** manages reusable column-mapping templates (create via Studio, launch Studio preloaded with preset, set default, delete). |
| **Why did some pages show `Multi-Sheet Migration` and others didn't?** | Previously `enableMultiSheetMigration` and `multiSheetEntityKeys` had to be passed manually per view. We upgraded the backend DTO (`RelatedMultiSheetEntityKeys`) and `@core/data-exchange` so **any entity whose module/DAG has ≥ 2 related entities discovers its multi-sheet group automatically**! |
| **Where are Custom Fields (`cf:*`) handled?** | **100% Dynamic!** Custom fields defined in `/custom-fields` are automatically merged into `GetDescriptorAsync`, Smart Templates (`.xlsx` dropdown validation), Column Mapping, Dry-Run, Single/Multi-Sheet Import, and FLS-redacted Exports with zero DataTransfer code changes. |

---

## Part 1 — Complete End-to-End Product & Architecture Guide

### 1.1 Platform vs. Tenant Context Boundary (Security & Tenancy Model)

All Data Exchange entities, jobs, saved presets, and legacy key mappings belong strictly to a **single Tenant**:

1. **Tenant Isolation Enforced Across Every Table:**
   - `DataTransferJob`, `SavedMappingPreset`, and `ExternalLegacyKeyMap` all implement `ITenantAwareEntity` inside the isolated `datatransfer` schema (`DataTransferDbContext`), with `DataTransferJob` inheriting `AggregateRoot<Guid>` and emitting `DataExchangeJobCompletedEvent` to `datatransfer.outbox_messages` on terminal completion.
   - All target domain tables (`crm.accounts`, `crm.contacts`, `crm.leads`, `crm.opportunities`, `crm.activities`, `party.persons`, `party.organizations`, `party.contact_points`, `identity.users`, `identity.admins`) are tenant-scoped (`TenantId`).
2. **Backend Guard (`DataExchangeOrchestrator.cs`):**
   - Calls `ResolveTenantIdOrEmpty()`. If `tenantId == Guid.Empty` (a Platform Super Admin browsing in global Platform Context without a selected tenant), the API returns HTTP `400 / 422` (`Error.Validation("DataTransfer.TenantRequired", ...)`).
3. **Why Bulk Platform Operations Are Explicitly Forbidden (`DataExchangeSecurityPolicy`):**
   - Sovereign platform constructs (`Tenants`, `Editions`, `SYSTEM_SUPER_ADMIN`, signing keys, webhook secrets) can never be imported or exported via spreadsheets (`ADR-039 §2.3.4`, `AdminDataExchangeProvider.cs`). Even admin imports (`identity.admin`) are strictly scoped to `a.TenantId == tenantId` and forbid `SYSTEM_SUPER_ADMIN`.
4. **Navigation Alignment (`DataTransferMenuProvider.cs`) & Guidance Banner (`DataExchangeTenantRequiredCard`):**
   - Fixed by setting `RequiresTenantContext: true` on `data-transfer-group` and all 3 children (`data-transfer-entities`, `data-transfer-jobs`, `data-transfer-presets`), matching `IdentityMenuProvider`'s `"users"` entry.
   - **How a Platform Super Admin uses Data Exchange Studio:** Click the top header **Tenant Switcher**, select the target tenant (e.g., `Al-Ahly Sporting Club`), and the **Administration → Data Exchange** workspace automatically appears in the sidebar.
   - If a user bookmarks `/admin/data-exchange/*` directly in Platform Context without a tenant, the views render **`DataExchangeTenantRequiredCard`** with actionable Tenant Switcher guidance (`/tenants` link + Retry) instead of an opaque error.

---

### 1.2 Features, Editions, Quotas & Permissions Matrix

Data Exchange Studio enforces a **3-Layer Gate** before any operation executes:

#### Layer A — Feature Flags (`DataTransferFeatureProvider.cs` & `EditionSeeder.cs`)

| Feature Key | Purpose | Free | Starter / Basic | Standard / Pro | Enterprise / Ultra |
|---|---|---|---|---|---|
| `DataTransfer.Access` | Access Studio UI, Entity Catalog, Jobs, Presets, Templates | `false` | `true` | `true` | `true` |
| `DataTransfer.Import` | Upload inspection, Dry-Run, Single-Entity Import | `false` | `false` | `true` | `true` |
| `DataTransfer.Export` | Formula-safe, FLS-redacted XLSX/CSV Exports | `false` | `true` | `true` | `true` |
| `DataTransfer.MultiSheetMigration` | Topological Multi-Sheet Workbook Migration + Cascade Diagnostics | `false` | `false` | `false` | `true` |

> Additionally, each entity descriptor declares an optional `RequiredFeatureKey` (e.g. module access) and `ModuleImportFeatureKey` (e.g., `CRM.DataImport`, `PartyKernel.DataImport`, `Identity.BulkProvisioning`). **Both** the DataTransfer feature AND the owning module feature must be enabled for the tenant.

#### Layer B — RBAC Permissions (`DataTransferPermissionProvider.cs` & `[Authorize]` Controller Policy)

> `DataTransferController` enforces `[Authorize]` + per-endpoint `[PermissionRequired("datatransfer.*")]` (class-level `[AdminOnly]` was intentionally removed so operational CRM roles are never blocked).

| Permission Code | Default Assigned Roles | Capabilities Granted |
|---|---|---|
| `datatransfer.jobs.view` | `SUPER_ADMIN`, `TENANT_SUPER_ADMIN`, `ADMIN`, `CRM_SALES_OPS_ADMIN`, `CRM_MANAGER`, `CRM_SALES_MANAGER`, `CRM_SALES_REP` | View Entity Catalog, Download Smart Templates, View Jobs & Progress, Download Completed Export & Rejected Workbooks |
| `datatransfer.jobs.manage` | `SUPER_ADMIN`, `TENANT_SUPER_ADMIN`, `ADMIN`, `CRM_SALES_OPS_ADMIN`, `CRM_MANAGER`, `CRM_SALES_MANAGER`, `CRM_SALES_REP` | Inspect uploads, Run Dry-Run, Execute Single-Entity Imports, Run Exports, Cancel Active Jobs |
| `datatransfer.presets.view` | Same 7 roles above | View Saved Mapping Presets |
| `datatransfer.presets.manage` | Same 7 roles above | Create, Update, Set Default, and Delete Saved Mapping Presets |
| `datatransfer.migrations.execute` | `SUPER_ADMIN`, `TENANT_SUPER_ADMIN`, `ADMIN`, `CRM_SALES_OPS_ADMIN`, `CRM_MANAGER`, `CRM_SALES_MANAGER` *(excludes `CRM_SALES_REP`)* | Execute Multi-Sheet Topological Tenant Migrations |

> **Compound Entity Security Gate (`DataExchangeOrchestrator`):** Having `datatransfer.*` permission alone NEVER grants bypass access to an entity! On every request (`ListEntities`, `GetDescriptor`, `DryRun`, `ExecuteImport`, `ExecuteExport`), the orchestrator ALSO checks the target entity's own permissions (`RequiredViewPermission`, `RequiredImportPermission`, `RequiredCreatePermission`, `RequiredUpdatePermission`, `RequiredExportPermission`) AND Field-Level Security (`IRestrictedFieldsResolver`) for both core columns and Custom Fields (`cf:*`). Unknown `entityKey` lookups return `Result.Failure` (`DataTransfer.UnknownEntity` / `404`).

#### Layer C — Pre-Flight Quota Reservations (`IQuotaCounterService`)

- If an entity defines a `QuotaFeatureKey` / `QuotaResourceType` (e.g., max leads/users in edition), Step 3 (**Dry-Run**) calculates exact `EstimatedNewInserts` vs. `RemainingQuotaSlots` (`Limit - Used - Reserved`).
- Updates to existing records in `Update` or `Upsert` mode **do not consume new creation quota slots**.
- Before execution starts, `ExecuteImportAsync` acquires an atomic 2-hour reservation lease (`TryReserveSlotsAsync`) while commits stream in `250`-row chunks; at completion, failure, or cooperative cancellation, unused reserved slots are reconciled cleanly (`ReconcileReservationLeaseAsync`). There is no destructive post-completion rollback job — pre-flight dry-run + chunk isolation + rejected `.xlsx` export + chunk-boundary cancellation provide deterministic recovery.

---

### 1.3 How Every Admin Screen Works (Read-Only vs. Actionable & How to Create / Update)

| Route | Screen | Read-Only vs. Actionable | How to Create / Update Records Here |
|---|---|---|---|
| **`/admin/data-exchange`** | **Entity Catalog & Quotas** | **Catalog Read + Operational Actions** | Domain entities (`crm.lead`, `party.person`, etc.) represent registered backend modules/tables, so operators do not hand-type arbitrary entities. **To add new Custom Columns** to any entity so they appear in Import, Export, and Templates, create them in **Administration → Custom Fields (`/custom-fields`)**. Use the **`⋯` Actions menu** (or Cards) here to: **Download Smart Template (`.xlsx`)**, **Launch Import Studio**, **Multi-Sheet Migration**, or **Export Data**. |
| **`/admin/data-exchange/jobs`** | **Execution History** | **Monitor + Launcher** | Jobs are created automatically whenever an operator runs an **Import**, **Multi-Sheet Migration**, or **Background Export** — either from any module toolbar (`CRM`, `PartyKernel`, `Identity`) or directly from the **`Launch Data Exchange Studio`** header button on this page. Use `⋯` actions to **Download Export**, **Download Rejected Rows (`.xlsx`)**, or **Cancel Job** (`Queued` / `Running`). |
| **`/admin/data-exchange/presets`** | **Saved Mapping Presets** | **Full Preset Lifecycle** | **How to Create:** Click **`Create Preset in Studio`** (or open Import Studio from any page) → upload a sample sheet → configure your Column Mappings & 17 Normalization Rules → enter a **Preset Name** in Step 2's Preset Bar → click **`Save Preset`**. Saving with the same name updates/upserts the preset. **Actions on `/presets`:** **`Use Preset in Import Studio`** (opens Studio pre-loaded with that preset), **`Set as Default`**, and **`Delete Preset`**. |

---

### 1.4 Single-Sheet `Import Data` vs. `Multi-Sheet Migration`

| Capability | Single-Sheet `Import Data` | `Multi-Sheet Migration` |
|---|---|---|
| **Target Scope** | **1 entity** at a time (e.g., only `Leads` or only `Contacts`). | **Multiple related entities** in one coordinated `.xlsx` workbook (e.g., `Accounts → Contacts → Leads → Opportunities → Activities`, or `Organizations → People → Contact Points`). |
| **Feature Gate** | `DataTransfer.Import` | `DataTransfer.Import` **+** `DataTransfer.MultiSheetMigration` (`Enterprise` / `Ultra` tiers). |
| **Permission Gate** | `datatransfer.jobs.manage` + entity import permission. | `datatransfer.migrations.execute` (`CRM_MANAGER`+ / `ADMIN`) + import permissions on all mapped sheets. |
| **Execution Engine** | Validates & commits rows for 1 sheet (`<= 250` rows sync in-dialog; `> 250` rows background job + Floating Dock + Sileo Toast). | Builds a **Topological Dependency Graph (DAG)** using `ParentEntityKeys` (Kahn's algorithm), executes parent sheets before child sheets, resolves intra-workbook `ExternalKey` references to newly minted `Guid`s (recorded in `ExternalLegacyKeyMap`), and marks child rows referencing failed parents with `PARENT_ROW_FAILED` (`_CascadeParentRef`) in the Rejected `.xlsx` workbook! |
| **When Available in `Data Exchange` Menu** | On every importable CRUD view (auto-wired via `GenericCrudView`). | **Now 100% Dynamic!** Automatically appears on every CRUD page whose backend `RelatedMultiSheetEntityKeys` contains `> 1` entity (CRM's 5 entities, PartyKernel's 3 entities, Identity's 2 entities, and any future Wave 2 module DAG), plus `/admin/data-exchange`. |

---

### 1.5 Complete 4-Stage Studio Pipeline + 17-Rule Normalization + Async Background Architecture

1. **Step 1 — Upload & Inspect (`POST /inspect`):**
   - Accepts `.xlsx`, `.csv`, `.tsv` up to `25 MB` (`26,214,400` bytes).
   - `OwaspSpreadsheetSecurityValidator` enforces magic-byte signature validation (`PK\x03\x04` for ZIP/XLSX, binary rejection on CSV/TSV), rejects `.xlsm`/VBA macros, external relationships/XXE (`DtdProcessing.Prohibit`, `XmlResolver = null`), and ZIP bombs (`100 MB` uncompressed ceiling, max `1,000` entries, max `100x` compression ratio).
   - Reads headers + 5 sample rows and runs deterministic alias & bilingual scoring (`Exact` / `Fuzzy` / `None`).
2. **Step 2 — Column Mapping, Presets & 17-Rule Normalization:**
   - Full-viewport Studio (`z-[900]`) with unsaved-progress guard (`StudioConfirmExitDialog` using canonical `@core/ui/confirmation-dialog`).
   - Inline compatibility hover tooltips (`z-[950]`) explaining type mismatches + concrete sample values + remediation hints, plus clickable jump-to-row error chips.
   - **17 Deterministic Linear-Time `O(n)` Normalization Transforms (`DataExchangeTransformRule`):**
     1. `Trim`, 2. `Uppercase`, 3. `Lowercase`, 4. `DefaultValue`, 5. `DateFormat`, 6. `SourceTimeZoneId`, 7. `CanonicalizeNullTokens` (`N/A`, `#N/A`, `null`, `-`, `—`, `غير متاح`, `لا يوجد`), 8. `CollapseWhitespace`, 9. `NormalizeUnicodeCompatibility` (NFKC + bidi/zero-width strip), 10. `StripArabicDiacritics` (Tashkeel `\u064B-\u065F, \u0670` & Tatweel `\u0640`), 11. `NormalizeArabicLetters` (`أ/إ/آ/ٱ → ا`, `ى/ی → ي`, `ک → ك`), 12. `CaseMode`, 13. `StripCurrencyAndGrouping` (`SAR/EGP/AED/USD/EUR/%`, Arabic-Indic digits `٠-٩ / ۰-۹ → 0-9`, Arabic decimal `٫`), 14. `ConvertAccountingNegatives` (`(1,250.00) → -1250.00`), 15. `DefaultCountryDialCode` (MENA/global E.164 normalization, e.g., `01011223344 → +201011223344`), 16. `NormalizeEmailAddress`, 17. `MultiValueDelimiter` (`|`, `;`, `,`).
   - All rules execute on the **backend** during both Dry-Run and Commit AND have a live real-time preview inside the scrollable `ColumnNormalizationPopover`.
3. **Step 3 — Dry-Run & Quota Simulation (`POST /dry-run`):**
   - Evaluates 100% of rows in-memory against schema constraints, natural-key lookups, `ExternalKey` parent refs, FLS, and Quota Slots **with zero DB writes**.
4. **Step 4 — Non-Blocking Background Execution, Progress, Cancellation & Recovery:**
   - **Small Imports (`<= 250` rows, or `<= 100` for `OneTimeAutoPassword`):** Commit synchronously right inside the Studio with instant summary cards and optional one-time credentials reveal.
   - **Large Imports (`> 250` rows) & Background Exports (`POST /export/jobs`):** Return immediately (`Queued`/`Running`), close or minimize Studio freely, track real-time row/percentage progress via **`DataExchangeFloatingDock`** (pinned bottom corner across navigation) and **`@core/ui/sileo-toast`** notifications, raise `DataExchangeJobCompletedEvent` (`datatransfer.outbox_messages`) upon terminal completion, support **1-click Cancellation** (`POST /jobs/{id}/cancel`), and allow **Rejected Rows (`.xlsx`)** download containing 5 diagnostic columns (`_RowNumber`, `_ErrorCode`, `_ErrorColumn`, `_ErrorMessage`, `_CascadeParentRef`) so operators fix only broken rows and re-upload cleanly!

---

## Part 2 — Dynamic vs. Hardcoded Architecture Audit

How zero-code / pluggable is SCRIPE Data Exchange Studio today, what required manual wiring previously, and what did this upgrade fix?

| Subsystem / Capability | Status | Detailed Audit (Code Evidence) |
|---|---|---|
| **Core Table Columns & Custom Fields (`cf:*`)** | **100% Dynamic** | `DataExchangeOrchestrator.BuildEffectiveDescriptorAsync` merges entity columns + live tenant Custom Fields (`ICustomFieldBatchDataExchangeBridge`) + FLS restrictions (`IRestrictedFieldsResolver`) at runtime. Adding a Custom Field in `/custom-fields` immediately updates Smart Templates, Dropdowns, Column Mapping, Dry-Run, Import, and Export with **zero code changes**. |
| **Smart Template Builder & Excel Dropdowns** | **100% Dynamic** | `SpreadsheetStreamEngine` generates `.xlsx` headers (`@` Text `NumberFormatId = 49`), Excel dropdown data validations (`AllowedValues` including dynamic Custom Field OptionSets!), a bilingual `"Field Guide"` tab, and a VeryHidden `"_scripe_meta"` SHA-256 schema signature tab dynamically from `DataExchangeEntityDescriptor`. |
| **Menu Item Registration** | **Auto-Discovered** | `DataTransferMenuProvider` (`IModuleMenuProvider`) auto-syncs via `MenuItemSeeder.SyncFromProvidersAsync` (now with `RequiresTenantContext: true`). |
| **CRUD Page Toolbar Injection** | **100% Dynamic** | `GenericCrudView` automatically renders `<DataExchangeToolbarActions>` for **any** view declaring `config.entityTypeKey` — zero custom button boilerplate needed on standard CRUD pages. |
| **Multi-Sheet Related Entity Discovery** | **UPGRADED -> 100% Dynamic** | **Previously Hardcoded:** Views (`LeadsView`, `AccountsView`, etc.) manually passed `enableMultiSheetMigration` + `multiSheetEntityKeys: [...]`, so `/party-people`, `/party-organizations`, `/contact-points`, and `/admin/data-exchange` lacked Multi-Sheet Migration. **Now Dynamic:** `DataExchangeOrchestrator` computes `RelatedMultiSheetEntityKeys` from registered `_providers` (`OwningModule` + transitive `ParentEntityKeys` DAG, topologically sorted), returns it on both `DataExchangeEntitySummaryDto` and `DataExchangeDescriptorResponseDto`, and `DataExchangeToolbarActions` defaults `enableMultiSheetMigration` to `true` using `descriptor.relatedMultiSheetEntityKeys` automatically! |
| **Entity Localized Display Names** | **UPGRADED -> Backend-First Dynamic** | **Previously Semi-Hardcoded:** `entity-display-names.ts` kept a static `KNOWN_ENTITY_NAMES_EN/AR` map for toasts/Jobs/Presets when only `entityKey` string was passed. **Now Enhanced:** `getEntityDisplayName` prioritizes backend `descriptor.displayNameEn/Ar` / `entitySummary`, falling back cleanly to i18n keys (`dataExchange.entities.*`) and then formatted key names — future Wave 2 entities work with **zero changes to `entity-display-names.ts`**. |
| **Entity Import/Export Adapters (`IEntityDataExchangeProvider`)** | **Per-Module C# Provider (Intentional Domain Safety)** | Each domain entity requires a C# `IEntityDataExchangeProvider` (`CrmLeadDataExchangeProvider`, `PartyPersonDataExchangeProvider`, `AdminDataExchangeProvider`, etc.). **Why this CANNOT (and should NEVER) be pure blind reflection:** Domain entities enforce invariants, state machines, value objects, monetary currency rules, Result<T> business rules, unique checks, and password hashing/invite policies that raw EF table reflection would dangerously bypass. Adding a new Wave 2 entity cleanly means writing 1 concise C# `EfCoreEntityDataExchangeProviderBase` class inside that module's `Infrastructure/DataExchange/` folder — and **0 changes** to `DataTransfer`, `Core`, or `SCRIPE-Frontend`! |

### How World-Class Platforms Handle This (Industry Benchmark Comparison)
- **Salesforce Data Loader / HubSpot Import:** Require static per-object schemas in UI or separate tools per object. SCRIPE beats HubSpot by embedding a single full-viewport Studio inside every CRUD page + centralized `/admin/data-exchange` hub, with **automatic Custom Field OptionSet Excel dropdowns** and **in-memory + DB multi-sheet topological DAG migration** out of the box.
- **Next Architectural Frontier (Wave 2 -> Wave 3 Dynamic Providers):** Notice in `EfCoreEntityDataExchangeProviderBase.cs`, we can further reduce C# provider boilerplate by adding attribute/convention-driven column descriptors and batch lookup resolvers inside `Core.Infrastructure.DataExchange`, cutting a new module provider down to ~60-90 lines of purely declarative business mapping!

---

## Part 3 — Wave 2 Module Expansion Brainstorm & Roadmap

Now that the core engine and UI are dynamically backend-driven (`RelatedMultiSheetEntityKeys`, auto-toolbar via `entityTypeKey`, backend-first `DisplayNameEn/Ar`, CustomFields bridge), onboarding **Wave 2 Modules** requires **ONLY backend `IEntityDataExchangeProvider` implementations** (and 1 `entityTypeKey` on CRUD views that don't have one yet):

| Priority | Module | Candidate Entities & Topological Migration DAG (`ParentEntityKeys`) | Domain-Specific Considerations & Business Rules |
|---|---|---|---|
| **P1 (High ROI)** | **`Venue`** | `venue.facility` → `venue.resource` → `venue.rate-rule` → `venue.booking-series` | Complex operating-hours JSON / availability blackouts; booking conflict engine (`ResourceId`, UTC time slot overlap checks) MUST run during Dry-Run! Multi-sheet workbook enables migrating an entire sports club's courts, zones, and recurring academy schedules in one upload. |
| **P1 (High ROI)** | **`Hrms`** | `hrms.department` → `hrms.position` → `hrms.employee` → `hrms.shift-schedule` → `hrms.certification` | PII / sensitive fields (`NationalId`, `Salary`, `BankIban`) gated via `[AstraSensitive]` + FLS; `hrms.employee` optionally links/onboards `identity.user` via `DataExchangeIdentityOnboardingMode` + links `party.person`. |
| **P2** | **`OrganizationCore`** | `org.unit-type` → `org.branch` / `org.unit` | Hierarchical self-referencing parent resolution (`ParentUnitExternalKey` -> intra-sheet multi-pass topological sort by depth!). Good candidate for adding `SupportsSelfParentHierarchy` to `DataExchangeOrchestrator`! |
| **P2** | **`WorkManagement`** | `work.board` → `work.column` → `work.item` | Assignee lookup by email/username; priority/status OptionSet dropdowns; SLA target validation. |
| **P3** | **`CatalogPricing`** | `catalog.category` → `catalog.product` → `catalog.rate-card` → `catalog.pricing-rule` | Multi-currency tax/discount validation; date-range overlap checks on rate cards. |
| **P3** | **`Finance`** | **Strict Safety Rule:** Import **Chart of Accounts / Cost Centers / Opening Balances (Draft Journal Entries)** only — **NEVER** allow direct import of `Posted` immutable double-entry ledger lines (`LedgerEntry` must remain append-only balanced!). **Full Formula-Safe Export** for Invoices, Payments, Settlements, and Ledger Reports. | Financial audit immutability must be preserved: imported transactions land in `Draft` state and require approval/posting workflow. |

---

## Appendix A — Currently Registered Entities (Wave 1 Live Catalog — 10 Entities)

| Module | `EntityKey` | `ParentEntityKeys` (DAG Order) | Natural Key(s) | Supported Modes |
|---|---|---|---|---|
| **CRM** | `crm.account` | `—` | `Code` / `Name` | `Insert`, `Update`, `Upsert` |
| **CRM** | `crm.contact` | `crm.account` | `Email` | `Insert`, `Update`, `Upsert` |
| **CRM** | `crm.lead` | `—` | `Email` / `Title` | `Insert`, `Update`, `Upsert` |
| **CRM** | `crm.opportunity` | `crm.account`, `crm.lead` | `Name` | `Insert`, `Update`, `Upsert` |
| **CRM** | `crm.activity` | `crm.account`, `crm.lead`, `crm.opportunity` | `—` (log entries) | `Insert` |
| **Identity** | `identity.admin` | `—` | `Email` | `Insert`, `Update`, `Upsert` |
| **Identity** | `identity.user` | `—` | `Email` | `Insert`, `Update`, `Upsert` |
| **PartyKernel** | `party.organization` | `—` | `LegalName` / `TaxNumber` | `Insert`, `Update`, `Upsert` |
| **PartyKernel** | `party.person` | `—` | `PrimaryEmail` / `FullName` | `Insert`, `Update`, `Upsert` |
| **PartyKernel** | `party.contact-point` | `party.person`, `party.organization` | `Channel + Value` | `Insert`, `Update`, `Upsert` |

---

## Part 4 — Wave 4 Hardening & Post-Edit Verification Summary

All 7 founder-reported Wave 4 issues and architectural audit gaps are resolved and verified post-final-edit:

1. **Docs Portal Coverage (`SCRIPE-Docs-Portal`):** Added complete technical docs (`src/data/content/modules/data-transfer/data-transfer-overview.ts`), 16-endpoint API reference (`src/data/content/api-reference/data-transfer-api.ts`), commercial solution guide (`src/data/content/commercial/data-exchange-studio.ts`), full 7-language localization (`en`, `ar`, `de`, `es`, `fr`, `ru`, `zh`), and updated `/archify` SSOT (`23/23 Verified`).
2. **Platform Super Admin Tenant Boundary:** Added `RequiresTenantContext: true` to all 4 `DataTransferMenuProvider.cs` nodes (`data-transfer-group`, `data-transfer-entities`, `data-transfer-jobs`, `data-transfer-presets`), synchronized DB navigation (`0` Data Exchange menu items in Platform Context vs. `3` routes in Tenant Context), added `TENANT_SCOPED_GUIDANCE_PAGES = ["/admin/data-exchange"]` in `RouteGuard` strictly *after* `canAccessPage(pathname)`, and built `DataExchangeTenantRequiredCard` showing exact server errors (`DataTransfer.TenantRequired`).
3. **Global Pagination Fix (`GenericCrudView` & `GenericTable`):** Added finite numeric sanitization so `0`-result tables and empty search states display **`Showing 0-0 of 0 results`** (never `NaN-NaN` or `1-0`).
4. **Canonical Crimson Confirmation Dialogs:** Migrated `StudioConfirmExitDialog`, `CancelJobDialog`, and `DeletePresetDialog` onto `@core/ui/confirmation-dialog`, and fixed `AlertDialogAction` / `AlertDialogCancel` `asChild` in `src/core/ui/alert-dialog.tsx` + `variant` prop ordering in `src/core/ui/confirmation-dialog.tsx` so destructive buttons render solid crimson without Signal Lime accent collisions in Light or Dark themes.
5. **Preset Default & Studio Launchers:** Added `POST /api/v1/data-transfer/presets/{id:guid}/default` (`SetDefaultPresetAsync` + sibling demotion + `DATA_EXCHANGE_PRESET_DEFAULT_SET` audit log) and wired `Launch Studio`, `Create Preset in Studio`, `Use Preset in Import Studio` (`initialPresetId`), and `Set as Default`.
6. **100% Dynamic Multi-Sheet DAG Discovery:** Added `RelatedMultiSheetEntityKeys` computation to `DataExchangeOrchestrator` and updated `DataExchangeToolbarActions` + `EntitiesCatalogView` so any entity in a multi-entity DAG exposes `Multi-Sheet Migration` automatically with zero manual per-view props.
7. **Post-Final-Edit Verification Scorecard:**
   - Backend (`DataTransfer.Application.Tests`, `-c Release --no-restore`): **`155/155` passed** (`0` failed, `0` skipped); `Identity.Application.Tests`: **`619` passed**, `0` failed, `4` DB-env-skipped Acceptance tests; `scripe arch-check --target backend -m DataTransfer`: **`96/100` (`0` errors)**; Live `:5035` API (`logs/05-live-backend-api-verification.log`): **4/4 gates passed**.
   - Frontend: `tsc -p tsconfig.json --noEmit` Exit `0`; Vitest Core UI + Data Exchange + Admin (`16/16` files, **`74/74` tests passed**) + Vitest CRUD/CRM/PartyKernel (`40/40` files, **`285/285` tests passed**) = **`56` files / `359` tests passed**; `scripe arch-check` **`100/100`** (`core` & `admin/data-transfer`); `scripe validate-locales` Exit `0` (`108` pairs, `18,420` keys, `0` missing, `0` undefined); Live unmocked Playwright E2E (`logs/wave4-playwright-uat.log`) **100% PASS** (`44/44` screenshots verified).
   - Docs Portal: `pnpm --dir SCRIPE-Docs-Portal test` **`4/4` files, `14/14` tests passed** (`319` pages); `scripe build docs` & Archify validator `0` errors (`#184`).
