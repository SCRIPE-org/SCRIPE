# SCRIPE Data Exchange Studio — Complete As-Built Architecture & Developer Reference

> **Document Purpose:** Definitive engineering onboarding and as-built architectural reference for **SCRIPE Data Exchange Studio** (`SCRIPE-Backend`, `SCRIPE-Frontend`, and `SCRIPE-Docs-Portal`). Every file path, symbol name, configuration threshold, endpoint, database entity, test result, and behavioral claim in this document reflects the verified repository implementation as inspected on `2026-11-14`. Where PRD or documentation claims differ from actual code, both are explicitly contrasted.

---

## 1. Repository Investigation — Documented vs. As-Built Audit

### Summary Verdict

**SCRIPE Data Exchange Studio** is a production-grade, metadata-driven bulk ingestion, validation, formula-safe export, and multi-sheet tenant migration platform spanning Core infrastructure, a dedicated `DataTransfer` module (`16` REST endpoints), `10` domain-specific `IEntityDataExchangeProvider` adapters across `3` owning modules (`CRM`, `PartyKernel`, `Identity`), a `CustomFields` bridge, and a `4`-step React `Data Exchange Studio` portal integrated into `GenericCrudView`.

However, code inspection reveals **several material gaps between written specs/PRD/docs and actual runtime behavior**. A developer onboarding onto this codebase must understand these distinctions immediately so they do not build against unimplemented abstractions or miss active security/correctness pitfalls.

### Audit Classification Matrix

#### Verified Implementation
- **Modular Monolith Boundary:** Core contracts live in `Core.Application/DataExchange`, Core OWASP/spreadsheet streaming engines live in `Core.Infrastructure/DataExchange`, and operational orchestration/persistence live in `DataTransfer.{Domain,Application,Infrastructure}`.
- **10 Production Providers via DI:** `DataExchangeOrchestrator` resolves `IEnumerable<IEntityDataExchangeProvider>` at runtime (`crm.account`, `crm.contact`, `crm.lead`, `crm.opportunity`, `crm.activity`, `party.person`, `party.organization`, `party.contact-point`, `identity.admin`, `identity.user`).
- **16 REST Endpoints:** `DataTransferController` (`api/v1/data-transfer`) exposes entity discovery, descriptor retrieval, template download, inspect, dry-run, synchronous/queued import, synchronous/queued export, preset CRUD/default selection, job listing/polling/cancellation, and artifact download.
- **OWASP Upload & Export Hardening:** `OwaspSpreadsheetSecurityValidator` enforces magic-byte verification, `25 MB` upload limits, `100 MB` uncompressed ZIP limits, `1,000` max ZIP entries, `100x` compression ratio bounds, macro/VBA blocking, `DtdProcessing.Prohibit` XML XXE protection, and HTML sanitization. Exports apply `@` Text formatting (`NumberFormatId = 49`) for `.xlsx`, `CsvFormulaGuard`, and bidi-control stripping.
- **Dynamic Custom Fields Bridge:** `CustomFieldBatchDataExchangeBridge` dynamically merges active `cf:*` columns into entity descriptors and handles batch write/export alongside core columns.
- **4-Step React Studio & Auto-Wiring:** `GenericCrudView` auto-derives Data Exchange configuration whenever `entityTypeKey` or `dataExchange` is present; Studio manages Upload/Template, Column Mapping + `DataExchangeTransformRule` normalization popover, Dry-Run + Quota inspection, Commit/Rejected Workbook recovery, Floating Dock polling, and `sileo-toast` morphing (`dx-job-{id}`).
- **Automated Test Suites Executed & Passing:**
  - Backend: `dotnet test SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj` passed **155 / 155** tests (`70` `[Fact]`/`[Theory]` methods across `10` test files) in `7.48s`.
  - Frontend: `vitest run src/core/data-exchange src/modules/admin/data-transfer` passed **72 / 72** tests across `15` test files in `21.97s`.

#### Documented / Expected Behavior vs. Actual Divergences
| Area | PRD / Docs / Expected Design | Verified As-Built Reality |
|---|---|---|
| **Multi-Sheet Clustering** | Dependency-DAG clustering of related entities only | [`DataExchangeOrchestrator.CatalogDiscovery.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L99-L103) uses `if (sameModule || isChildOfCluster || isParentOfCluster)`, pulling **unrelated entities in the same module** (e.g., `identity.admin` + `identity.user`, standalone `crm.lead` + CRM hierarchy) into the same multi-sheet cluster. |
| **Cycle Handling in Topology** | Reject cyclic entity dependencies or guarantee topological parent-before-child ordering | [`DataExchangeOrchestrator.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Topology.cs#L51-L55) on `!progressed` silently calls `ordered.AddRange(remaining); break;` without throwing or failing validation. |
| **Template Schema Fingerprinting** | `_scripe_meta` worksheet stores a SHA-256 schema hash validated on re-upload | [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L536-L548) writes only `SheetName`, `EntityKey`, and literal `SchemaVersion = "1.0"` — no hash is written, and inspection skips `_scripe_*` tabs. |
| **EF Core Base Provider Reuse** | [`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs#L1-L419) serves as the reusable base for entity providers | **0 of 10** production providers inherit from it. It matches `Id`-only, runs N+1 queries inside loops, and commits chunks without per-row fallback. |
| **Job Retry & Artifact Retention** | Retry endpoint for failed rows; 7-day artifact retention in some PRD text | **No `/retry` endpoint** exists among the 16 controller actions; recovery is download rejected `.xlsx` -> fix -> re-upload. Blobs expire after **24 hours** via [`DataTransferArtifactCleanupJob.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/DataTransferArtifactCleanupJob.cs#L1-L38). |
| **Quota Atomic Leases** | Atomic quota slot reservation (`TryReserveSlotsAsync`) prevents concurrent over-subscription across quota-bound entities | **Only `identity.admin`** sets `QuotaResourceType`. The other `9` providers set `QuotaResourceType = null` (`5` run non-atomic DryRun snapshot counts via `GetCurrentUsageCountAsync`; `4` have no quota). |
| **PRD Natural Keys (Appendix A)** | Docs list `Code/Name` (`crm.account`), `Name` (`crm.opportunity`), `Email`-only (`identity.*`), `TaxNumber` (`party.organization`), `Channel+Value` (`party.contact-point`) | Actual C# providers match `OrganizationNameEn` (`crm.account`), `Title` (`crm.opportunity`), `Username`/`Email` (`identity.*`), `LegalName` (`party.organization`), and `(PartyId, Type, NormalizedValue)` (`party.contact-point`). |
| **Entity Display Names** | Server descriptor provides localized names dynamically everywhere | [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts#L28-L54) keeps hardcoded `KNOWN_ENTITY_NAMES_EN/AR` (including unimplemented `"party.relationship"`), used directly without descriptors by [`JobsExecutionView.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/admin/data-transfer/jobs/src/presentation/views/JobsExecutionView.tsx#L61) and [`PresetsView.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/admin/data-transfer/presets/src/presentation/views/PresetsView.tsx#L50). |
| **Multi-Sheet List Source on Frontend** | Driven dynamically from server `relatedMultiSheetEntityKeys` | [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L80-L91) explicitly hardcodes `multiSheetEntityKeys` in CRM while `PartyPersonListView.tsx` relies on backend catalog metadata. |

#### Missing Functionality (Unimplemented)
- **Confidential CustomField Export Decryption:** [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs#L304-L310) encrypts `ValueText`/`ValueLongText` when `Sensitivity >= FieldSensitivity.Confidential`, whereas export projection (`L354-L364`) fails to call `_fieldEncryption.Decrypt(...)` when `canViewSensitive == true`, exporting raw ciphertext.
- **Orphaned `Running` Job Crash Recovery:** [`DataTransferJobProcessorJob.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/DataTransferJobProcessorJob.cs#L1-L38) sweeps `Queued` jobs every minute; any `Running` job interrupted by an API host restart/crash remains stuck until manually cancelled.
- **25 Unbacked Frontend `entityTypeKey` Views:** Across `SCRIPE-Frontend/src/modules`, **35** feature configs declare `entityTypeKey` (triggering `GenericCrudView` auto-wiring), yet only **10** have matching backend `IEntityDataExchangeProvider` implementations (`hrms.*` [7], `entitlements.*` [5], `party.*` extras [4], `compliance.*` [2], `integrations.*` [2], `facilityoperations.*` [2], `communication.message-template` [1], `identity.user-group` [1], `workmanagement.work-item` [1] have no server provider).
- **Schema Drift Hashing & Per-Chunk Legacy Key Persistence:** `_scripe_meta` writes `"1.0"` without hashing, and [`DataExchangeOrchestrator.Execution.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Execution.cs#L131-L134) persists `ExternalLegacyKeyMap` entries once after all sheets complete rather than per committed chunk.

#### Architectural Inconsistencies
- **Command vs. Query Feature Gate Asymmetry:** Commands in [`DataTransferCommands.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Application/Commands/DataTransferCommands.cs#L1-L240) implement `IRequireFeature` (`DataTransfer.Access`, `DataTransfer.Import`, `DataTransfer.Export`, `DataTransfer.MultiSheetMigration`), whereas queries in [`DataTransferQueries.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Application/Queries/DataTransferQueries.cs#L1-L179) do not implement `IRequireFeature` (note: read authorization still enforces `[Authorize]` + `[PermissionRequired]` / module checks where implemented in controller/orchestrator, creating asymmetric pipeline vs. handler gating).
- **Toolbar Hiding Override in CRM:** [`AccountsView.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/accounts/src/presentation/views/AccountsView.tsx#L67-L70) and [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L79-L92) set both `entityTypeKey` (which enables `GenericCrudView` Data Exchange) and `dataExchange: { ..., hideToolbarActions: true }` + `hidePageHeader: true` so they can render custom header dropdowns.
- **Non-Unique Legacy Key Indexes:** [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs#L22-L23) defines non-unique composite indexes on `(TenantId, EntityKey, ExternalKey)` and `(TenantId, EntityKey, InternalEntityId)`.
- **Legacy Permission Alias Support:** [`useDataExchangeToolbarViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/viewmodels/useDataExchangeToolbarViewModel.ts#L51-L53) checks `datatransfer.migrations.execute || datatransfer.migration.execute`.

---

## 2. Complete As-Built Architecture

### Beginner Mental Model: The "Three-Layer Assembly Line"

Think of **SCRIPE Data Exchange Studio** not as a database table importer, but as a **bilingual schema broker and chunked ETL pipeline** sitting in front of independent bounded contexts:

1. **Layer 1 — Compiled Adapters (Static Catalog):** Each owning module (`CRM`, `PartyKernel`, `Identity`) compiles small adapter classes implementing `IEntityDataExchangeProvider` and registers them into ASP.NET Core DI. Data Exchange itself **knows zero SQL schemas of CRM, Identity, or PartyKernel** — it only talks to those 10 registered adapters.
2. **Layer 2 — Live Tenant Blueprint (Runtime Descriptor):** When a tenant opens Studio or uploads a file, the `DataTransfer` module asks the adapter for core columns, asks `CustomFields` (`ICustomFieldBatchDataExchangeBridge`) for that tenant's active custom fields and `OptionSet` dropdowns, strips restricted/denied columns (`DataExchangeSecurityPolicy` + `IRestrictedFieldsResolver`), and attaches live tenant quota limits. That merged JSON contract is the **Effective Descriptor**.
3. **Layer 3 — Execution & Recovery Engine (Operational Persistence):** `DataTransfer` owns only three database tables (`DataTransferJob`, `SavedMappingPreset`, `ExternalLegacyKeyMap`) plus 24-hour blob storage (`"data-transfer"` container). It streams uploads through OWASP security checks, normalizes values (Arabic numerals, dates, currencies, phones), runs Dry-Run checks against the adapter, and commits valid rows in **250-row chunks**, packaging invalid rows into a downloadable **Rejected Workbook (`.xlsx`)** with inline error columns for offline repair and re-upload.

---

### 2.A Entity Catalog & Provider Registration

#### Where the Catalog Comes From
The Entity Catalog is **NOT stored in the database** and **NOT populated by database seeding**. It is constructed in memory on each discovery call by `DataExchangeOrchestrator` from all `IEntityDataExchangeProvider` services registered in the DI container at application startup ([`DataExchangeOrchestrator.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.cs#L26,L63)).

- **Discovery Mechanism:** Explicit DI registration in each owning module's `DependencyInjection.cs` (`services.AddScoped<IEntityDataExchangeProvider, YourProvider>()`). **No reflection assembly scanning** or runtime plugin loading is used to discover providers; therefore, adding a new provider requires compiling the module and restarting/redeploying the API host.
- **Lookup Key:** `_providers` is a case-insensitive `IReadOnlyDictionary<string, IEntityDataExchangeProvider>` keyed by `EntityKey` (e.g., `"crm.lead"`).
- **Module Ownership & Gating:** Each descriptor declares `EntityKey`, `OwningModule`, `ParentEntityKeys`, permission strings, feature requirement strings (e.g., `CRM.Enabled` + `CRM.DataImport`), quota keys, `SupportsIdentityOnboardingModes`, and supported write modes (`Insert`, `Update`, `Upsert`). Note that `ListDataExchangeEntitiesQuery` filters providers against the current tenant's active entitlements/permissions before returning them to the UI.

#### Complete Production Provider Registry (All 10 Registered Providers)

| EntityKey | Owning Module | Provider Class | Parents (`ParentEntityKeys`) | Supported Modes | Match / Natural Key (As-Built) | Quota Config |
|---|---|---|---|---|---|---|
| `crm.account` | `CRM` | `CrmAccountDataExchangeProvider` | `[]` | Insert, Update, Upsert | `OrganizationNameEn` | None |
| `crm.contact` | `CRM` | `CrmContactDataExchangeProvider` | `["crm.account"]` | Insert, Update, Upsert | `Email` | None |
| `crm.lead` | `CRM` | `CrmLeadDataExchangeProvider` | `[]` | Insert, Update, Upsert | `Email` | `QuotaFeatureKey = "CRM.MaxLeads"` (`QuotaResourceType: null`) |
| `crm.opportunity` | `CRM` | `CrmOpportunityDataExchangeProvider` | `["crm.account", "crm.lead"]` | Insert, Update, Upsert | `Title` | `QuotaFeatureKey = "CRM.MaxOpportunities"` (`QuotaResourceType: null`) |
| `crm.activity` | `CRM` | `CrmActivityDataExchangeProvider` | `["crm.account", "crm.lead", "crm.opportunity"]` | Insert only | None (append-only activity log) | None |
| `party.person` | `PartyKernel` | `PartyPersonDataExchangeProvider` | `[]` | Insert, Update, Upsert | `FullName`, `Email` | `QuotaFeatureKey = "PartyKernel.Parties.MaxPerTenant"` (`QuotaResourceType: null`) |
| `party.organization` | `PartyKernel` | `PartyOrganizationDataExchangeProvider` | `[]` | Insert, Update, Upsert | `LegalName` | `QuotaFeatureKey = "PartyKernel.Parties.MaxPerTenant"` (`QuotaResourceType: null`) |
| `party.contact-point` | `PartyKernel` | `PartyContactPointDataExchangeProvider` | `["party.person", "party.organization"]` | Insert, Update, Upsert | `(PartyId, Type, NormalizedValue)` | None |
| `identity.admin` | `Identity` | `AdminDataExchangeProvider` | `[]` | Insert, Update, Upsert (+ OnboardingModes) | `Username`, `Email` | `QuotaResourceType = Admin`, `QuotaFeatureKey = "Identity.Admins.MaxPerTenant"` |
| `identity.user` | `Identity` | `UserDataExchangeProvider` | `[]` | Insert, Update, Upsert (+ OnboardingModes) | `Username`, `Email` | `QuotaFeatureKey = "Identity.Users.MaxPerTenant"` (`QuotaResourceType: null`) |

#### Status of `EfCoreEntityDataExchangeProviderBase`
Although [`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs#L1-L419) exists as an abstract EF Core helper class implementing `IEntityDataExchangeProvider`, **0 of the 10 production providers inherit from it** because:
1. Its `FindExistingEntityAsync` only matches `Guid Id`, making email/code natural-key `Upsert` and duplicate detection impossible during import.
2. It issues per-row N+1 lookup queries inside loops instead of batch-loading keys per 250-row chunk.
3. It calls `SaveChangesAsync()` per chunk without isolating individual DB constraint failures into per-row `DataExchangeRowOutcome` rejections.

All production providers instead implement `IEntityDataExchangeProvider` directly and use module-scoped batch helpers (`CrmDataExchangeHelpers`, `PartyDataExchangeHelpers`, `IdentityDataExchangeHelpers`).

---

### 2.B Dynamic Schema & Custom Fields

Data Exchange does **not** require backend code changes or restarts when tenants define custom fields through the Custom Fields UI.

1. **Persistence & Retrieval Bridge:**
   - Custom field definitions, validation rules, required flags, sensitivity levels (`FieldSensitivity`), and `OptionSet` values are persisted in the `CustomFields` module database schema.
   - `DataTransfer` communicates with `CustomFields` exclusively through [`ICustomFieldBatchDataExchangeBridge`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/ICustomFieldBatchDataExchangeBridge.cs#L1-L90), implemented in [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs#L1-L396) (with `NoOpCustomFieldBatchDataExchangeBridge` as fallback when the module is absent in isolated unit tests).
2. **Schema Merge (`BuildEffectiveDescriptorAsync`):**
   - `DataExchangeOrchestrator` retrieves the provider's static core columns and invokes `GetCustomFieldColumnsAsync(entityKey, tenantId, canViewSensitive, ...)` on the bridge.
   - Each active custom field becomes a dynamic `DataExchangeColumnDescriptor` keyed with the prefix `cf:{fieldKey}`. Core columns and `cf:*` columns are concatenated into the effective `Columns` list returned by `GET /api/v1/data-transfer/entities/{entityKey}/descriptor` and embedded into `.xlsx`/`.csv` Smart Templates.
3. **Field Types, OptionSets & Template Dropdowns:**
   - Field metadata carries `DataExchangeColumnType`, required flags, max length/validation metadata, and `AllowedValues` resolved from `OptionSet` options.
   - During template generation (`SpreadsheetStreamEngine.WriteMultiTabTemplateAsync`), any column with `AllowedValues` whose joined string length is `<= 240` characters gets a native Excel Data Validation dropdown applied from row `2` through row `5000`.
4. **Field-Level Security (FLS) & Confidential Custom Field Bug:**
   - When the current user lacks sensitive-view capability (`!canViewSensitive`):
     - `GetCustomFieldColumnsAsync` (`L70`) **excludes** `Confidential` custom fields from the effective schema altogether.
     - `GetExportValuesBatchAsync` (`L354-L364`) masks any read value to `"[REDACTED]"`.
   - **Verified Write Encryption vs. Export Decryption Defect:**
     - During import commit (`CustomFieldBatchDataExchangeBridge.cs:L304-L310`), values for custom fields with `Sensitivity >= FieldSensitivity.Confidential` are encrypted with `_fieldEncryption.Encrypt(...)` before writing to `ValueText` or `ValueLongText`.
     - During export (`L354-L364`), when `canViewSensitive == true`, the bridge projects `handler.Project(val.ToReader())` **without calling `_fieldEncryption.Decrypt(...)`**, causing authorized exports to emit encrypted ciphertext rather than plaintext.
5. **Schema Evolution, Presets & Caching:**
   - Because `SavedMappingPreset` stores JSON mappings (`sourceColumnHeader -> targetFieldKey`), adding a new custom field does not break existing presets; unmapped optional `cf:*` fields remain skipped unless made required in CustomFields, in which case Dry-Run rejects rows missing the newly required `cf:*` mapping. Deleting a custom field leaves a stale `targetFieldKey` in saved presets that fails mapping validation cleanly in the UI and server validator.
   - No bespoke long-lived descriptor cache invalidation engine was observed; descriptors are assembled dynamically per request so newly added tenant custom fields appear immediately in Catalog descriptors, Studio mapping dropdowns, and Smart Templates without restart.

#### Concrete Example: Adding Custom Dropdown `Sport Interest` (`cf:sport_interest`) to `crm.lead`
1. **Creation:** Tenant admin creates Custom Field key `sport_interest` on `entityTypeKey = "crm.lead"`, type `Dropdown` (`OptionSet` values: `"Football"`, `"Basketball"`, `"Swimming"`), marked optional or required. No API restart is needed.
2. **Schema Discovery:** Calling `GET /api/v1/data-transfer/entities/crm.lead/descriptor` triggers `BuildEffectiveDescriptorAsync` -> `GetCustomFieldColumnsAsync("crm.lead", tenantId, ...)` -> emits column `"cf:sport_interest"` with `AllowedValues = ["Football", "Basketball", "Swimming"]`.
3. **Template Generation:** `GET /api/v1/data-transfer/template?entityKey=crm.lead&format=xlsx` writes header `cf:sport_interest` (or localized alias) plus Excel Data Validation dropdown (`<= 240` chars) down to row `5000`.
4. **Import Commit:** In `StudioMappingStep`, column maps to `"cf:sport_interest"`. `DataExchangeOrchestrator` strips `cf:*` entries out of core entity mutation payload or passes them via `DataExchangeExecutionContext`/batch bridge after each 250-row chunk resolves internal `EntityId`s; values are validated against the `OptionSet` and saved cleanly (`_fieldEncryption.Encrypt` applied if sensitivity `>= Confidential`).
5. **Export:** `ExportRowsAsync` streams core `CrmLead` IDs, and `DataExchangeOrchestrator.ExportStreaming` calls `GetExportValuesBatchAsync` in batches to stitch `cf:sport_interest` onto each exported row (unless redacted by FLS; affected by ciphertext bug if marked `Confidential`).

---

### 2.C Frontend Integration

#### Auto-Wiring Contract in `GenericCrudView`
[`generic-crud-view.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx#L1323-L1325) enables Data Exchange automatically for any CRUD feature that sets either `entityTypeKey` or `dataExchange`:

```tsx
const effectiveDataExchange =
  config?.dataExchange ??
  (config?.entityTypeKey ? { entityKey: config.entityTypeKey } : undefined);
```

- When `effectiveDataExchange` is defined, `GenericCrudView` mounts Data Exchange state, connects `DataExchangeToolbarActions` (unless `hideToolbarActions: true`), renders `DataExchangeStudioOverlay`, `DataExchangeExportDialog`, and syncs active jobs with the global Zustand job store powering `DataExchangeFloatingDock`.
- **Important Repository Finding:** Grep verification across `SCRIPE-Frontend/src/modules` shows **35 CRUD views** declaring `entityTypeKey`, while only **10** have backend providers:
  - **10 Backed Views:** `crm.account`, `crm.contact`, `crm.lead`, `crm.opportunity`, `crm.activity`, `identity.admin`, `identity.user`, `party.person`, `party.organization`, `party.contact-point`.
  - **25 Unbacked Views (No Backend Provider Yet):** `communication.message-template`, `compliance.dsr`, `compliance.data-inventory`, `identity.user-group`, `integrations.api-key`, `integrations.webhook-subscription`, `entitlements.onboarding-question`, `entitlements.onboarding-rule`, `entitlements.tenant-feature-definition`, `entitlements.tenant-plan`, `entitlements.user-subscription`, `hrms.certification`, `hrms.employment-record`, `hrms.qualification`, `hrms.staff-assignment`, `hrms.staff-availability`, `hrms.staff-competency`, `hrms.staff-member`, `party.merge-candidate`, `party.party`, `party.relationship`, `party.role`, `facilityoperations.facility`, `facilityoperations.venue-profile`, `workmanagement.work-item`.
- **Custom Header Override in CRM:** All 5 CRM views (`AccountsView`, `ContactsView`, `LeadsView`, `OpportunitiesView`, `ActivitiesExecutionDeskView`) pass `hidePageHeader: true` and `dataExchange: { ..., hideToolbarActions: true }` to hide default `GenericCrudView` toolbar buttons and instead render a unified `Data Exchange` dropdown button directly inside their custom page header. In addition, [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L80-L91) sets `enableMultiSheetMigration: true` and explicitly lists `multiSheetEntityKeys: ["crm.account", "crm.contact", "crm.lead", "crm.opportunity", "crm.activity"]`.

#### Component & ViewModel Architecture (`SCRIPE-Frontend/src/core/data-exchange/`)
- **Service & Repository:** `DataExchangeService.ts` + `data-exchange.endpoints.ts` handle HTTP calls with multipart upload (`inspect`), JSON payloads (`dry-run`, `import`, `export/jobs`, `presets`), and blob downloads (`template`, `export`, `download/{artifactKind}`).
- **Toolbar & Permissions (`useDataExchangeToolbarViewModel`):** Fetches entity descriptor/catalog, checks `datatransfer.*` permissions (`hasPermission("datatransfer.migrations.execute") || hasPermission("datatransfer.migration.execute")`), and reveals the Multi-Sheet Migration option when `relatedMultiSheetEntityKeys.length > 1` (or `multiSheetEntityKeys` override).
- **Isolated 4-Step Studio Portal (`DataExchangeStudioOverlay`, `z-[900]`):** Full-viewport overlay matching Pipeline Studio isolation, decomposed into `StudioUploadStep`, `StudioMappingStep` (using `StudioMappingControlsBar` + `StudioMappingRow` + `sheet-compatibility.ts` header/type mismatch detection + `ColumnNormalizationPopover` at `z-[950]` inside tooltip/select layer at `z-[960]`), `StudioDryRunStep`, `StudioResultsStep`, `StudioFooter`, and `StudioConfirmExitDialog` to prevent accidental cancellation after progress begins.
- **Background Monitoring (`DataExchangeFloatingDock` & Toast Morphing):** Global Zustand store (`useDataExchangeJobsStore`) polls running/queued job IDs, drives the bottom dock UI, and morphs `sileo-toast` notifications keyed by `dx-job-{id}` as background imports/exports complete.
- **Admin Data Exchange Workspace (`SCRIPE-Frontend/src/modules/admin/data-transfer/`):**
  - `/admin/data-exchange` (`EntitiesCatalogView`): Read-only live Entity Catalog + quotas + launch Import Studio / Download Template / Export actions per entity. Renders `DataExchangeTenantRequiredCard` when a platform Super Admin visits without selecting a tenant context (API returns `422 DataTransfer.TenantRequired`).
  - `/admin/data-transfer/jobs` (`JobsExecutionView`): Tenant job history, progress telemetry, cancel running jobs, and artifact download (`rejected`, `export`).
  - `/admin/data-transfer/presets` (`PresetsView`): Saved mapping presets management (launch in Studio, set default, delete).

---

### 2.D Complete 19-Stage Import Pipeline

```text
[1 Upload] ─> [2 OWASP Check] ─> [3 Inspect] ─> [4 Auto-Match] ─> [5 UI Map] ─> [6 Normalize] ─> [7 Presets]
                                                                                                       │
[12 Import] <─ [11 Quota] <─ [10 Dup/NK] <─ [9 Domain Valid] <─ [8 Dry-Run] <─────────────────────────┘
     │
     ├─ (<= 250 rows & <= 100 OTPs) ──> [13 Sync Chunks (250/tx)] ──> [16-19 Partial Fail / Rejected.xlsx / Audit]
     └─ (> 250 rows or > 100 OTPs)  ──> [14 Queued Job + ImmediateWorker / 1m Sweep] ──> [15 Progress + Sileo]
```

| Stage | Component / Symbol | Exact Behavior & Verified Constraints |
|---|---|---|
| **1. File Upload** | `POST /api/v1/data-transfer/inspect` (`DataTransferController.cs`) | Enforces `[RequestSizeLimit(26_214_400)]`, `[RequestFormLimits(MultipartBodyLengthLimit = 26_214_400)]`, `datatransfer.jobs.manage`, and `per-user` rate limiting. |
| **2. Security Validation** | `OwaspSpreadsheetSecurityValidator` (`Core.Infrastructure`) | Checks `MaxUploadBytes = 25 MB`, magic bytes against declared extension (rejects binary disguised as `.csv`), ZIP bomb bounds (`MaxUncompressedBytes = 100 MB`, `MaxZipEntries = 1_000`, `MaxCompressionRatio = 100.0`), blocks VBA/macros, prohibits DTD/XXE (`DtdProcessing.Prohibit`, `XmlResolver = null`, `MaxCharactersInDocument = 50_000_000`), and strips script/HTML tags + bidi controls (`HtmlSanitizer` + `CsvFormulaGuard.StripBidiControls`). |
| **3. Inspection & Headers** | `InspectDataExchangeUploadCommand` / `SpreadsheetStreamEngine` | Persists validated upload blob in `"data-transfer"` blob container (`uploadId` GUID). Streams headers + counts up to `MaxSupportedDataRows = 50_000`, collects `SamplePreviewRows = 5`, skips `_scripe_*` metadata tabs and `"Field Guide"` tab, trims diagnostic columns (`IsDiagnosticHeader`). |
| **4. Metadata & Alias Match** | `DataExchangeMappingHelper` / `StudioMappingStep` | Matches uploaded column headers against core + `cf:*` field keys, bilingual EN/AR display names, and known aliases. Unmapped required fields or type mismatches against sample values flag row warnings (`StudioMappingRow.tsx:L135-186` renders destructive border + diagnostic `Tooltip`). |
| **5. Column Mapping** | `DataExchangeColumnMapping[]` | Binds each `SourceColumnHeader` to `TargetFieldKey` (or leaves unmapped / diagnostic ignored) alongside a 17-field `DataExchangeTransformRule`. Note: hard-denied security names (`DataExchangeSecurityPolicy` — `35` hard-denied, `5` import-denied, `12` substrings) cannot be mapped. |
| **6. Transformation & Normalization** | `SpreadsheetValueNormalizer.cs` | Runs deterministic normalization: `NormalizeDigits` (Arabic-Indic `\u0660-\u0669`, Extended Arabic-Indic `\u06F0-\u06F9`, decimal `\u066B`, thousands `\u066C`), `IsNullPlaceholder`, `NormalizeArabicText` (alef/ta marbuta/alef maksura), `NormalizePhoneNumber` (plus optional dial code prefixing), `NormalizeEmailAddress`, `SplitAndDeduplicateMultiValues`, `NormalizeTokenKey`, scientific-notation guard, strict `Int64`/`Decimal` parsing (US `1,250.50`, EU `1.250,50`, validated space grouping, `16` currency tokens), strict `Boolean`, and `DateTime` UTC conversion (`10` offset formats + `52` wall-clock formats + Excel `OADate` `1..2958465` + `TimeZoneInfo` IANA/Windows zone). |
| **7. Presets Load & Save** | `SaveDataExchangePresetCommand` / `ListDataExchangePresetsQuery` / `SavedMappingPreset` | Serializes `ImportMode` and `DataExchangeColumnMapping[]` JSON per `(TenantId, EntityKey)`, supporting one `IsDefault` preset per entity. |
| **8. Dry-Run** | `POST /api/v1/data-transfer/dry-run` (`DryRunDataExchangeQuery`) | Re-reads upload from blob storage (never trusts UI sample rows), normalizes every row, executes validation & duplicate/quota projections without mutating target domain tables, returns valid/invalid row counts, diagnostic preview, and `EffectiveQuotaSnapshot`. |
| **9. Domain Validation** | `IEntityDataExchangeProvider.ValidateRowAsync` | Validates row-level domain invariants (required fields, enums via `TryResolveEnum`, phone/email regex/length, lookup targets, cross-field constraints), emitting structured `DataExchangeRowValidationError` codes (`INVALID_ENUM`, `INVALID_PHONE`, `REQUIRED_FIELD`, etc.). |
| **10. Natural Key & Dupes** | Provider `ExecuteChunkAsync` (`Insert` / `Update` / `Upsert`) | Resolves batch natural keys in SQL (`Email`, `Username`, `OrganizationNameEn`, `Title`, `LegalName`, `(PartyId, Type, NormalizedValue)`). In `Insert`, existing match rejects with `DUPLICATE_NATURAL_KEY`; in `Update`, missing match rejects with `RECORD_NOT_FOUND`; in `Upsert`, creates or updates cleanly. |
| **11. Quota Check & Lease** | `TryReserveSlotsAsync` vs `GetEffectiveQuotaSnapshotAsync` | For **`identity.admin`** (`QuotaResourceType != null`), acquires an atomic **2-hour lease** for projected new inserts before chunk execution. For **9 other providers** (`QuotaResourceType == null`), relies on DryRun/pre-check count via `provider.GetCurrentUsageCountAsync(tenantId)` against `QuotaFeatureKey` (subject to concurrent TOCTOU race). |
| **12. Import Execution** | `POST /api/v1/data-transfer/import` (`ExecuteDataExchangeImportCommand`) | Protected by `IIdempotentCommand` and `IRequireFeature`. Branches on `SyncRowThreshold = 250` and `OneTimePasswordSyncLimit = 100`: small non-OTP imports run synchronously in the request; larger or multi-sheet/high-OTP imports create a `Queued` `DataTransferJob`, trigger `DataTransferImmediateWorker`, and return immediately with job metadata. |
| **13. DB Transactions** | Chunked `250`-row commits (`ChunkSize = 250`) | **Not a single all-or-nothing file transaction.** `DataExchangeOrchestrator` processes rows in slices of `250`, calling provider `ExecuteChunkAsync` (which calls `db.SaveChangesAsync()` per chunk) followed by batch `CustomFields` persistence (`L304-310`). One failing chunk or rejected row does **not** roll back previously committed chunks. |
| **14. Background Processing** | `DataTransferImmediateWorker` + `DataTransferJobProcessorJob` | `DataTransferImmediateWorker` executes queued jobs asynchronously outside HTTP timeout without `HttpContext` (using stored `DataExchangeAmbientContext` / `DataTransferActorSnapshot`). `DataTransferJobProcessorJob` runs on a 1-minute sweep for any unpicked `Queued` jobs. |
| **15. Progress Reporting** | `DataTransferJob` + `GET jobs/{jobId}` + Dock + `sileo-toast` | Orchestrator periodically persists `ProcessedRows`, `CreatedCount`/`UpdatedCount`, `RejectedCount`, and status (`Queued` -> `Running` -> `Completed` / `CompletedWithErrors` / `Failed` / `Cancelled`). Frontend polls `jobs/{jobId}` into `useDataExchangeJobsStore`. |
| **16. Partial Failures** | `DataExchangeRowOutcome` aggregation | Rejected rows are recorded with `RowNumber`, `ErrorCode`, `ErrorColumn`, `ErrorMessage`, and `CascadeParentRef` (in multi-sheet imports) while valid rows continue committing. Job finishes as `CompletedWithErrors`. |
| **17. Rejected Workbook** | `SpreadsheetStreamEngine.WriteRejectedWorkbookAsync` | Generates a downloadable `.xlsx` blob preserving the original uploaded data columns plus `5` leading diagnostic columns: `_RowNumber`, `_ErrorCode`, `_ErrorColumn`, `_ErrorMessage`, `_CascadeParentRef`. |
| **18. Retry & Recovery** | Offline corrective re-upload (`download/{artifactKind}` -> upload) | **No API `/retry` endpoint exists.** Users download the Rejected `.xlsx` (`ExpiresAtUtc` = `24` hours before `DataTransferArtifactCleanupJob` deletes blobs), fix flagged cells, and re-upload — Inspection automatically ignores `_RowNumber`/`_Error*` diagnostic headers via `IsDiagnosticHeader`. |
| **19. Audit & Completion** | `BulkAuditScope`, `DataTransferJob` events, `[AstraSensitive]` | `BulkAuditScope` suppresses noisy per-row audit floods under a consolidated bulk context; `AdminDataExchangeProvider` & `UserDataExchangeProvider` mask generated secrets (`OneTimePasswordSyncLimit = 100`, `[AstraSensitive]`, `IContainsSecretsInResponse`); completion triggers notifications/UI dock updates. |

---

### 2.E Export Pipeline

Data Exchange exports support both immediate binary download (`POST /api/v1/data-transfer/export`) and background async execution (`POST /api/v1/data-transfer/export/jobs`, returning `202 Accepted` with a queued `DataTransferJob`), both decorated with `[EnableRateLimiting("export-heavy")]` and setting `HttpContext.Items[FieldLevelSecurityKeys.SelfEnforced] = true` plus `X-Content-Type-Options: nosniff` in [`DataTransferController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/DataTransfer/DataTransferController.cs#L150-L296).

1. **Field Resolution & FLS Filtering:**
   - The frontend export dialog (`DataExchangeExportDialog`) queries the effective descriptor and filters out `ImportOnly` columns and FLS-restricted columns before column selection.
   - Server-side `DataExchangeOrchestrator` (`ExportStreaming`) enforces authoritative exclusion using `DataExchangeSecurityPolicy` (`HardDeniedNames` [35], `HardDeniedSubstrings` [12]), `IRestrictedFieldsResolver`, and `ICustomFieldBatchDataExchangeBridge.GetCustomFieldColumnsAsync` (`Confidential` custom fields omitted when `!canViewSensitive`). Because `DataTransferController` sets `FieldLevelSecurityKeys.SelfEnforced = true`, the global HTTP JSON FLS filter skips trying to inspect the binary file stream.
2. **Owning Module Query & Custom Fields Hydration:**
   - The provider's `ExportRowsAsync(DataExchangeExportQuery, CancellationToken)` streams `IAsyncEnumerable<IReadOnlyDictionary<string, string?>>` using `AsNoTracking()` queries clamped to `MaxRows` `[1, 50_000]` (for example, [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L311-L347)).
   - Core columns filter through `TryAddColumn` respecting `query.SelectedColumns` and `query.RestrictedFields`, converting timestamps cleanly to ISO UTC strings (`FormatUtcTimestamp`).
   - `DataExchangeOrchestrator` batches exported record IDs through `ICustomFieldBatchDataExchangeBridge.GetExportValuesBatchAsync` to append `cf:*` column values. **Active Caveat:** Confidential custom field values are currently encrypted on write (`L304-L310`) but projected without calling `_fieldEncryption.Decrypt(...)` on authorized read (`L354-L364`), causing ciphertext output when `canViewSensitive == true`.
3. **Spreadsheet Generation & Formula Injection Defense:**
   - **CSV / TSV:** Every exported cell runs through [`CsvFormulaGuard.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/CsvFormulaGuard.cs#L1-L64) (`Neutralize` and `StripBidiControls`), neutralizing cells beginning with `FormulaTriggerChars` (`=`, `+`, `-`, `@`, tab, CR) and stripping Unicode bidirectional override/isolate runes to prevent formula/CSV injection when opened in Excel or LibreOffice.
   - **XLSX (`.xlsx`):** [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L1-L826) writes large exports via OpenXML SAX `OpenXmlWriter` (avoiding DOM memory spikes up to `50,000` rows) and applies cell style `NumberFormatId = 49` (`@` Text format with `ApplyNumberFormat = true`) so leading zeros (e.g., phone numbers, zip codes) and long identifiers do not get coerced into scientific notation by Excel.
4. **Async Export Blob Storage & Cleanup:**
   - Async jobs (`POST export/jobs`) save the generated `.xlsx`/`.csv`/`.tsv` stream to the `"data-transfer"` blob container with a **24-hour** `ExpiresAtUtc`. Users poll `GET jobs/{jobId}` (or watch the Floating Dock / `sileo-toast`) and download via `GET jobs/{jobId}/download/{artifactKind}`. `DataTransferArtifactCleanupJob` purges expired blobs every cycle.

---

### 2.F Multi-Sheet Migration

Multi-sheet migration imports multiple parent and child entity sheets from a single `.xlsx` workbook in dependency order while translating external legacy keys (e.g., `"OLD-ACC-001"`) into internal SCRIPE `Guid`s.

#### 1. Cluster Discovery (`ParentEntityKeys` & `sameModule` Bug)
Each provider declares `ParentEntityKeys` (e.g., `crm.contact -> ["crm.account"]`; `crm.opportunity -> ["crm.account", "crm.lead"]`; `crm.activity -> ["crm.account", "crm.lead", "crm.opportunity"]`; `party.contact-point -> ["party.person", "party.organization"]`).
- When building `RelatedMultiSheetEntityKeys` in [`DataExchangeOrchestrator.CatalogDiscovery.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L99-L103), the clustering condition checks:
  ```csharp
  if (sameModule || isChildOfCluster || isParentOfCluster)
  ```
- **Confirmed Bug:** Including `sameModule` causes **unrelated entities inside the same module** to merge into the same multi-sheet migration cluster:
  - `identity.admin` and `identity.user` (both `ParentEntityKeys = []`) appear together as related multi-sheet entities simply because both belong to `Identity`.
  - Launching multi-sheet migration on `crm.lead` drags in `crm.account`, `crm.contact`, `crm.opportunity`, and `crm.activity` (and [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L82-L89) also hardcodes all 5 CRM entity keys).

#### 2. Topological Ordering (`Topology.cs`)
[`DataExchangeOrchestrator.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Topology.cs#L51-L55) executes Kahn's topological sort over `ParentEntityKeys` so parent sheets (`crm.account`, `crm.lead`) execute before dependent child sheets (`crm.contact`, `crm.opportunity`, `crm.activity`) regardless of Excel tab order.
- **Silent Cycle Fallback:** If a dependency cycle occurs (`!progressed`), the method calls `ordered.AddRange(remaining); break;` rather than failing with a validation error, meaning cyclic sheets execute in arbitrary remaining order.

#### 3. Multi-Tab Template Generation & Client Inspection
- [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L536-L548) generates `.xlsx` multi-tab workbooks via ClosedXML (`WriteMultiTabTemplateAsync`), adding one worksheet per entity, a `"Field Guide"` documentation sheet, Excel dropdown Data Validation up to row `5000` (when `AllowedValues` joined length `<= 240`), and a `XLWorksheetVisibility.VeryHidden` sheet named `"_scripe_meta"` with columns `SheetName`, `EntityKey`, `SchemaVersion = "1.0"` (**no SHA-256 hash**).
- On upload, `SpreadsheetStreamEngine` skips `"Field Guide"` and `_scripe_*` sheets and returns per-sheet metadata; frontend [`sheet-compatibility.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/domain/validation/sheet-compatibility.ts#L1-L100) checks tab count, headers, and entity match before Step 3 Dry-Run.

#### 4. External Legacy Keys, Parent-Child Resolution & Follow-Up Imports
1. **In-Workbook ExternalKey Tracking (`_ExternalId` / `ExternalKey`):** Parent rows can supply a legacy source system ID (`ExternalKey`). Child sheets reference parents using lookup columns (e.g., `AccountRef`, `PartyRef`) containing either an existing SCRIPE `Guid`, the parent's `ExternalKey`, or natural identifiers (name/email).
2. **Deterministic GUID Mapping & Lookup Resolution:** [`DeterministicGuid.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DeterministicGuid.cs#L1-L44) provides RFC 4122 Section 4.3 UUIDv5 (SHA-1) deterministic ID generation (`DataExchangeNamespace = 7d59c9c8-4f6a-4c3e-9a4e-1b2c3d4e5f6a`). During multi-sheet execution (`ExecutionSheet` / `Execution`), committed parent rows record `ExternalKey -> InternalEntityId` in memory for subsequent sheets AND persist rows into `ExternalLegacyKeyMap` via `PersistExternalLegacyKeyMapsAsync` in [`DataExchangeOrchestrator.Execution.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Execution.cs#L131-L134).
3. **Database Fallback Across Follow-Up Jobs:** When a child row arrives in a separate later import job, the orchestrator checks `ExternalLegacyKeyMap` to populate `row.ResolvedLookups`, and providers ALSO run SQL secondary lookups by display/legal name (verified in [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L113-L195): resolves `ResolvedLookups["PartyRef"]` against `PartyPeople`, `PartyOrganizations`, `Parties`, and falls back to unresolved string match on `Parties.DisplayName` / `PartyOrganizations.LegalName`).
4. **Partial Commits, Failed-Parent Cascading & Late Persistence Risk:**
   - If a parent row fails validation or DB commit, any child row referencing that failed parent `ExternalKey` is automatically cascaded-rejected with `_CascadeParentRef` in the Rejected `.xlsx` (`WriteRejectedWorkbookAsync`), while valid parent/child branches continue committing in 250-row chunks.
   - **Verified Operational Gaps:**
     1. `PersistExternalLegacyKeyMapsAsync` (`Execution.cs:L131-L134`) runs **once after all sheets finish**, NOT inside each chunk transaction — if a later chunk or process fails unexpectedly, earlier committed records lose their persistent `ExternalLegacyKeyMap` entries for future imports.
     2. Self-referencing entity relationships (entity key listing itself in `ParentEntityKeys`) have no recursive intra-sheet level-by-level topological sort — cycles fall through `Topology.cs:L51-L55`.

---

### 2.G Database & Persistence

`DataTransfer` maintains strict schema isolation (`DataTransferDbContext`) and owns **zero business domain tables**.

| Store / Entity | Owner | Purpose & Schema Details | Persisted vs. Runtime |
|---|---|---|---|
| **`DataTransferJob`** (`DataTransfer`) | `DataTransfer` | Tracks job lifecycle (`Queued`, `Running`, `Completed`, `CompletedWithErrors`, `Failed`, `Cancelled`), `EntityKey`, `Mode`, `IsMultiSheet`, row counters, `TenantId`, actor snapshot metadata, blob references, `ExpiresAtUtc` (24h). | **Persisted in DB** |
| **`SavedMappingPreset`** (`DataTransfer`) | `DataTransfer` | Per-tenant, per-entity reusable column mapping profiles (`Name`, `EntityKey`, `ImportMode`, serialized `Mappings` JSON, `IsDefault`). | **Persisted in DB** |
| **`ExternalLegacyKeyMap`** (`DataTransfer`) | `DataTransfer` | Maps `(TenantId, EntityKey, ExternalKey) <-> InternalEntityId` across imports. **Note:** [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs#L22-L23) configures **non-unique** indexes on `(TenantId, EntityKey, ExternalKey)` and `(TenantId, EntityKey, InternalEntityId)`. | **Persisted in DB** |
| **Outbox / Inbox** (`DataTransfer`) | `DataTransfer` | Module-owned transactional outbox/inbox tables for domain events and cleanup/job completion messaging. | **Persisted in DB** |
| **Blob Container `"data-transfer"`** | `DataTransfer` / Core Storage | Stores sanitized temporary upload files (`uploadId`), async export files, and rejected error workbooks (`_RowNumber`, `_Error*`). Auto-purged after **24 hours** by `DataTransferArtifactCleanupJob`. | **Persisted in Blob Storage (24h TTL)** |
| **Entity Catalog & Descriptors** | `CRM`, `PartyKernel`, `Identity` + `CustomFields` | Provider metadata (`EntityKey`, `OwningModule`, columns, permissions, quotas) compiled in providers + merged dynamically with `CustomFields` DB definitions. | **Compiled in DI + Runtime Merged** |
| **Domain Records & Custom Field Values** | Owning Modules (`CRM`, `PartyKernel`, `Identity`, `CustomFields`) | Actual Leads, Accounts, Contacts, Opportunities, Activities, Parties, ContactPoints, Admins, Users, and Custom Field EAV values. | **Persisted in Owning Module Schemas** |

- **Tenant Isolation:** Every `DataTransferJob`, `SavedMappingPreset`, and `ExternalLegacyKeyMap` is scoped by `TenantId` via EF Core query filters and explicit `context.TenantId` filtering inside background workers and providers (since background jobs run without `HttpContext`).
- **Soft-Delete Housekeeping:** `DataTransferSoftDeleteCleanupJob` periodically purges expired soft-deleted `DataTransfer` operational rows alongside the 24-hour artifact cleanup job (`DataTransferArtifactCleanupJob`).

---

### 2.H Security, Entitlements & Quotas

#### End-to-End Enforcement Sequence
1. **Authentication (`Layer 1/2`):** Every endpoint on [`DataTransferController`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/DataTransfer/DataTransferController.cs#L22-L24) requires `[Authorize]` Bearer JWT authentication and applies `per-user` rate limiting (`export-heavy` additionally wraps `template`, `export`, `export/jobs`, `download/{artifactKind}`).
2. **Tenant Context Guard:** Operations require an active resolved tenant. Platform Super Admins browsing `/admin/data-exchange*` without a selected tenant receive HTTP `422` (`DataTransfer.TenantRequired`), triggering [`DataExchangeTenantRequiredCard.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/components/DataExchangeTenantRequiredCard.tsx#L1-L78) in the UI.
3. **Feature Flags & Edition Entitlements:**
   - **DataTransfer Commands** implement `IRequireFeature` (`DataTransfer.Access`, `DataTransfer.Import`, `DataTransfer.Export`, `DataTransfer.MultiSheetMigration`), enforced automatically in the AstraFlow mediator pipeline. **DataTransfer Queries** in `DataTransferQueries.cs` do **not** implement `IRequireFeature` (creating pipeline asymmetry between Commands and Queries, even though `GetEffectiveDescriptor` checks module feature flags per entity).
   - **Entity Providers** declare owning-module Edition features (e.g., `CRM.Enabled` + `CRM.DataImport`, `PartyKernel.Enabled` + `PartyKernel.DataImport`, `Identity.*.Enabled` + `Identity.BulkProvisioning`). Entities whose features are disabled on the tenant's plan are excluded from the Catalog and rejected on direct invocation.
4. **RBAC / PBAC Permissions:**
   - Endpoints enforce DataTransfer permissions via `DataTransferPermissionProvider`: `datatransfer.jobs.view` (`entities`, `descriptor`, `template`, `jobs`, `download`), `datatransfer.jobs.manage` (`inspect`, `dry-run`, `import`, `export`, `export/jobs`, `cancel`), `datatransfer.presets.view`, `datatransfer.presets.manage`, and `datatransfer.migrations.execute` (frontend toolbar also recognizes legacy alias `datatransfer.migration.execute`).
   - Orchestrator additionally validates each target entity's module read/create/update permissions on import/export execution.
5. **Quotas & Concurrency Leases:**
   - Only **`identity.admin`** (`QuotaResourceType = Admin`) invokes atomic 2-hour slot reservation (`TryReserveSlotsAsync`) prior to chunk execution.
   - `crm.lead` (`CRM.MaxLeads`), `crm.opportunity` (`CRM.MaxOpportunities`), `party.person` / `party.organization` (`PartyKernel.Parties.MaxPerTenant`), and `identity.user` (`Identity.Users.MaxPerTenant`) set `QuotaFeatureKey` with `QuotaResourceType = null`; they evaluate capacity via snapshot count (`provider.GetCurrentUsageCountAsync(tenantId)`), which protects single uploads but leaves concurrent simultaneous uploads open to TOCTOU races.
6. **Field-Level Security (FLS) & Sensitive Data:**
   - `DataExchangeSecurityPolicy` blocks `35` `HardDeniedNames`, `5` `ImportDeniedNames`, and `12` `HardDeniedSubstrings`.
   - `IRestrictedFieldsResolver` removes/redacts user-restricted fields per entity (`RestrictedFields`), and `CustomFieldBatchDataExchangeBridge` omits `Confidential` custom fields from metadata when `!canViewSensitive`.
   - Generated admin/user credentials use `[AstraSensitive]` on `EphemeralCredentials`, `IContainsSecretsInResponse`, and `OneTimePasswordSyncLimit = 100`.
7. **Upload Hardening & Cancellation Safety:**
   - `OwaspSpreadsheetSecurityValidator` enforces magic-byte, zip-ratio, macro, and XXE blocks on `POST inspect` (`26,214,400` byte cap).
   - Cancelling jobs (`POST jobs/{jobId}/cancel`) handles `DbUpdateConcurrencyException` safely when background workers concurrently update job progress (`DataExchangeNormalizationAndWorkerTests` verified).

#### UI-Only vs. Server-Enforced Boundary Matrix

| Control / Safeguard | UI Enforcement | Server Enforcement | Verdict |
|---|---|---|---|
| **Tenant Selection Guard** | Displays `DataExchangeTenantRequiredCard` when API returns `DataTransfer.TenantRequired` | Rejects tenantless requests with HTTP `422 DataTransfer.TenantRequired` | **Server-Enforced** |
| **RBAC & Entity Permissions** | Hides toolbar buttons (`useDataExchangeToolbarViewModel`) | Controller `[Authorize]` + handler/orchestrator permission checks | **Server-Enforced** |
| **Feature Flags (`DataTransfer.*` / Module)** | Filters Catalog entities & disables Multi-Sheet toggle | Enforced via `IRequireFeature` on **Commands** and descriptor checks; Queries omit `IRequireFeature` | **Partially Asymmetric (strong on Commands)** |
| **Upload Size, Macro, Zip-Bomb, XXE** | Client `.xlsx/.csv/.tsv` file picker accept filter | `RequestSizeLimit(26_214_400)` + `OwaspSpreadsheetSecurityValidator` | **Server-Enforced** |
| **Column Header Compatibility Checks** | `sheet-compatibility.ts` & `StudioMappingStep` warnings/tooltips | Orchestrator re-validates full workbook from blob on `dry-run` & `import` | **Server-Enforced (UI is UX assist)** |
| **FLS & Hard-Denied Fields** | `ImportOnly` & restricted columns hidden in Export/Mapping UI | `DataExchangeSecurityPolicy` + `IRestrictedFieldsResolver` + `GetCustomFieldColumnsAsync` (`Confidential` decrypt bug on authorized export) | **Server-Enforced (has Confidential decrypt defect)** |
| **Confirm Cancel Studio Dialog** | `StudioConfirmExitDialog` prevents accidental modal close | Not applicable (local draft state until `POST import`) | **UI-Only (Intentional UX)** |
| **Multi-Sheet Cluster List in CRM Leads** | `useLeadsCrudConfig.tsx` hardcodes `multiSheetEntityKeys` | Server resolves provider DAG via `Topology` (subject to `sameModule` over-grouping) | **Divergent (Hardcoded UI + Permissive Server)** |

---

## 3. Practical Developer Walkthroughs

### Scenario 1: Add Data Exchange Support for an Existing Entity

Suppose your module (`YourModule`) already has a persisted EF Core entity (for example, `TrainingSession` with `entityTypeKey = "academy.training-session"`), and a Frontend `GenericCrudView` already exists (or needs wiring). **Do NOT inherit from `EfCoreEntityDataExchangeProviderBase`**; follow the production direct-provider pattern used by `CRM`, `PartyKernel`, and `Identity`.

1. **Files to Inspect First:**
   - Reference contract: [`DataExchangeContracts.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DataExchangeContracts.cs) (`IEntityDataExchangeProvider`, `DataExchangeEntityDescriptor`, `DataExchangeColumnDescriptor`).
   - Reference multi-lookup + upsert + export implementation: [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L104-L347).
   - Shared helper examples: [`CrmDataExchangeHelpers.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmDataExchangeHelpers.cs#L102-L200) and [`PartyDataExchangeHelpers.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyDataExchangeHelpers.cs#L102-L200).
2. **Backend Implementation (`{Module}.Infrastructure/DataExchange/{Entity}DataExchangeProvider.cs`):**
   - Implement `IEntityDataExchangeProvider` with a primary constructor injecting `{Module}DbContext` (and any module read service if cross-module lookups are needed).
   - Define the entity descriptor (`EntityKey`, `OwningModule`, `ParentEntityKeys`, supported `DataExchangeImportMode` values, required permission keys, required feature flags, optional `QuotaFeatureKey`, and core `DataExchangeColumnDescriptor` definitions with EN/AR display names and aliases).
   - Implement `ValidateRowAsync` for row-level domain checks (enums via `TryResolveEnum`, phone/email checks, required fields).
   - Implement `ExecuteChunkAsync` using **batch queries** (`AsNoTracking` + `.Contains(...)` on chunk natural keys) rather than per-row SQL calls, returning `DataExchangeChunkResult(outcomes, createdCount)`. Follow this exact production pattern from [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L239-L308):
     ```csharp
     if (context.Mode == DataExchangeImportMode.Insert && existing is not null)
     {
         outcomes.Add(new DataExchangeRowOutcome(row.RowNumber, false, null, false, row.ExternalKey,
             "DUPLICATE_NATURAL_KEY", "Value", "This contact point already exists on the target party."));
         continue;
     }

     if (context.Mode == DataExchangeImportMode.Update && existing is null)
     {
         outcomes.Add(new DataExchangeRowOutcome(row.RowNumber, false, null, false, row.ExternalKey,
             "RECORD_NOT_FOUND", "Value", "Matching contact point not found for Update mode."));
         continue;
     }
     // ... mutate tracked entity / AddAsync ...
     await db.SaveChangesAsync(context.CancellationToken);
     return new DataExchangeChunkResult(outcomes, createdCount);
     ```
   - Implement `ExportRowsAsync` (`IAsyncEnumerable<IReadOnlyDictionary<string, string?>>`) clamping `Math.Clamp(query.MaxRows, 1, 50_000)`, applying `query.SelectedColumns`, `query.RestrictedFields`, and UTC timestamp formatting.
   - Implement `GetCurrentUsageCountAsync(Guid tenantId, CancellationToken ct)` if the entity defines a quota limit.
3. **DI Registration (`{Module}.Infrastructure/DependencyInjection.cs`):**
   ```csharp
   services.AddScoped<IEntityDataExchangeProvider, TrainingSessionDataExchangeProvider>();
   ```
   > **Deploy Requirement:** Restart/redeploy the API host so `DataExchangeOrchestrator` receives the new provider in `IEnumerable<IEntityDataExchangeProvider>`.
4. **Permissions & Features:**
   - Ensure owning module permission provider & feature provider define the referenced permission/feature keys and seed them for test roles/editions.
   - Users executing Data Exchange must also hold `datatransfer.jobs.view`, `datatransfer.jobs.manage`, and (for presets/multi-sheet) `datatransfer.presets.*` / `datatransfer.migrations.execute`.
5. **Frontend Wiring (`GenericCrudView`):**
   - Because `GenericCrudView` auto-derives `effectiveDataExchange = config?.dataExchange ?? (config?.entityTypeKey ? { entityKey: config.entityTypeKey } : undefined)`, simply ensure your view's `CrudConfig` defines `entityTypeKey`:
     ```tsx
     const crudConfig: CrudConfig<TrainingSession> = {
       resource: "academy.training-sessions",
       entityTypeKey: "academy.training-session",
       // Optional override only if hiding default toolbar or enabling multi-sheet explicitly:
       // dataExchange: { entityKey: "academy.training-session", hideToolbarActions: false },
     };
     ```
   - Note: [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts) provides a fallback lookup map (`KNOWN_ENTITY_NAMES_EN/AR`) used by Admin Jobs/Presets tables when descriptors aren't passed; rely on catalog descriptors or update display name mappings cleanly if Admin Jobs/Presets tables show raw keys.
6. **Tests Required:**
   - Backend (`DataTransfer.Application.Tests` or `{Module}.Application.Tests`): Validate Insert/Update/Upsert natural keys, duplicate rejection (`DUPLICATE_NATURAL_KEY`), missing-update rejection (`RECORD_NOT_FOUND`), FLS restricted field exclusion on export, CustomFields round-trip, and quota enforcement.
   - Run: `dotnet test SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj`
7. **Expected Runtime Behavior:** The new `entityKey` immediately appears in `GET /api/v1/data-transfer/entities`, `/admin/data-exchange`, and the CRUD page's Data Exchange toolbar/studio with Smart Templates, Dry-Run, Import, Export, and CustomFields support.

---

### Scenario 2: Add a New Core Field

Suppose you add a persisted property `FederationLicenseCode` (max length `64`, optional, exportable & importable) to `CrmLead`.

1. **Files to Modify:**
   - Owning entity + EF configuration/migration (domain column first).
   - [`CrmLeadDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmLeadDataExchangeProvider.cs):
     1. Add `DataExchangeColumnDescriptor` entry (`key: "FederationLicenseCode"`, type, required flag, maxLength, EN/AR labels, aliases).
     2. Add validation rules inside `ValidateRowAsync` (e.g., max length / format validation).
     3. Map incoming `row.Values["FederationLicenseCode"]` inside `ExecuteChunkAsync` for Insert and Update paths (respecting optional clears/null placeholders).
     4. Emit `"FederationLicenseCode"` via `TryAddColumn(...)` inside `ExportRowsAsync`.
   - Security audit: Verify the field name does not collide with `DataExchangeSecurityPolicy` denied names and register it under FLS if sensitive.
2. **Impact on Existing Templates, Presets & Re-Uploads:**
   - **Smart Templates:** Newly generated `.xlsx`/`.csv` templates automatically include the new column.
   - **Saved Presets:** Existing `SavedMappingPreset` JSON records continue working; old presets simply omit the new optional column until users update/re-save them.
   - **Pre-downloaded Workbooks:** Older `.xlsx` files lacking the new header succeed if the new core field is optional; if added as required, Dry-Run rejects rows until a value/default mapping is supplied (remember `_scripe_meta` stores `"1.0"`, not a hash, so upload inspection won't fail with a stale-version error).
3. **Tests Required:** Update/add row normalization, Create/Update persistence, and Export round-trip assertions in `CrossModuleProviderNormalizationTests` / `DataExchangeOrchestratorExecutionTests`.

---

### Scenario 3: Add a Custom Field Through the UI

Suppose a tenant administrator opens the Custom Fields management screen and adds a field `preferred_club_size` (`Dropdown` backed by an `OptionSet`: `"Small"`, `"Medium"`, `"Large"`) targeting `entityTypeKey = "crm.lead"`.

1. **Files Involved (Zero Code Changes or Restarts Needed):**
   - None for feature enablement — driven completely by [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs) and `DataExchangeOrchestrator`.
2. **Runtime Execution Flow:**
   1. Custom Field definition + `OptionSet` items save into `CustomFields` module DB for the active `TenantId`.
   2. Next call to `GET /api/v1/data-transfer/entities/crm.lead/descriptor` triggers `BuildEffectiveDescriptorAsync` -> `GetCustomFieldColumnsAsync` -> appends column `"cf:preferred_club_size"` with `AllowedValues = ["Small", "Medium", "Large"]`.
   3. Downloading an `.xlsx` template writes column `"cf:preferred_club_size"` and adds an Excel validation dropdown from row `2` to `5000` (provided joined values `<= 240` chars).
   4. Importing an `.xlsx` routes `"cf:preferred_club_size"` through CustomFields batch validation & persistence after core `CrmLead` rows commit their `Guid` IDs in each `250`-row chunk.
   5. Exporting `crm.lead` hydrates `"cf:preferred_club_size"` via `GetExportValuesBatchAsync`.
3. **Important Operational Warnings:**
   - **Confidential Sensitivity Caveat:** Do **not** rely on Data Exchange export for fields marked `FieldSensitivity.Confidential` until the missing `_fieldEncryption.Decrypt` fix is shipped (`CustomFieldBatchDataExchangeBridge.cs:L354-L364`).
   - **Target Entity Alignment:** Only the `10` entities backed by `IEntityDataExchangeProvider` expose custom fields in Data Exchange Studio (adding a custom field to one of the `25` Frontend-only `entityTypeKey` entities has no backend Data Exchange provider yet).

---

### Scenario 4: Add a New Module with Three Related Entities Supporting Multi-Sheet Migration

Suppose you build a new `Academy` module with `academy.program` (Root) -> `academy.cohort` (Parent: `academy.program`) -> `academy.enrollment` (Parent: `academy.cohort`).

1. **Module Boundaries (Follow Clean Architecture 3-Project Rule):**
   - `Scripe.Module.Academy.Domain`: Pure entities inheriting `AuditableEntity`; zero EF/DataTransfer dependencies.
   - `Scripe.Module.Academy.Application`: Standard CQRS handlers/validators/mappings; no DataTransfer bloat required unless adding module-level DTOs.
   - `Scripe.Module.Academy.Infrastructure`: Place all three providers in `DataExchange/`:
     - `ProgramDataExchangeProvider` (`ParentEntityKeys = []`)
     - `CohortDataExchangeProvider` (`ParentEntityKeys = ["academy.program"]`)
     - `EnrollmentDataExchangeProvider` (`ParentEntityKeys = ["academy.cohort"]`)
2. **Parent-Child Lookup Design Inside Child Providers (`ExecuteChunkAsync`):**
   - Accept parent reference columns (e.g., `ProgramRef`, `CohortRef`) supporting GUIDs, `_ExternalId` / `ExternalKey` values auto-resolved into `row.ResolvedLookups`, AND human natural keys (e.g., `ProgramCode`) just like [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L113-L195).
   - Emit `"LOOKUP_NOT_FOUND"` in `DataExchangeRowOutcome` if parent resolution fails so orchestrator cascades cleanly and populates `_CascadeParentRef` in Rejected `.xlsx`.
3. **DI & Security Registration:**
   - Register all three providers in `Academy.Infrastructure/DependencyInjection.cs` with `services.AddScoped<IEntityDataExchangeProvider, ...>()`.
   - Define `Academy.Enabled` / `Academy.DataImport` features in `IModuleFeatureProvider`, `Academy` permissions in `IModulePermissionProvider`, and wire edition seeding.
4. **`sameModule` Clustering Gotcha:**
   - Because `CatalogDiscovery.cs:L99-L103` uses `if (sameModule || isChildOfCluster || isParentOfCluster)`, **any fourth standalone entity** added to `Academy` (e.g., `academy.equipment` with `ParentEntityKeys = []`) will automatically be swept into the `Academy` multi-sheet cluster alongside `program`/`cohort`/`enrollment` until `sameModule` is removed from cluster discovery.
5. **Frontend Wiring:**
   - Set `entityTypeKey` on each CRUD view (`ProgramListView`, `CohortListView`, `EnrollmentListView`). `DataExchangeToolbarActions` automatically enables **Multi-Sheet Migration** whenever `relatedMultiSheetEntityKeys.length > 1` AND the user has `datatransfer.migrations.execute` (no hardcoded array needed if relying on catalog discovery).
6. **Required Tests:**
   - Multi-sheet out-of-order workbook test (tabs placed `Enrollment` -> `Cohort` -> `Program` proving `Topology` executes `Program` -> `Cohort` -> `Enrollment`).
   - Failed-parent cascade test (invalid `Program` row cascades rejection with `_CascadeParentRef` to child `Cohort`/`Enrollment` rows without aborting valid branches).
   - Follow-up single-sheet child import resolving previously committed `ExternalLegacyKeyMap` entries.

---

## 4. Architecture Diagrams

### Diagram 1: Overall Component Architecture

```mermaid
flowchart LR
    UI["SCRIPE-Frontend (GenericCrudView + Studio Overlay + Admin Views)"] -->|HTTPS REST / Multipart / Blob| Ctrl["DataTransferController (/api/v1/data-transfer)"]
    Ctrl -->|AstraFlow Commands & Queries| Orch["DataExchangeOrchestrator (Partial Classes)"]
    Orch -->|Validate & Stream| Sec["OwaspSpreadsheetSecurityValidator + SpreadsheetStreamEngine"]
    Orch -->|Normalize & Guard| Norm["SpreadsheetValueNormalizer + CsvFormulaGuard"]
    Orch -->|Merge cf:* Schema & Batch R/W| CF["ICustomFieldBatchDataExchangeBridge (CustomFields Module)"]
    Orch -->|Resolve Providers by EntityKey| Prov["10 Registered IEntityDataExchangeProvider Adapters"]
    Prov -->|Persist Domain Rows| ModDB[("CRM / PartyKernel / Identity Schemas")]
    Orch -->|Track Jobs, Presets, LegacyKeys| DTDB[("DataTransfer Schema + Blob Container 'data-transfer'")]
    BG["DataTransferImmediateWorker & DataTransferJobProcessorJob"] -->|Headless Execution| Orch
```

### Diagram 2: Entity Provider Registration & Catalog Discovery

```mermaid
flowchart TD
    Startup["ASP.NET Core Host Startup"] --> DI1["CRM.Infrastructure DI (5 Providers)"]
    Startup --> DI2["PartyKernel.Infrastructure DI (3 Providers)"]
    Startup --> DI3["Identity.Infrastructure DI (2 Providers)"]
    DI1 --> Enum["IEnumerable<IEntityDataExchangeProvider>"]
    DI2 --> Enum
    DI3 --> Enum
    Enum --> OrchCtor["DataExchangeOrchestrator (_providers Case-Insensitive Dictionary)"]
    Req["GET /api/v1/data-transfer/entities"] --> OrchCtor
    OrchCtor --> Gate{"Tenant Features + User Permissions Active?"}
    Gate -->|No| Skip["Exclude Entity from Tenant Catalog"]
    Gate -->|Yes| Cluster["ComputeRelatedMultiSheetEntityKeys (Bug: includes sameModule)"]
    Cluster --> Resp["Return Dynamic Catalog Summary (Permissions, Modes, Parents, Quota)"]
```

### Diagram 3: Dynamic Custom Fields Integration

```mermaid
sequenceDiagram
    participant Admin as Tenant Admin UI
    participant CFMod as CustomFields Module & DB
    participant Orch as DataExchangeOrchestrator
    participant Bridge as CustomFieldBatchDataExchangeBridge
    participant Prov as Domain Provider (e.g. CrmLead)

    Admin->>CFMod: Create Dropdown 'cf:sport_interest' + OptionSet
    CFMod-->>CFMod: Persist Definition & Options (No API Restart)
    Admin->>Orch: GET /entities/crm.lead/descriptor
    Orch->>Prov: Read Static Core Columns
    Orch->>Bridge: GetCustomFieldColumnsAsync(tenantId, canViewSensitive)
    Bridge-->>Orch: Emit 'cf:sport_interest' (Confidential omitted if !canViewSensitive)
    Orch-->>Admin: Merged Effective Descriptor (Core + cf:*)
    Admin->>Orch: POST /import (Mapped Rows)
    Orch->>Prov: ExecuteChunkAsync(250 rows) -> Commits & Returns EntityIds
    Orch->>Bridge: Batch Persist Custom Field Values (Encrypts >= Confidential)
    Admin->>Orch: POST /export
    Orch->>Prov: ExportRowsAsync (Core Rows)
    Orch->>Bridge: GetExportValuesBatchAsync (Bug: Misses Decrypt if Confidential)
    Bridge-->>Orch: Append cf:* Strings (Redacted if !canViewSensitive)
```

### Diagram 4: Single-Sheet Import Sequence

```mermaid
sequenceDiagram
    actor User
    participant Studio as DataExchangeStudioOverlay
    participant API as DataTransferController
    participant Sec as OwaspValidator & StreamEngine
    participant Orch as DataExchangeOrchestrator
    participant Prov as Entity Provider & DB

    User->>Studio: Upload .xlsx/.csv (<= 25 MB)
    Studio->>API: POST /inspect (Multipart)
    API->>Sec: Magic Bytes, Zip-Bomb, Macro, XXE, Bidi Checks
    Sec-->>API: Save Blob ('data-transfer') + Return Headers & 5 Sample Rows
    Studio->>User: Map Columns + Configure 17-Rule Normalizations / Presets
    Studio->>API: POST /dry-run (uploadId + Mappings)
    API->>Orch: Stream Full File from Blob -> Normalize -> ValidateRowAsync -> Quota Count
    Orch-->>Studio: DryRun Summary + Quota Snapshot + Row Rejections
    User->>Studio: Click Confirm Import
    Studio->>API: POST /import (Idempotent Key)
    alt Rows <= 250 and OTP <= 100 (Sync Path)
        API->>Orch: ExecuteChunkAsync (SaveChanges per 250-row Chunk)
        Orch-->>Studio: Immediate Completed / CompletedWithErrors + Rejected Artifact ID
    else Rows > 250 or OTP > 100 (Async Path)
        API->>Orch: Persist Queued DataTransferJob + Enqueue ImmediateWorker
        API-->>Studio: Return Queued Job (HTTP Accepted/OK + JobId)
        loop Floating Dock & sileo-toast Polling
            Studio->>API: GET /jobs/{jobId}
            BG["Background Worker"]->>Prov: Commit 250-Row Chunks + Update Job Progress
        end
    end
```

### Diagram 5: Multi-Sheet Migration Sequence

```mermaid
sequenceDiagram
    participant User
    participant API as DataTransferController
    participant Top as Topology Sorter (Kahn's Algorithm)
    participant Orch as DataExchangeOrchestrator
    participant Map as ExternalLegacyKeyMap Table
    participant Prov as Parent & Child Providers

    User->>API: GET /template?entityKey=crm.lead&multiSheet=true
    API-->>User: Multi-Tab .xlsx + 'Field Guide' + Hidden '_scripe_meta' ('1.0')
    User->>API: POST /inspect & /import (isMultiSheet=true)
    API->>Top: Topological Sort over ParentEntityKeys (Cycles append remaining silently)
    Top-->>Orch: Ordered Sheets (e.g. Account -> Contact -> Opportunity)
    loop For Each Sheet in Topological Order
        Orch->>Prov: ExecuteChunkAsync (Chunks of 250 Rows)
        Prov-->>Orch: Outcomes (Created InternalEntityId OR Failed Parent ExternalKey)
        Note over Orch: Valid Parent ExternalKey -> InternalId Cached in Memory
        Note over Orch: Failed Parent ExternalKey -> Child Rows Cascade-Rejected (_CascadeParentRef)
    end
    Orch->>Map: PersistExternalLegacyKeyMapsAsync (Once After ALL Sheets Complete)
    Orch-->>User: Complete Job + Multi-Tab Rejected .xlsx Artifact
```

### Diagram 6: Export Sequence

```mermaid
sequenceDiagram
    actor User
    participant Dialog as DataExchangeExportDialog
    participant Ctrl as DataTransferController (SelfEnforced FLS)
    participant Orch as DataExchangeOrchestrator
    participant Prov as Entity Provider
    participant Bridge as CustomFieldBridge
    participant Out as OpenXML / CsvFormulaGuard

    User->>Dialog: Pick Format (XLSX/CSV/TSV) & Exportable Columns
    Dialog->>Ctrl: POST /export (or POST /export/jobs -> HTTP 202)
    Note over Ctrl: Enforces 'export-heavy' Rate Limit & X-Content-Type-Options: nosniff
    Ctrl->>Orch: Resolve Descriptor + Strip HardDenied & FLS Restricted Fields
    Orch->>Prov: ExportRowsAsync (AsNoTracking, Clamped <= 50,000 rows)
    Orch->>Bridge: GetExportValuesBatchAsync (Confidential Masked if Unauthorized)
    Orch->>Out: Format Cells ('@' NumberFormatId 49 for XLSX / Neutralize + Bidi Strip for CSV)
    Out-->>User: Binary Download Stream or 24h Blob URL (/jobs/{id}/download/export)
```

### Diagram 7: Database Ownership & Persistence

```mermaid
flowchart LR
    subgraph DT["DataTransfer Schema (Isolated Module Ownership)"]
        Jobs["DataTransferJob (Status, Counters, ActorSnapshot, 24h ExpiresAtUtc)"]
        Presets["SavedMappingPreset (TenantId, EntityKey, JSON Mappings, IsDefault)"]
        Legacy["ExternalLegacyKeyMap (Non-Unique Indexes: TenantId + EntityKey + Ext/Int Id)"]
        Outbox["DataTransfer Outbox & Inbox Tables"]
    end

    subgraph Blob["Blob Container 'data-transfer' (24h TTL)"]
        Uploads["Sanitized Upload Streams"]
        Exports["Async Export Files"]
        Rejected["Rejected Workbooks (.xlsx + 5 _Error Columns)"]
    end

    subgraph Owned["Owning Module Schemas (No Cross-Module SQL FKs)"]
        CRM[("CRM Schema (Account, Contact, Lead, Opportunity, Activity)")]
        Party[("PartyKernel Schema (Party, Person, Organization, ContactPoint)")]
        Ident[("Identity Schema (Admins, Users, Roles)")]
        CFDB[("CustomFields Schema (Definitions, OptionSets, Encrypted Values)")]
    end

    DT -.->|"Logical Guid References (No Physical EF FK)"| Owned
    Jobs -->|"References Blob Keys"| Blob
```

### Diagram 8: Background Job Execution, Cancellation & Recovery

```mermaid
stateDiagram-v2
    [*] --> Queued: "POST /import (>250 rows or >100 OTPs) or POST /export/jobs"
    Queued --> Running: "DataTransferImmediateWorker or 1m DataTransferJobProcessorJob"
    Running --> Completed: "All Chunks Committed & Zero Rejections"
    Running --> CompletedWithErrors: "Valid Chunks Committed + Rejected.xlsx Written (24h TTL)"
    Running --> Failed: "Unhandled Chunk/IO Exception or Validation Block"
    Queued --> Cancelled: "POST /jobs/{id}/cancel"
    Running --> Cancelled: "POST /jobs/{id}/cancel (Concurrency-Safe DbUpdateConcurrencyException Handling)"
    Running --> OrphanedStuck: "API Host Crash / Restart (Gap: No Automatic Reaper Reset)"
    CompletedWithErrors --> [*]: "User Downloads Rejected.xlsx -> Fixes Offline -> Re-Uploads (No /retry API)"
```

---

## 5. Dynamic vs. Hardcoded Audit

The table below separates what genuinely adapts dynamically at runtime from what requires C# compilation or manual TypeScript updates.

| Dimension | Mechanism Used | Classification | Evidence / Exact Behavior |
|---|---|---|---|
| **Core Entity Catalog** | `IEnumerable<IEntityDataExchangeProvider>` in ASP.NET DI | **Compiled / DI-Registered** | Adding a provider requires C# implementation + `AddScoped` + API restart; no DB entity catalog table exists. |
| **Core Columns & Natural Keys** | Hardcoded inside each provider's descriptor & `ExecuteChunkAsync` | **Compiled / Hardcoded per Provider** | All `10` providers define static core columns and custom SQL batch lookup logic (`EfCoreEntityDataExchangeProviderBase` is unused). |
| **Tenant Custom Fields (`cf:*`) & Dropdowns** | `CustomFields` DB + `ICustomFieldBatchDataExchangeBridge` | **Truly Dynamic (Runtime DB / Per-Tenant)** | Newly created Custom Fields and `OptionSet` dropdowns appear automatically on next descriptor/template/export without code changes or restart. |
| **Entitlements & Permissions Filtering** | Tenant Edition features & user RBAC/PBAC evaluated per request | **Truly Dynamic (Runtime Tenant Scope)** | Disabled modules or missing permissions hide catalog entities dynamically per tenant/user. |
| **Mapping Presets & Defaults** | `SavedMappingPreset` table (`TenantId`, `EntityKey`, `Mappings` JSON) | **Truly Dynamic (User/Tenant Persisted)** | Tenants create, rename, set default, and apply saved mapping profiles via UI/API. |
| **Normalization & Transform Rules** | `SpreadsheetValueNormalizer` (`10` offset / `52` wall-clock date formats, `16` currency tokens, `17` transform switches) | **Compiled Engine + Per-Column Runtime Config** | Engine rules are compiled in `Core.Application`; users dynamically toggle switches (`DataExchangeTransformRule`) per mapped column. |
| **Multi-Sheet Cluster Grouping** | `CatalogDiscovery.ComputeRelatedMultiSheetEntityKeys` + `useLeadsCrudConfig.tsx` | **Buggy Heuristic + Frontend Override** | Server groups by `sameModule || isChildOfCluster || isParentOfCluster`; CRM Leads also hardcodes all 5 `multiSheetEntityKeys` in TS (`useLeadsCrudConfig.tsx:L83-89`). |
| **Entity Display Names (Admin Jobs/Presets)** | `entity-display-names.ts` `KNOWN_ENTITY_NAMES_EN/AR` | **Semi-Hardcoded Frontend Fallback** | `JobsExecutionView.tsx:L61` and `PresetsView.tsx:L50` omit descriptor objects and fall back to a static dictionary (which still contains unimplemented `"party.relationship"`). |
| **Quotas & Slot Reservation** | `QuotaFeatureKey` + `QuotaResourceType` (`Admin` only) | **Mixed (Tenant Quota Values Dynamic; Reservation Flag Hardcoded)** | Numeric quota limits vary per tenant Edition dynamically, but atomic 2h lease reservation only fires for `identity.admin`; 9 other providers leave `QuotaResourceType = null`. |
| **Frontend View Auto-Discovery** | `GenericCrudView` `entityTypeKey` prop (`35` views) | **Semi-Dynamic (Frontend Convention)** | Setting `entityTypeKey` auto-wires Studio UI, though `25` of `35` frontend-wired entities currently have no backend provider. |
| **Security Policies (`HardDenied` Lists)** | `DataExchangeSecurityPolicy` + `IRestrictedFieldsResolver` | **Mixed (Hardcoded Guard + Dynamic FLS)** | `35` hard-denied, `5` import-denied, and `12` substring blocks are compile-time constants; FLS role restrictions resolve dynamically per user. |

---

## 6. Enterprise Architecture Assessment, Failure Scenarios & Test Coverage Gaps

### Overall Enterprise Architecture Assessment

- **Architectural Strengths:**
  - Clean modular isolation: `DataTransfer` never takes direct EF Core dependencies on owning module tables, communicating cleanly through `IEntityDataExchangeProvider` and `ICustomFieldBatchDataExchangeBridge`.
  - Strong defense-in-depth on file I/O: OWASP magic bytes, ZIP-bomb caps, macro rejection, XML DTD prohibition, bidi stripping, CSV formula neutralization, and OpenXML `@` Text formatting cover real enterprise attack vectors.
  - Thoughtful DX/UX ergonomics: 17-flag non-destructive normalizer (`Arabic-Indic` digits, EU/US separators, multi-locale dates, scientific-notation guards), 250-row chunked commits, offline Rejected `.xlsx` round-trip (`IsDiagnosticHeader`), `BulkAuditScope`, and full-screen isolated React Studio with exit confirmation and toast morphing.
- **Architectural Weaknesses:**
  - Broken DRY intent (`EfCoreEntityDataExchangeProviderBase` is completely bypassed by 100% of production providers).
  - Non-transactional `ExternalLegacyKeyMap` timing + non-unique indexes create drift risks on partial/interrupted multi-sheet runs.
  - Asymmetric feature/security behavior across Commands vs. Queries and single-entity atomic quota reservation (`identity.admin` only).
  - Confidential CustomField encryption without matching export decryption.

### Concrete Failure Scenarios

1. **Authorized Export Leaks Encrypted Ciphertext Instead of Plaintext (Security / Functional Bug):**
   - *Scenario:* Tenant admin creates a `FieldSensitivity.Confidential` custom field on `crm.lead`, imports values (encrypted on write via `_fieldEncryption.Encrypt` in `CustomFieldBatchDataExchangeBridge.cs:L304-L310`), and later runs an export as a privileged user (`canViewSensitive == true`).
   - *Result:* Export emits raw encrypted Base64/ciphertext strings because `GetExportValuesBatchAsync` (`L354-L364`) omits `_fieldEncryption.Decrypt(...)`.
2. **Concurrent Imports Exceed Tenant Quota Limits (TOCTOU Race Condition):**
   - *Scenario:* Tenant is on a plan capped at `100` CRM Leads (`CRM.MaxLeads = 100`) with `90` existing leads. Two managers upload 10-row spreadsheets simultaneously.
   - *Result:* Because `CrmLeadDataExchangeProvider` sets `QuotaResourceType = null`, neither request acquires an atomic `_quotaCounter.TryReserveSlotsAsync` lease. Both pass Dry-Run (`90 + 10 <= 100`) and commit `110` total leads.
3. **Host Restart Orphans Background Imports in `Running` State Forever:**
   - *Scenario:* A 20,000-row async import is halfway through `Running` chunks when the API pod restarts for deployment or OOM.
   - *Result:* `DataTransferJobProcessorJob` only queries `Queued` jobs; interrupted `Running` jobs remain permanently stuck in `Running` (UI dock spins until manually cancelled, and any `identity.admin` 2h quota lease waits for expiry).
4. **Unrelated Same-Module Entities Dragged Into Multi-Sheet Migration (`sameModule` Over-Grouping):**
   - *Scenario:* An administrator clicks **Multi-Sheet Migration** from Users or CRM Leads.
   - *Result:* `CatalogDiscovery.cs:L99-L103` groups unrelated `identity.admin` + `identity.user` together, and `crm.lead` drags in `crm.account`, `crm.contact`, `crm.opportunity`, and `crm.activity` even though `crm.lead` has `ParentEntityKeys = []`.
5. **Partial Multi-Sheet Crash Loses Future Legacy Key Lookups (`PersistExternalLegacyKeyMapsAsync` Timing):**
   - *Scenario:* A 5-sheet CRM migration commits 2,000 `crm.account` rows in Chunks 1–8 and then fails or is cancelled mid-way through `crm.opportunity`.
   - *Result:* Because `PersistExternalLegacyKeyMapsAsync` (`Execution.cs:L131-L134`) runs once after all sheets finish, the committed accounts never get `ExternalLegacyKeyMap` entries, breaking follow-up child imports that reference those accounts by `ExternalKey`. Meanwhile, non-unique indexes on `ExternalLegacyKeyMapConfiguration.cs:L22-L23` permit duplicate mappings on retries.
6. **Cyclic Provider Dependencies Execute Child Before Parent Silently:**
   - *Scenario:* A developer mistakenly declares `A -> B` and `B -> A` in `ParentEntityKeys`.
   - *Result:* `Topology.cs:L51-L55` breaks out of Kahn's loop and appends `remaining` silently instead of failing fast, importing children before parents without diagnostic error.

### Verified Test Coverage & Remaining Gaps

#### Executed & Observed Passing Suites (Zero Failures)
- **Backend [`DataTransfer.Application.Tests`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj):** **`155` passed / `155` total** (`70` `[Fact]`/`[Theory]` methods across `10` classes, `7.48s`):
  - `CrmMultiSheetEndToEndTests` (`4`), `CrossModuleProviderNormalizationTests` (`6`), `DataExchangeNormalizationAndWorkerTests` (`9`), `DataExchangeOrchestratorExecutionTests` (`4`), `DataExchangeSecurityPolicyAndScopeTests` (`7`), `DataTransferCqrsAndReviewRegressionTests` (`8`), `MultiSheetDagAndPresetTests` (`4`), `OwaspSpreadsheetAndFormulaGuardTests` (`12`), `Phase2DataExchangeFeatureTests` (`7`), `SpreadsheetValueNormalizerTests` (`9`).
- **Frontend Vitest (`src/core/data-exchange` + `src/modules/admin/data-transfer`):** **`72` passed / `72` total** across `15` test files (`21.97s`):
  - Core Data Exchange (`9` files, `51` tests) + Admin Data Transfer Entities/Jobs/Presets (`6` files, `21` tests).

#### Concrete Test Coverage Gaps
- **EF Core InMemory Only in `DataTransfer.Application.Tests`:** The test `.csproj` uses `Microsoft.EntityFrameworkCore.InMemory` (`L20`), leaving real SQL constraint violations, cross-schema SQL Server/Oracle/PostgreSQL behaviors, and row-version concurrency untested in `DataTransfer.Application.Tests`.
- **Missing Confidential CustomField Authorized Export Round-Trip Test:** Current round-trip tests do not assert plaintext decryption of `FieldSensitivity.Confidential` values when `canViewSensitive == true`.
- **Missing Multi-Sheet Cycle Rejection Test & Crash-Recovery Test:** No test exercises cyclic `ParentEntityKeys` failure or stale `Running` job recovery after worker crash.
- **No Dedicated Query `IRequireFeature` Enforcement Tests:** Queries in `DataTransferQueries.cs` lack `IRequireFeature` pipeline enforcement tests.
- **UI Studio Step Integration Tests Under-Represented:** Unit tests cover toolbar, export/dock, exit confirm dialog, normalization sections, mappers/repos, and validators, whereas full multi-step `DataExchangeStudioOverlay` state transitions rely on manual/Playwright UAT rather than headless Vitest suites in `src/core/data-exchange`.

---

## 7. Prioritized Improvement Roadmap

### `P0` — Correctness, Security & Data Integrity

1. **Decrypt `Confidential` Custom Fields on Authorized Export**
   - **Problem:** Authorized users (`canViewSensitive == true`) receive encrypted ciphertext when exporting Confidential custom fields.
   - **Evidence:** [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs#L304-L310,L354-L364).
   - **Proposed Solution:** Pass `IFieldEncryptionService` into export projection path when `canViewSensitive == true` and decrypt `ValueText`/`ValueLongText` for `Sensitivity >= FieldSensitivity.Confidential` before returning row dictionary values.
   - **Simpler Alternative:** Exclude all `Confidential` custom fields from export unconditionally (`[REDACTED_EXPORT]`) if bulk export of encrypted custom fields violates security posture.
   - **Trade-offs:** Decrypting in batches preserves round-trip parity; full exclusion avoids high-volume plaintext spreadsheet leakage.
   - **Expected Value:** Eliminates silent data corruption on sensitive exports.
   - **Required Tests:** Round-trip test creating a `FieldSensitivity.Confidential` field, importing a secret, exporting as unauthorized (`[REDACTED]` / omitted) AND authorized (exact plaintext restored).
   - **Acceptance Criteria:** Authorized export returns exact original value; unauthorized export omits/redacts column.

2. **Fix `sameModule` Over-Grouping & Fail Fast on Topological Cycles**
   - **Problem:** Multi-sheet clustering groups unrelated entities sharing `OwningModule`, and cycles append silently in arbitrary order.
   - **Evidence:** [`DataExchangeOrchestrator.CatalogDiscovery.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L99-L103) (`if (sameModule || isChildOfCluster || isParentOfCluster)`), [`DataExchangeOrchestrator.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Topology.cs#L51-L55), and [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L80-L91).
   - **Proposed Solution:** Compute connected components strictly over `ParentEntityKeys` graph edges (excluding `sameModule`), throw/return validation failure on topological cycles (`!progressed`), and remove the hardcoded `multiSheetEntityKeys` override from `useLeadsCrudConfig.tsx`.
   - **Simpler Alternative:** Keep an opt-in `MigrationClusterKey` property on providers that want explicit multi-entity grouping beyond strict DAG edges (e.g., CRM 5-entity bundle) while removing unconditional `sameModule`.
   - **Trade-offs:** Pure DAG stops `crm.lead` from dragging `crm.account`/`crm.contact` unless `MigrationClusterKey` is explicitly set; opt-in cluster key preserves CRM bundle UX without corrupting `Identity`.
   - **Expected Value:** Prevents users from importing unrelated entities together (`identity.admin` + `identity.user`) and surfaces invalid DAG configurations immediately.
   - **Required Tests:** Unit tests verifying `identity.admin` & `identity.user` stay isolated (`relatedMultiSheetEntityKeys.Count <= 1`), CRM hierarchy ordering holds, and cyclic descriptors fail cleanly.
   - **Acceptance Criteria:** Multi-sheet toggle only appears on genuine multi-entity graphs; cycle returns failure `Result`.

3. **Persist `ExternalLegacyKeyMap` Per Chunk & Enforce Uniqueness**
   - **Problem:** Legacy keys only save after all sheets complete, and DB indexes are non-unique.
   - **Evidence:** [`DataExchangeOrchestrator.Execution.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Execution.cs#L131-L134) and [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs#L22-L23).
   - **Proposed Solution:** Upsert `ExternalLegacyKeyMap` immediately after each committed 250-row chunk, add unique filtered index on `(TenantId, EntityKey, ExternalKey) WHERE IsDeleted = 0`, and handle upsert collisions cleanly.
   - **Simpler Alternative:** Flush `PersistExternalLegacyKeyMapsAsync` at the end of each sheet (instead of end of job) with in-memory deduplication.
   - **Trade-offs:** Per-chunk persistence adds small DB round-trips inside `DataTransferDbContext` per chunk; end-of-sheet still risks losing keys if a large 10,000-row sheet cancels mid-way.
   - **Expected Value:** Guarantees committed rows remain resolvable across follow-up jobs even after partial failures or cancellations.
   - **Required Tests:** Simulated partial/cancelled multi-sheet test followed by child import verifying parent `ExternalKey` lookup succeeds; duplicate `ExternalKey` upsert test.
   - **Acceptance Criteria:** Cancelled/partially failed runs retain legacy key maps for every committed row; zero duplicate `(TenantId, EntityKey, ExternalKey)` rows possible.

4. **Enforce Atomic Quota Reservation Across All Quota-Bound Providers & Add `IRequireFeature` on Queries**
   - **Problem:** `9` of `10` providers skip `TryReserveSlotsAsync`, and `DataTransferQueries.cs` queries omit `IRequireFeature`.
   - **Evidence:** `QuotaResourceType: null` on CRM/Party/User providers + [`DataTransferQueries.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Application/Queries/DataTransferQueries.cs#L1-L179).
   - **Proposed Solution:** Extend atomic quota resource reservation to `crm.lead`, `crm.opportunity`, `party.person`/`party.organization`, and `identity.user`; add `IRequireFeature(DataTransferFeatures.Access)` to read queries in `DataTransferQueries.cs`.
   - **Simpler Alternative:** Serialize per-tenant imports for the same `QuotaFeatureKey` via a short distributed/DB tenant import lock instead of full quota-lease plumbing.
   - **Trade-offs:** Distributed/lease reservation scales cleanly under concurrent uploads; lock serializes legitimate non-conflicting batches.
   - **Expected Value:** Eliminates concurrent quota bypasses and closes Command/Query feature-gate asymmetry.
   - **Required Tests:** Concurrent 2-task import test at quota ceiling verifying strict cap enforcement; disabled-feature query rejection tests.
   - **Acceptance Criteria:** Concurrent uploads never breach edition quotas; disabled tenants receive forbidden/feature errors on all endpoints.

### `P1` — Reliability & Operational Resilience

1. **Stale `Running` Job Heartbeat & Crash Recovery Reaper**
   - **Problem:** API restarts orphan active `Running` jobs permanently.
   - **Evidence:** [`DataTransferJobProcessorJob.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/DataTransferJobProcessorJob.cs#L1-L38).
   - **Proposed Solution:** Update a `LastHeartbeatAtUtc` column per chunk and run a startup/periodic reaper transitioning stale `Running` jobs (`> 5 min` without heartbeat) to `Failed` (releasing quota leases and attaching partial counts / rejected artifact).
   - **Simpler Alternative:** Mark any `Running` jobs matching the previous host instance or older than `30 minutes` as `Failed` with an actionable error message on startup.
   - **Trade-offs:** Heartbeat enables future chunk-resume; simple timeout transition is 30 lines and eliminates zombie UI spinners immediately.
   - **Required Tests:** Worker test seeding an aged `Running` job and asserting reaper recovery + lease release.
   - **Acceptance Criteria:** Zero jobs remain stuck in `Running` indefinitely after host restart.

2. **Enforce Schema Fingerprinting in `_scripe_meta` & Align Frontend `entityTypeKey` Backlog**
   - **Problem:** `_scripe_meta` stores `"1.0"` with no hash check; `25` frontend CRUD pages declare `entityTypeKey` with no backend provider.
   - **Evidence:** [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L536-L548) and Section 2.C grep audit (`35` frontend configs vs `10` providers).
   - **Proposed Solution:** Compute SHA-256 over core + `cf:*` descriptor keys into `_scripe_meta` to warn on schema drift (without blocking legitimate custom uploads), AND gate frontend `GenericCrudView` Data Exchange mounting on catalog availability rather than showing broken triggers on the `25` unbacked entities.
   - **Simpler Alternative:** Remove/hide unused `entityTypeKey` Data Exchange triggers on modules lacking backend providers via `hideToolbarActions: true` until providers are built.
   - **Acceptance Criteria:** Studio never exposes dead Import/Export buttons on entities without a backend `IEntityDataExchangeProvider`.

### `P2` — Maintainability & Developer Ergonomics

1. **Redesign or Retire `EfCoreEntityDataExchangeProviderBase`**
   - **Problem:** Currently dead code (`0/10` providers use it) that misleads new developers due to N+1 queries and `Id`-only matching.
   - **Evidence:** [`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs#L1-L419).
   - **Proposed Solution:** Replace it with a true batch-key lookup helper pipeline (`BatchKeyProviderBase<TEntity>`) OR mark `[Obsolete]` / delete it so Scenario 1 developers follow one clear convention.
   - **Acceptance Criteria:** New developers have a single unambiguous pattern backed by shared batch helpers.

2. **Eliminate Hardcoded `KNOWN_ENTITY_NAMES_*` & Sync Docs Portal**
   - **Problem:** `entity-display-names.ts` hardcodes `"party.relationship"` and other names statically; PRD Appendix A natural keys and retry/retention text diverge from code.
   - **Evidence:** [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts#L28-L54), `JobsExecutionView.tsx:L61`, `PresetsView.tsx:L50`.
   - **Proposed Solution:** Inject/query `EntitiesCatalog` names into Admin Jobs/Presets ViewModels instead of static dictionaries, and sync PRD/Docs Portal Appendix A natural keys, 24h artifact TTL, and offline rejected-workbook retry workflow.

### `Deferred` — Future Platform Capabilities
- **Server-Side Interactive Retry (`POST jobs/{jobId}/retry-rejected`)** for regenerating/re-running minor edits without re-uploading `.xlsx`.
- **Configurable Retention Policy per Tenant Tier** (extending `24h` blob TTL up to `7d` for Enterprise audits).
- **Intra-Sheet Self-Referencing Hierarchical Sort** for manager/parent hierarchies inside a single tab.

---

## 8. Developer Cheat Sheet

### Quick File Navigation Map
- **Core Contracts & Security:** [`DataExchangeContracts.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DataExchangeContracts.cs), [`SpreadsheetValueNormalizer.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/SpreadsheetValueNormalizer.cs), [`CsvFormulaGuard.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/CsvFormulaGuard.cs), [`DeterministicGuid.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DeterministicGuid.cs)
- **Core I/O Engines:** [`OwaspSpreadsheetSecurityValidator.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/OwaspSpreadsheetSecurityValidator.cs), [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs)
- **API Controller:** [`DataTransferController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/DataTransfer/DataTransferController.cs) (`16` endpoints under `/api/v1/data-transfer`)
- **Orchestrator Partial Suite:** `SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator*.cs`
- **Custom Fields Bridge:** [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs)
- **Background Workers:** `SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/`
- **Frontend Core Studio:** `SCRIPE-Frontend/src/core/data-exchange/` + [`generic-crud-view.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx#L1323-L1325)
- **Admin Data Exchange Views:** `SCRIPE-Frontend/src/modules/admin/data-transfer/`

### Key Operational Numbers & Limits
- **Upload Max Size:** `25 MB` (`26,214,400` bytes) | **Max Uncompressed ZIP:** `100 MB` | **Max ZIP Entries:** `1,000` | **Max Compression Ratio:** `100.0x`
- **Max Data Rows per Sheet:** `50,000` | **Inspect Sample Preview:** `5` rows | **Sync Import Cutoff:** `250` rows (`ChunkSize = 250`, `OneTimePasswordSyncLimit = 100`)
- **Excel Dropdown Constraint:** ClosedXML writes data validation rows `2..5000` when joined options length `<= 240` chars
- **Artifact Retention:** `24 hours` (`ExpiresAtUtc` purged by `DataTransferArtifactCleanupJob`)
- **Rate Limits:** `per-user` globally on controller + `export-heavy` on `template`, `export`, `export/jobs`, `download/{artifactKind}`

### Verification Commands
```powershell
# Backend Data Exchange suite (observed: 155 / 155 passing)
dotnet test SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj

# Frontend Data Exchange + Admin Data Transfer Vitest suites (observed: 72 / 72 passing)
pnpm --dir SCRIPE-Frontend exec vitest run src/core/data-exchange src/modules/admin/data-transfer

# Platform architecture & full checks
scripe arch-check
scripe build backend
scripe build frontend
```

### Standard Error & Diagnostic Reference
| Code / Header | Where Emitted | Meaning |
|---|---|---|
| `422 DataTransfer.TenantRequired` | API Tenant Guard | Platform admin must select a tenant context before opening Data Exchange. |
| `REQUIRED_FIELD` / `INVALID_ENUM` / `INVALID_EMAIL` / `INVALID_PHONE` | `ValidateRowAsync` / `ExecuteChunkAsync` | Domain or format failure after `SpreadsheetValueNormalizer` pass. |
| `DUPLICATE_NATURAL_KEY` | `ExecuteChunkAsync` (`Insert`) | Record already exists for natural key (`Email`, `Username`, `OrganizationNameEn`, `Title`, `LegalName`, `(PartyId, Type, NormalizedValue)`). |
| `RECORD_NOT_FOUND` | `ExecuteChunkAsync` (`Update`) | Target record not found by natural key or ID in `Update` mode. |
| `LOOKUP_NOT_FOUND` | Child Provider `ExecuteChunkAsync` | Parent reference missing from `ExternalLegacyKeyMap`, in-job cache, and SQL natural lookup. |
| `SCIENTIFIC_NOTATION_CORRUPTION` | Phone validator | Detects Excel `1.23E+11`-mangled phone values before persisting corrupt strings. |
| `_RowNumber`, `_ErrorCode`, `_ErrorColumn`, `_ErrorMessage`, `_CascadeParentRef` | Rejected `.xlsx` workbook | Diagnostic columns prepended on export; automatically skipped (`IsDiagnosticHeader`) on re-upload. |
