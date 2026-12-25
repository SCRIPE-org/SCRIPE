# SCRIPE Data Exchange Studio — Complete As-Built Architecture & Developer Reference

> **Document Purpose:** Definitive engineering onboarding and as-built architectural reference for **SCRIPE Data Exchange Studio** (`SCRIPE-Backend`, `SCRIPE-Frontend`, and `SCRIPE-Docs-Portal`). Every file path, symbol name, configuration threshold, endpoint, database entity, test result, and behavioral claim in this document reflects the verified repository implementation as inspected and hardened through **`2026-11-15`**. Where PRD or earlier documentation claims differ from actual code, both are explicitly contrasted.

---

## 1. Repository Investigation — Documented vs. As-Built Audit

### Summary Verdict

**SCRIPE Data Exchange Studio** is a production-grade, metadata-driven bulk ingestion, validation, formula-safe export, and multi-sheet tenant migration platform spanning Core infrastructure, a dedicated `DataTransfer` module (`16` REST endpoints), `10` domain-specific `IEntityDataExchangeProvider` adapters across `3` owning modules (`CRM`, `PartyKernel`, `Identity`), a `CustomFields` bridge, and a `4`-step React `Data Exchange Studio` portal integrated into `GenericCrudView`.

Following the **2026-11-15 Enterprise Hardening (Slices 1–8)** pass, the critical correctness, security, concurrency, multi-sheet DAG, schema drift, BYOK confidential custom-field, and dynamic frontend discovery gaps identified in the `2026-11-14` audit were remediated and verified in unit/component suites. A small set of intentional design boundaries and workspace-external prerequisites (notably `25` frontend `entityTypeKey` CRUD pages without backend providers yet—now dynamically hidden from toolbars—and external uncommitted WIP blocking `Host/API/API.csproj`) remain documented below.

### Audit Classification Matrix

#### Verified Implementation (Post-Hardening `2026-11-15`)
- **Modular Monolith Boundary:** Core contracts live in `Core.Application/DataExchange`, Core OWASP/spreadsheet streaming engines live in `Core.Infrastructure/DataExchange`, and operational orchestration/persistence live in `DataTransfer.{Domain,Application,Infrastructure}`.
- **10 Production Providers via DI:** `DataExchangeOrchestrator` resolves `IEnumerable<IEntityDataExchangeProvider>` at runtime (`crm.account`, `crm.contact`, `crm.lead`, `crm.opportunity`, `crm.activity`, `party.person`, `party.organization`, `party.contact-point`, `identity.admin`, `identity.user`).
- **16 REST Endpoints with Symmetric Command & Query Feature Gates:** `DataTransferController` (`api/v1/data-transfer`) exposes entity discovery, descriptor retrieval, template download, inspect, dry-run, synchronous/queued import, synchronous/queued export, preset CRUD/default selection, job listing/polling/cancellation, and artifact download. All **8** queries in `DataTransferQueries.cs` and commands in `DataTransferCommands.cs` implement `IRequireFeature`.
- **OWASP Upload, BYOK CustomFields & Export Hardening:** `OwaspSpreadsheetSecurityValidator` enforces magic-byte verification, `25 MB` upload limits, `100 MB` uncompressed ZIP limits, `1,000` max ZIP entries, `100x` compression ratio bounds, macro/VBA blocking, `DtdProcessing.Prohibit` XML XXE protection, and HTML sanitization. Exports apply `@` Text formatting (`NumberFormatId = 49`) for `.xlsx`, `CsvFormulaGuard`, bidi-control stripping, FLS redaction, and authorized tenant BYOK decryption of `Confidential` `cf:*` fields (failing closed to `"[REDACTED]"` if key decrypt fails).
- **Dynamic Custom Fields Bridge & Scratch Encryption Staging:** `CustomFieldBatchDataExchangeBridge` merges active `cf:*` columns into entity descriptors dynamically, stages `Confidential` encryption on detached scratch entities before mutating tracked EF rows (`CUSTOM_FIELD_PERSISTENCE_FAILED` on error), and decrypts all 10 value-column shapes on authorized export.
- **Topological Multi-Sheet DAG & Per-Chunk Legacy Key Persistence:** `ComputeRelatedMultiSheetEntityKeys` traverses `ParentEntityKeys` and shared `QuotaResourceType`/`QuotaFeatureKey` (excluding `sameModule`, keeping `identity.admin`/`identity.user` standalone `[]`). `TryTopologicalSortSheets` fails fast on cycles/missing parent sheets. `ExternalLegacyKeyMap` is persisted per committed 250-row chunk, guarded pre-commit (`EXTERNAL_KEY_CONFLICT`), and indexed uniquely across `(TenantId, EntityKey, ExternalKey)` via pure EF Core migrations (`SqlServer`, `Oracle`, `PostgreSql`).
- **Atomic Relational Quotas & Orphan Running-Job Recovery:** All **6** quota-bound entities (`identity.admin`, `identity.user`, `crm.lead`, `crm.opportunity`, `party.person`, `party.organization`) declare `QuotaResourceTypes.*`, provision finite quota counters fail-closed (`DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`), and reserve slots atomically. `DataTransferImmediateWorker` (`IDataTransferCancellationRegistry`) and `RecoverOrphanedRunningJobsAsync` recover stalled `Running` jobs (`> 10 min`) to `Failed` while reconciling multi-sheet leases.
- **Schema Fingerprint Drift Check & Metadata-Driven Frontend:** ClosedXML writes SHA-256 `SchemaFingerprint` into VeryHidden `_scripe_meta`; `InspectUploadAsync` emits structured `DataExchangeSchemaWarningDto` warnings rendered in `SchemaWarningsBanner.tsx`. `useDataExchangeToolbarViewModel` queries the live catalog first (eliminating dead buttons/404s on unbacked views), and `entity-display-names.ts` / `useLeadsCrudConfig.tsx` rely dynamically on catalog/descriptor metadata.

#### Documented / Expected Behavior vs. Actual Divergences
| Area | PRD / Docs / Expected Design | Verified As-Built Reality (`2026-11-15`) |
|---|---|---|
| **Multi-Sheet Clustering** | Dependency-DAG & shared-quota clustering of related entities only | **Fixed:** [`DataExchangeOrchestrator.CatalogDiscovery.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L71-L132) traverses only `ParentEntityKeys` and shared `QuotaResourceType`/`QuotaFeatureKey`. **CRM 5-sheet DAG** and **PartyKernel 3-sheet cluster** group cleanly; **`identity.admin` and `identity.user` stay standalone (`[]`)**. |
| **Cycle Handling in Topology** | Reject cyclic entity dependencies or guarantee topological parent-before-child ordering | **Fixed:** [`DataExchangeMappingHelper.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeMappingHelper.Topology.cs#L14-L160) (`TryTopologicalSortSheets`) fails fast with explicit error `Result` on direct/indirect cycles and missing parent sheets. |
| **Template Schema Fingerprinting** | `_scripe_meta` worksheet stores a SHA-256 schema hash validated on re-upload | **Fixed:** [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L599-L616) writes SHA-256 `SchemaFingerprint`, and `InspectUploadAsync` emits structured `TEMPLATE_FINGERPRINT_DRIFT` / `PRESET_*` `SchemaWarnings`. |
| **EF Core Base Provider Reuse** | Reusable `EfCoreEntityDataExchangeProviderBase<TEntity, TDbContext>` helper for new providers | **Refactored in Core, unused in current 10:** `EfCoreEntityDataExchangeProviderBase` was hardened (500-row paged export, 500-ID chunk preload, natural-key matching, `.IgnoreQueryFilters()`, per-row fallback), while current `10` production providers directly implement `IEntityDataExchangeProvider`. |
| **Job Retry & Artifact Retention** | Retry endpoint for failed rows; 7-day artifact retention in some early PRD notes | **Intentional As-Built Design:** **No `/retry` endpoint** exists among the 16 actions; corrective recovery is offline download Rejected `.xlsx` -> fix -> re-upload. Blobs expire after **24 hours** via [`DataTransferArtifactCleanupJob.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/DataTransferArtifactCleanupJob.cs). |
| **Quota Atomic Leases** | Atomic quota slot reservation (`TryReserveSlotsAsync`) prevents concurrent over-subscription | **Fixed:** All `6` quota-bound providers (`identity.admin`, `identity.user`, `crm.lead`, `crm.opportunity`, `party.person`, `party.organization`) wire `QuotaResourceTypes.*` (`QuotaCounterProvisioner.QuotaFeatureMap`), atomic relational reservations, and fail-closed counter provisioning (`DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`). `4` providers have no quota. |
| **PRD Natural Keys (Appendix A)** | Early PRD Appendix listed `Code/Name` (`crm.account`), `Name` (`crm.opportunity`), `TaxNumber` (`party.organization`) | Actual C# providers match `OrganizationNameEn` (`crm.account`), `Title` (`crm.opportunity`), `Username`/`Email` (`identity.*`), `LegalName` (`party.organization`), and `(PartyId, Type, NormalizedValue)` (`party.contact-point`). |
| **Entity Display Names** | Server descriptor provides localized names dynamically everywhere | **Fixed:** Hardcoded `KNOWN_ENTITY_NAMES_*` and stale `"party.relationship"` were removed from [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts); dynamic runtime catalog registration (`registerEntityDisplayNames`) drives Admin Jobs & Presets. |
| **Multi-Sheet List Source on Frontend** | Driven dynamically from server `relatedMultiSheetEntityKeys` | **Fixed:** Hardcoded `multiSheetEntityKeys` was removed from [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L79-L84); all views resolve clusters dynamically from backend metadata. |

#### Remaining Open Gaps & Workspace Prerequisites
- **25 Frontend `entityTypeKey` Views Without Backend Providers Yet:** Across `SCRIPE-Frontend/src/modules`, **35** feature configs declare `entityTypeKey`, while **10** have backend providers (`25` backlog entities: `hrms.*` [7], `entitlements.*` [5], `party.*` extras [4], `compliance.*` [2], `integrations.*` [2], `facilityoperations.*` [2], `communication.message-template` [1], `identity.user-group` [1], `workmanagement.work-item` [1]). Following Slice 5 hardening in [`useDataExchangeToolbarViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/viewmodels/useDataExchangeToolbarViewModel.ts#L72-L85), unbacked views query the catalog first and cleanly stay hidden instead of rendering broken buttons or 404s.
- **Cross-Tenant `GetCurrentUsageCountAsync` Filter Defense-in-Depth (P3):** `CrmLead`, `CrmOpportunity`, `PartyPerson`, `PartyOrganization`, and `User` providers use `.IgnoreQueryFilters()` on usage counts; [`AdminDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs#L91) and [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L62) still rely on ambient tenant query filters (`DataExchangeAmbientContext` guarantees `CurrentTenantId` during active execution/worker runs).
- **Solution Host API Build Prerequisite (External WIP):** `SCRIPE-Backend/src/Host/API/API.csproj` currently fails compilation (`130` CS errors exclusively in unrelated external uncommitted WIP: `120` in `Venue.Application` booking/reservation handlers and `10` in `Identity.Application` account/admin/tenant commands), temporarily blocking live `:5035` API startup until external WIP is resolved.
- **Legacy Permission Alias Support:** [`useDataExchangeToolbarViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/viewmodels/useDataExchangeToolbarViewModel.ts#L51-L53) retains fallback recognition of `datatransfer.migration.execute` alongside `datatransfer.migrations.execute` for backward compatibility.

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
| `crm.lead` | `CRM` | `CrmLeadDataExchangeProvider` | `[]` | Insert, Update, Upsert | `Email` | `QuotaFeatureKey = "CRM.MaxLeads"`, `QuotaResourceType = CrmLead` |
| `crm.opportunity` | `CRM` | `CrmOpportunityDataExchangeProvider` | `["crm.account", "crm.lead"]` | Insert, Update, Upsert | `Title` | `QuotaFeatureKey = "CRM.MaxOpportunities"`, `QuotaResourceType = CrmOpportunity` |
| `crm.activity` | `CRM` | `CrmActivityDataExchangeProvider` | `["crm.account", "crm.lead", "crm.opportunity"]` | Insert only | None (append-only activity log) | None |
| `party.person` | `PartyKernel` | `PartyPersonDataExchangeProvider` | `[]` | Insert, Update, Upsert | `FullName`, `Email` | `QuotaFeatureKey = "PartyKernel.Parties.MaxPerTenant"`, `QuotaResourceType = Party` |
| `party.organization` | `PartyKernel` | `PartyOrganizationDataExchangeProvider` | `[]` | Insert, Update, Upsert | `LegalName` | `QuotaFeatureKey = "PartyKernel.Parties.MaxPerTenant"`, `QuotaResourceType = Party` |
| `party.contact-point` | `PartyKernel` | `PartyContactPointDataExchangeProvider` | `["party.person", "party.organization"]` | Insert, Update, Upsert | `(PartyId, Type, NormalizedValue)` | None |
| `identity.admin` | `Identity` | `AdminDataExchangeProvider` | `[]` | Insert, Update, Upsert (+ OnboardingModes) | `Username`, `Email` | `QuotaResourceType = Admin`, `QuotaFeatureKey = "Identity.Admins.MaxPerTenant"` |
| `identity.user` | `Identity` | `UserDataExchangeProvider` | `[]` | Insert, Update, Upsert (+ OnboardingModes) | `Username`, `Email` | `QuotaFeatureKey = "Identity.Users.MaxPerTenant"`, `QuotaResourceType = User` |

#### Status of `EfCoreEntityDataExchangeProviderBase`
[`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs) (`EfCoreEntityDataExchangeProviderBase<TDbContext, TEntity>`) was **hardened in Slice 8** (replacing legacy per-row N+1 lookup and `Take(MaxExportRows)` truncation with `500`-row keyset streaming over `(CreatedAt DESC, Id ASC)`, `500`-ID `PreloadExistingEntitiesAsync` chunking, virtual natural-key resolution hooks, `.IgnoreQueryFilters()` with `Where(e => !e.IsDeleted)`, and per-row exception fallback). However, the **10 existing production providers** predate Slice 8 and continue to implement `IEntityDataExchangeProvider` directly using module-scoped batch helpers (`CrmDataExchangeHelpers`, `PartyDataExchangeHelpers`, `IdentityDataExchangeHelpers`); future providers can safely adopt the refactored base class.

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
4. **Field-Level Security (FLS) & Confidential Custom Field BYOK Protection:**
   - When the current user lacks sensitive-view capability (`!canViewSensitive`):
     - `GetCustomFieldColumnsAsync` **excludes** `Confidential` custom fields from the effective schema altogether.
     - `GetExportValuesBatchAsync` masks any read value to `"[REDACTED]"`.
   - **Hardened Import Write Encryption & Authorized Export Decryption:**
     - During import commit ([`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs#L330-L382)), values for custom fields with `Sensitivity >= FieldSensitivity.Confidential` are written onto a detached scratch `CustomFieldValue` and encrypted via `_fieldEncryption.Encrypt(...)` before mutating tracked EF rows (failing cleanly with `CUSTOM_FIELD_PERSISTENCE_FAILED` without corrupting existing tracked state if encryption fails).
     - During authorized export (`L442-L520`), when `canViewSensitive == true`, the bridge resolves the tenant secret under `try/catch`, decrypts encrypted `ValueText`/`ValueLongText` onto a decoupled `CustomFieldValue` preserving all `10` typed value columns, and falls back to `"[REDACTED]"` on any key/decryption error rather than leaking ciphertext or throwing.
5. **Schema Evolution, Presets & Caching:**
   - Because `SavedMappingPreset` stores JSON mappings (`sourceColumnHeader -> targetFieldKey`), adding a new custom field does not break existing presets; unmapped optional `cf:*` fields remain skipped unless made required in CustomFields, in which case Dry-Run rejects rows missing the newly required `cf:*` mapping. Deleting a custom field emits structured `PRESET_STALE_TARGET_FIELDS` / `PRESET_MISSING_HEADERS` `SchemaWarnings` on `inspect`.
   - No bespoke long-lived descriptor cache invalidation engine is used; descriptors are assembled dynamically per request so newly added tenant custom fields appear immediately in Catalog descriptors, Studio mapping dropdowns, and Smart Templates without restart.

#### Concrete Example: Adding Custom Dropdown `Sport Interest` (`cf:sport_interest`) to `crm.lead`
1. **Creation:** Tenant admin creates Custom Field key `sport_interest` on `entityTypeKey = "crm.lead"`, type `Dropdown` (`OptionSet` values: `"Football"`, `"Basketball"`, `"Swimming"`), marked optional or required. No API restart is needed.
2. **Schema Discovery:** Calling `GET /api/v1/data-transfer/entities/crm.lead/descriptor` triggers `BuildEffectiveDescriptorAsync` -> `GetCustomFieldColumnsAsync("crm.lead", ...)` -> emits column `"cf:sport_interest"` with `AllowedValues = ["Football", "Basketball", "Swimming"]`.
3. **Template Generation:** `GET /api/v1/data-transfer/template?entityKey=crm.lead&format=xlsx` writes header `cf:sport_interest` (or localized alias) plus Excel Data Validation dropdown (`<= 240` chars) down to row `5000` and embeds the updated SHA-256 `SchemaFingerprint` in `_scripe_meta`.
4. **Import Commit:** In `StudioMappingStep`, column maps to `"cf:sport_interest"`. `DataExchangeOrchestrator` strips `cf:*` entries out of core entity mutation payload and patches them per committed chunk via `ApplyBatchPatchAsync` (using scratch BYOK encryption if sensitivity `>= Confidential`), only incrementing row counters after custom fields and per-chunk `ExternalLegacyKeyMap` entries succeed.
5. **Export:** `ExportRowsAsync` streams core `CrmLead` IDs, and `DataExchangeOrchestrator` calls `GetExportValuesBatchAsync` in batches to stitch `cf:sport_interest` onto each exported row (masking to `"[REDACTED]"` if unauthorized or if BYOK decryption fails, and restoring plaintext when `canViewSensitive == true`).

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
- **Dynamic Catalog Gating (Eliminating Unbacked 404s):** [`useDataExchangeToolbarViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/viewmodels/useDataExchangeToolbarViewModel.ts#L72-L85) now fetches the cached tenant entity catalog (`repo.listEntities`) before requesting `getEntityDescriptor(entityKey)`. Across `SCRIPE-Frontend/src/modules`, **35 CRUD views/configs** declare `entityTypeKey`, of which **10** have active backend providers (`crm.account`, `crm.contact`, `crm.lead`, `crm.opportunity`, `crm.activity`, `identity.admin`, `identity.user`, `party.person`, `party.organization`, `party.contact-point`) and **25** remain future backend provider targets (`communication.message-template`, `compliance.dsr`, `compliance.data-inventory`, `identity.user-group`, `integrations.api-key`, `integrations.webhook-subscription`, `entitlements.onboarding-question`, `entitlements.onboarding-rule`, `entitlements.tenant-feature-definition`, `entitlements.tenant-plan`, `entitlements.user-subscription`, `hrms.certification`, `hrms.employment-record`, `hrms.qualification`, `hrms.staff-assignment`, `hrms.staff-availability`, `hrms.staff-competency`, `hrms.staff-member`, `party.merge-candidate`, `party.party`, `party.relationship`, `party.role`, `facilityoperations.facility`, `facilityoperations.venue-profile`, `workmanagement.work-item`) — cleanly hidden in UI until backed on the server.
- **Custom Header Override in CRM:** All 5 CRM views (`AccountsView`, `ContactsView`, `LeadsView`, `OpportunitiesView`, `ActivitiesExecutionDeskView`) pass `hidePageHeader: true` and `dataExchange: { ..., hideToolbarActions: true }` to render a unified `Data Exchange` dropdown in their custom header. [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L79-L84) no longer hardcodes `multiSheetEntityKeys`, deferring cluster membership dynamically to backend metadata.

#### Component & ViewModel Architecture (`SCRIPE-Frontend/src/core/data-exchange/`)
- **Service & Repository:** `DataExchangeService.ts` + `data-exchange.endpoints.ts` handle HTTP calls with multipart upload (`inspect`), JSON payloads (`dry-run`, `import`, `export/jobs`, `presets`), and blob downloads (`template`, `export`, `download/{artifactKind}`).
- **Toolbar & Permissions (`useDataExchangeToolbarViewModel`):** Fetches tenant catalog + entity descriptor, checks `datatransfer.*` permissions (`hasPermission("datatransfer.migrations.execute") || hasPermission("datatransfer.migration.execute")`), and reveals the Multi-Sheet Migration option dynamically when `relatedMultiSheetEntityKeys.length > 1`.
- **Isolated 4-Step Studio Portal (`DataExchangeStudioOverlay`, `z-[900]`):** Full-viewport overlay decomposed into `StudioUploadStep` (with structured `SchemaWarningsBanner.tsx` for `TEMPLATE_FINGERPRINT_DRIFT` and stale `PRESET_*` warnings), `StudioMappingStep` (using `StudioMappingControlsBar` + `StudioMappingRow` + `sheet-compatibility.ts` header/type mismatch detection + `ColumnNormalizationPopover` at `z-[950]` inside tooltip/select layer at `z-[960]`), `StudioDryRunStep`, `StudioResultsStep`, `StudioFooter`, and `StudioConfirmExitDialog`.
- **Background Monitoring (`DataExchangeFloatingDock` & Toast Morphing):** Global Zustand store (`useDataExchangeJobsStore`) polls running/queued job IDs, drives the bottom dock UI, and morphs `sileo-toast` notifications keyed by `dx-job-{id}` as background imports/exports complete.
- **Admin Data Exchange Workspace (`SCRIPE-Frontend/src/modules/admin/data-transfer/`):**
  - `/data-exchange` (`EntitiesCatalogView`): Read-only live Entity Catalog + quotas + launch Import Studio / Download Template / Export actions per entity. Renders `DataExchangeTenantRequiredCard` when a platform Super Admin visits without selecting a tenant context (API returns `422 DataTransfer.TenantRequired`).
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
| **11. Quota Check & Lease** | `EnsureImportGateAsync` + `EnsureQuotaCounterAndGetUsageAsync(..., failClosedOnFiniteError: true)` | All **6 quota-bound entities** (`identity.admin`, `identity.user`, `crm.lead`, `crm.opportunity`, `party.person`, `party.organization`) declare `QuotaResourceTypes.*` in `QuotaCounterProvisioner.QuotaFeatureMap`, auto-provision counters fail-closed (`DATA_TRANSFER_QUOTA_PROVISIONING_FAILED` on error), and acquire atomic **2-hour relational CAS leases** (`QuotaCounterRepository.ExecuteUpdate` / `TryReserveSlotsAsync`) for projected net-new inserts (`EstimateNetNewInsertsAsync`). `4` entities have no quota. |
| **12. Import Execution** | `POST /api/v1/data-transfer/import` (`ExecuteDataExchangeImportCommand`) | Protected by `IIdempotentCommand` and `IRequireFeature`. Branches on `SyncRowThreshold = 250` and `OneTimePasswordSyncLimit = 100`: small non-OTP imports run synchronously in the request; larger or multi-sheet/high-OTP imports create a `Queued` `DataTransferJob`, trigger `DataTransferImmediateWorker` (`IDataTransferCancellationRegistry`), and return immediately with job metadata. |
| **13. DB Transactions** | Chunked `250`-row commits (`ChunkSize = 250`) | **Pre-commit & per-chunk persistence:** Before calling `ExecuteChunkAsync`, `FilterInsertExternalKeyConflictsAsync` rejects existing `(TenantId, EntityKey, ExternalKey)` conflicts (`EXTERNAL_KEY_CONFLICT`) in `Insert` mode so counters stay exact. Each committed slice immediately persists `ExternalLegacyKeyMap` entries per chunk and stages `Confidential` CustomFields via detached scratch encryption before mutating tracked rows. One failing chunk does **not** roll back prior committed chunks. |
| **14. Background Processing** | `DataTransferImmediateWorker` + `DataTransferJobProcessorJob` | `DataTransferImmediateWorker` registers per-job cancellation tokens (`ConcurrentDictionary<Guid, CancellationTokenSource>`) and runs without `HttpContext` (using `DataExchangeAmbientContext` / `DataTransferActorSnapshot`). `DataTransferJobProcessorJob` runs on a 1-minute sweep and invokes `RecoverOrphanedRunningJobsAsync` (`> 10 min` cutoff) with concurrency-guarded claim checks (`TrySaveJobMutationAsync`) to fail orphaned jobs and reconcile leases. |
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
   - `DataExchangeOrchestrator` batches exported record IDs through `ICustomFieldBatchDataExchangeBridge.GetExportValuesBatchAsync` (`L415-L525`) to append `cf:*` column values. When `canViewSensitive == true`, the bridge resolves the active tenant key under `try/catch`, decrypts `Confidential` `ValueText`/`ValueLongText` fields onto decoupled `CustomFieldValue` instances while preserving all `10` typed value columns, and fails closed to `"[REDACTED]"` if key lookup or decryption fails.
3. **Spreadsheet Generation & Formula Injection Defense:**
   - **CSV / TSV:** Every exported cell runs through [`CsvFormulaGuard.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/CsvFormulaGuard.cs#L1-L64) (`Neutralize` and `StripBidiControls`), neutralizing cells beginning with `FormulaTriggerChars` (`=`, `+`, `-`, `@`, tab, CR) and stripping Unicode bidirectional override/isolate runes to prevent formula/CSV injection when opened in Excel or LibreOffice.
   - **XLSX (`.xlsx`):** [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs) writes large exports via OpenXML SAX `OpenXmlWriter` (avoiding DOM memory spikes up to `50,000` rows) and applies cell style `NumberFormatId = 49` (`@` Text format with `ApplyNumberFormat = true`) so leading zeros (e.g., phone numbers, zip codes) and long identifiers do not get coerced into scientific notation by Excel.
4. **Async Export Blob Storage & Cleanup:**
   - Async jobs (`POST export/jobs`) save the generated `.xlsx`/`.csv`/`.tsv` stream to the `"data-transfer"` blob container with a **24-hour** `ExpiresAtUtc`. Users poll `GET jobs/{jobId}` (or watch the Floating Dock / `sileo-toast`) and download via `GET jobs/{jobId}/download/{artifactKind}`. `DataTransferArtifactCleanupJob` purges expired blobs every cycle.

---

### 2.F Multi-Sheet Migration

Multi-sheet migration imports multiple parent and child entity sheets from a single `.xlsx` workbook in dependency order while translating external legacy keys (e.g., `"OLD-ACC-001"`) into internal SCRIPE `Guid`s.

#### 1. Cluster Discovery (`ParentEntityKeys` + Shared Quotas)
Each provider declares `ParentEntityKeys` (e.g., `crm.contact -> ["crm.account"]`; `crm.opportunity -> ["crm.account", "crm.lead"]`; `crm.activity -> ["crm.account", "crm.lead", "crm.opportunity"]`; `party.contact-point -> ["party.person", "party.organization"]`).
- [`ComputeRelatedMultiSheetEntityKeys`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L71-L132) computes related clusters **strictly** over `ParentEntityKeys` graph edges and shared `QuotaResourceType`/`QuotaFeatureKey` (without any `sameModule` heuristic):
  - **CRM cluster (`5` entities):** Connected via parent-child DAG edges across `crm.account`, `crm.contact`, `crm.lead`, `crm.opportunity`, and `crm.activity`.
  - **PartyKernel cluster (`3` entities):** Connected across `party.person`, `party.organization`, and `party.contact-point`.
  - **Identity (`identity.admin` and `identity.user`):** Zero parent edges and distinct quotas -> remain standalone (`relatedMultiSheetEntityKeys: []`), so Multi-Sheet Migration is hidden on Users and Admins views.

#### 2. Fail-Fast Topological Ordering (`TryTopologicalSortSheets`)
[`DataExchangeMappingHelper.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeMappingHelper.Topology.cs#L14-L160) executes Kahn's topological sort over `ParentEntityKeys` so parent sheets execute before dependent child sheets regardless of Excel tab order.
- Direct cycles, indirect cycles, and missing required parent sheets **fail fast cleanly** with structured cycle / `@sheet:` error `Result` diagnostics rather than appending sheets in arbitrary order.

#### 3. Multi-Tab Template Generation, SHA-256 Fingerprints & Client Inspection
- [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs#L599-L616) generates `.xlsx` multi-tab workbooks via ClosedXML (`WriteMultiTabTemplateAsync`), adding one worksheet per entity, a `"Field Guide"` documentation sheet, Excel dropdown Data Validation up to row `5000` (when `AllowedValues` joined length `<= 240`), and a `XLWorksheetVisibility.VeryHidden` sheet named `"_scripe_meta"` recording `SheetName`, `EntityKey`, `SchemaVersion`, and the deterministic **SHA-256 `SchemaFingerprint`** computed over sorted `(columnKey, dataType, isRequired)` tuples.
- On upload (`InspectUploadAsync`), `SpreadsheetStreamEngine` skips `"Field Guide"` and `_scripe_*` sheets, compares the embedded `_scripe_meta` fingerprint against the tenant's live effective descriptor, and emits structured `DataExchangeSchemaWarningDto` items (`TEMPLATE_FINGERPRINT_DRIFT`, `PRESET_MISSING_HEADERS`, `PRESET_STALE_TARGET_FIELDS`, `PRESET_REQUIRED_TARGET_UNMAPPED`) rendered in `SchemaWarningsBanner.tsx` with zero raw secrets/hashes exposed.

#### 4. External Legacy Keys, Per-Chunk Persistence & Conflict Guard
1. **In-Workbook ExternalKey Tracking (`ExternalKey` / `_ExternalId`):** Parent rows can supply a legacy source system ID (`ExternalKey`), and Intra-workbook duplicate `ExternalKey` or composite natural keys are pre-screened and rejected cleanly on subsequent occurrences. Child sheets reference parents using lookup columns (e.g., `AccountRef`, `PartyRef`) containing a `Guid`, the parent's `ExternalKey`, or natural identifiers.
2. **Deterministic GUID Mapping & Lookup Resolution:** [`DeterministicGuid.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DeterministicGuid.cs#L1-L44) provides RFC 4122 Section 4.3 UUIDv5 (SHA-1) deterministic ID generation. Pre-commit [`FilterInsertExternalKeyConflictsAsync`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.ExecutionChunkCommit.cs#L23) rejects rows in `Insert` mode whose `ExternalKey` already maps to a different persisted entity (`EXTERNAL_KEY_CONFLICT`) before calling `ExecuteChunkAsync`.
3. **Per-Chunk Persistence & Unique Indexing:** [`ExecutionChunkCommit.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.ExecutionChunkCommit.cs) persists new `ExternalLegacyKeyMap` rows **inside each committed 250-row chunk**, backed by a **unique filtered index** on `(TenantId, EntityKey, ExternalKey)` in [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs#L1-L25) (generated via `AddUniqueExternalLegacyKeyMapIndex` EF migrations across `SqlServer`, `Oracle`, and `PostgreSql`), so follow-up imports still resolve parent keys even if a later chunk fails or cancels.
4. **Partial Commits & Failed-Parent Cascading:**
   - If a parent row fails validation or DB commit, any child row referencing that failed parent `ExternalKey` is automatically cascaded-rejected with `_CascadeParentRef` in the Rejected `.xlsx` (`WriteRejectedWorkbookAsync`), while valid parent/child branches continue committing in 250-row chunks. Self-referencing hierarchies inside a single sheet are still not recursively sorted intra-sheet.

---

### 2.G Database & Persistence

`DataTransfer` maintains strict schema isolation (`DataTransferDbContext`) and owns **zero business domain tables**.

| Store / Entity | Owner | Purpose & Schema Details | Persisted vs. Runtime |
|---|---|---|---|
| **`DataTransferJob`** (`DataTransfer`) | `DataTransfer` | Tracks job lifecycle (`Queued`, `Running`, `Completed`, `CompletedWithErrors`, `Failed`, `Cancelled`), `EntityKey`, `Mode`, `IsMultiSheet`, row counters, `TenantId`, actor snapshot metadata, blob references, `ExpiresAtUtc` (24h). | **Persisted in DB** |
| **`SavedMappingPreset`** (`DataTransfer`) | `DataTransfer` | Per-tenant, per-entity reusable column mapping profiles (`Name`, `EntityKey`, `ImportMode`, serialized `Mappings` JSON, `IsDefault`). | **Persisted in DB** |
| **`ExternalLegacyKeyMap`** (`DataTransfer`) | `DataTransfer` | Maps `(TenantId, EntityKey, ExternalKey) <-> InternalEntityId` across imports. [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs#L1-L25) enforces a **unique index** on `(TenantId, EntityKey, ExternalKey)` (`AddUniqueExternalLegacyKeyMapIndex` across SQL Server/Oracle/PostgreSQL) plus non-unique `(TenantId, EntityKey, InternalEntityId)`. | **Persisted in DB** |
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
2. **Tenant Context Guard:** Operations require an active resolved tenant. Platform Super Admins browsing `/data-exchange*` without a selected tenant receive HTTP `422` (`DataTransfer.TenantRequired`), triggering [`DataExchangeTenantRequiredCard.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/components/DataExchangeTenantRequiredCard.tsx#L1-L78) in the UI.
3. **Symmetric Feature Flags & Edition Entitlements:**
   - **Both Commands AND all 8 Queries** (`DataTransferCommands.cs` + `DataTransferQueries.cs`) implement `IRequireFeature` (`DataTransfer.Access`, `DataTransfer.Import`, `DataTransfer.Export`, `DataTransfer.MultiSheetMigration`), closing prior Query asymmetry; template/download/job endpoints additionally validate owning-module and multi-sheet features/permissions inside `DataExchangeOrchestrator` fail-closed.
   - **Entity Providers** declare owning-module Edition features (e.g., `CRM.Enabled` + `CRM.DataImport`, `PartyKernel.Enabled` + `PartyKernel.DataImport`, `Identity.*.Enabled` + `Identity.BulkProvisioning`). Entities whose features are disabled on the tenant's plan are excluded from the Catalog and rejected on direct invocation.
4. **RBAC / PBAC Permissions:**
   - Endpoints enforce DataTransfer permissions via `DataTransferPermissionProvider`: `datatransfer.jobs.view` (`entities`, `descriptor`, `template`, `jobs`, `download`), `datatransfer.jobs.manage` (`inspect`, `dry-run`, `import`, `export`, `export/jobs`, `cancel`), `datatransfer.presets.view`, `datatransfer.presets.manage`, and `datatransfer.migrations.execute` (frontend toolbar also recognizes legacy alias `datatransfer.migration.execute`).
   - Orchestrator additionally validates each target entity's module read/create/update permissions on import/export execution.
5. **Atomic Quotas & Concurrency Leases Across All 6 Quota-Bound Entities:**
   - All `6` quota-bound providers (`identity.admin` -> `QuotaResourceTypes.Admin`, `identity.user` -> `QuotaResourceTypes.User`, `crm.lead` -> `QuotaResourceTypes.CrmLead`, `crm.opportunity` -> `QuotaResourceTypes.CrmOpportunity`, `party.person` / `party.organization` -> `QuotaResourceTypes.Party`) wire `QuotaCounterProvisioner.QuotaFeatureMap` and invoke `EnsureQuotaCounterAndGetUsageAsync(..., failClosedOnFiniteError: true)` + atomic relational CAS leases (`TryReserveSlotsAsync` in `QuotaCounterRepository`) for projected net-new inserts (`EstimateNetNewInsertsAsync`).
   - Multi-sheet jobs track multiple distinct lease tokens and release all of them atomically on completion, cancellation (`CancelJobAsync`), or orphan reaper recovery (`RecoverOrphanedRunningJobsAsync`). If finite quota counter provisioning fails, `EnsureImportGateAsync` fails closed with `DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`.
6. **Field-Level Security (FLS) & Sensitive Data:**
   - `DataExchangeSecurityPolicy` blocks `35` `HardDeniedNames`, `5` `ImportDeniedNames`, and `12` `HardDeniedSubstrings`.
   - `IRestrictedFieldsResolver` removes/redacts user-restricted fields per entity (`RestrictedFields`), while `CustomFieldBatchDataExchangeBridge` omits `Confidential` custom fields when `!canViewSensitive`, stages encryption on detached scratch entities on write, and decrypts/redacts safely via BYOK on authorized export.
   - Generated admin/user credentials use `[AstraSensitive]` on `EphemeralCredentials`, `IContainsSecretsInResponse`, and `OneTimePasswordSyncLimit = 100`.
7. **Upload Hardening & Concurrency-Safe Recovery:**
   - `OwaspSpreadsheetSecurityValidator` enforces magic-byte, zip-ratio, macro, and XXE blocks on `POST inspect` (`26,214,400` byte cap).
   - `TrySaveJobMutationAsync` uses optional `expectedPreMutationStatus` and `verifyReloadedState` guards on `DbUpdateConcurrencyException` (detaching outbox entries and clearing stale domain events before checking whether a job was already cancelled or updated concurrently).

#### UI-Only vs. Server-Enforced Boundary Matrix

| Control / Safeguard | UI Enforcement | Server Enforcement | Verdict |
|---|---|---|---|
| **Tenant Selection Guard** | Displays `DataExchangeTenantRequiredCard` when API returns `DataTransfer.TenantRequired` | Rejects tenantless requests with HTTP `422 DataTransfer.TenantRequired` | **Server-Enforced** |
| **RBAC & Entity Permissions** | Hides toolbar buttons & unbacked entity triggers (`useDataExchangeToolbarViewModel`) | Controller `[Authorize]` + handler/orchestrator permission checks | **Server-Enforced** |
| **Feature Flags (`DataTransfer.*` / Module)** | Filters Catalog entities & disables Multi-Sheet toggle | Symmetric `IRequireFeature` on Commands AND all 8 Queries + fail-closed template/artifact gates | **Server-Enforced** |
| **Upload Size, Macro, Zip-Bomb, XXE** | Client `.xlsx/.csv/.tsv` file picker accept filter | `RequestSizeLimit(26_214_400)` + `OwaspSpreadsheetSecurityValidator` | **Server-Enforced** |
| **Column Header & Schema Drift Checks** | `sheet-compatibility.ts` + `SchemaWarningsBanner.tsx` structured diagnostics | SHA-256 `_scripe_meta` drift check on `inspect` + full blob re-validation on `dry-run` & `import` | **Server-Enforced + UI Assist** |
| **FLS, Hard-Denied Fields & BYOK** | `ImportOnly` & restricted columns hidden in Export/Mapping UI | `DataExchangeSecurityPolicy` + `IRestrictedFieldsResolver` + scratch BYOK encryption + authorized decrypt/fail-closed `[REDACTED]` | **Server-Enforced** |
| **Quota Ceiling Under Concurrency** | Dry-Run shows remaining capacity | Atomic CAS `QuotaCounterRepository` 2h leases across all 6 quota-bound entities + fail-closed provisioner | **Server-Enforced** |
| **Confirm Cancel Studio Dialog** | `StudioConfirmExitDialog` prevents accidental modal close | Not applicable (local draft state until `POST import`) | **UI-Only (Intentional UX)** |
| **Multi-Sheet Cluster Discovery** | Resolved dynamically from backend catalog (`useLeadsCrudConfig.tsx` override removed) | Server resolves DAG strictly via `ParentEntityKeys` & shared quotas (no `sameModule` leak) | **Server-Driven & Aligned** |

---

## 3. Practical Developer Walkthroughs

### Scenario 1: Add Data Exchange Support for an Existing Entity

Suppose your module (`YourModule`) already has a persisted EF Core entity (for example, `TrainingSession` with `entityTypeKey = "academy.training-session"`), and a Frontend `GenericCrudView` already exists (or needs wiring). Follow the production batch-query direct-provider pattern used by `CRM`, `PartyKernel`, and `Identity` (or inherit from the **Slice 8-hardened [`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs)** if its `500`-row keyset streaming and virtual natural-key hooks fit your entity cleanly).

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
   - Implement `GetCurrentUsageCountAsync` if the entity defines a quota limit.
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
   - Note: [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts) dynamically registers bilingual names from the live backend catalog via `registerEntityDisplayNames` (static `KNOWN_ENTITY_NAMES_*` dictionaries were removed); ensure your backend provider supplies clear EN/AR display names.
6. **Tests Required:**
   - Backend (`DataTransfer.Application.Tests` or `{Module}.Application.Tests`): Validate Insert/Update/Upsert natural keys, duplicate rejection (`DUPLICATE_NATURAL_KEY`), missing-update rejection (`RECORD_NOT_FOUND`), FLS restricted field exclusion on export, CustomFields round-trip, and quota enforcement.
   - Run: `dotnet test SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj`
7. **Expected Runtime Behavior:** The new `entityKey` immediately appears in `GET /api/v1/data-transfer/entities`, `/data-exchange`, and the CRUD page's Data Exchange toolbar/studio with Smart Templates, Dry-Run, Import, Export, and CustomFields support.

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
   - **Pre-downloaded Workbooks:** Older `.xlsx` files lacking the new header succeed if the new core field is optional, while `InspectUploadAsync` checks the `_scripe_meta` SHA-256 `SchemaFingerprint` and surfaces a structured non-blocking `TEMPLATE_FINGERPRINT_DRIFT` banner (`SchemaWarningsBanner.tsx`) so users know columns changed since the template was downloaded; if the field is required, Dry-Run rejects rows until a value/default mapping is supplied.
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
3. **Important Operational Notes:**
   - **Confidential Sensitivity Protection:** `FieldSensitivity.Confidential` fields encrypt cleanly via detached scratch entities on import and decrypt cleanly on authorized BYOK export (failing closed to `"[REDACTED]"` if missing/invalid key or `!canViewSensitive`).
   - **Target Entity Alignment:** Only the `10` entities backed by `IEntityDataExchangeProvider` expose custom fields in Data Exchange Studio (`25` unbacked Frontend `entityTypeKey` views remain dynamically hidden until backend providers are implemented).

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
4. **Strict DAG Clustering:**
   - Because `ComputeRelatedMultiSheetEntityKeys` now traverses only `ParentEntityKeys` graph edges and shared quotas (no `sameModule` grouping), adding an unrelated fourth standalone entity (`academy.equipment` with `ParentEntityKeys = []`) keeps it cleanly isolated instead of dragging it into the `Academy` multi-sheet cluster.
5. **Frontend Wiring:**
   - Set `entityTypeKey` on each CRUD view (`ProgramListView`, `CohortListView`, `EnrollmentListView`). `DataExchangeToolbarActions` automatically enables **Multi-Sheet Migration** whenever backend catalog discovery returns `relatedMultiSheetEntityKeys.length > 1` AND the user holds `datatransfer.migrations.execute`.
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
    DI1 --> Enum["IEnumerable of IEntityDataExchangeProvider"]
    DI2 --> Enum
    DI3 --> Enum
    Enum --> OrchCtor["DataExchangeOrchestrator (_providers Case-Insensitive Dictionary)"]
    Req["GET /api/v1/data-transfer/entities"] --> OrchCtor
    OrchCtor --> Gate{"IRequireFeature + Tenant Module Features + Permissions?"}
    Gate -->|No| Skip["Exclude Entity from Tenant Catalog"]
    Gate -->|Yes| Cluster["ComputeRelatedMultiSheetEntityKeys (ParentEntityKeys DAG + Shared Quotas)"]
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
    Orch->>Bridge: Batch Persist via Scratch Entity BYOK Encrypt (CUSTOM_FIELD_PERSISTENCE_FAILED on err)
    Admin->>Orch: POST /export
    Orch->>Prov: ExportRowsAsync (Core Rows)
    Orch->>Bridge: GetExportValuesBatchAsync (BYOK Decrypt if canViewSensitive else '[REDACTED]')
    Bridge-->>Orch: Append cf:* Strings Safely Across All 10 Value Columns
```

### Diagram 4: Single-Sheet Import Sequence

```mermaid
sequenceDiagram
    actor User
    participant Studio as DataExchangeStudioOverlay
    participant API as DataTransferController
    participant Sec as OwaspValidator & StreamEngine
    participant Orch as DataExchangeOrchestrator
    participant BG as Background Worker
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
            BG->>Prov: Commit 250-Row Chunks + Update Job Progress
        end
    end
```

### Diagram 5: Multi-Sheet Migration Sequence

```mermaid
sequenceDiagram
    participant User
    participant API as DataTransferController
    participant Top as TryTopologicalSortSheets (Fail-Fast)
    participant Orch as DataExchangeOrchestrator
    participant Map as ExternalLegacyKeyMap Table
    participant Prov as Parent & Child Providers

    User->>API: GET /template?entityKey=crm.lead&multiSheet=true
    API-->>User: Multi-Tab .xlsx + 'Field Guide' + Hidden '_scripe_meta' (SHA-256)
    User->>API: POST /inspect & /import (isMultiSheet=true)
    API->>Top: Topological Sort over ParentEntityKeys (Rejects Cycles/Missing Parents)
    Top-->>Orch: Ordered Sheets (e.g. Account -> Lead -> Contact -> Opportunity)
    loop For Each Sheet in Topological Order (250-Row Chunks)
        Orch->>Map: FilterInsertExternalKeyConflictsAsync (Pre-Commit Conflict Guard)
        Orch->>Prov: ExecuteChunkAsync (Chunks of 250 Rows)
        Prov-->>Orch: Outcomes (Created InternalEntityId OR Failed Parent ExternalKey)
        Orch->>Map: PersistChunkExternalLegacyKeyMapsAsync (Immediately Per Chunk)
        Note over Orch: Failed Parent ExternalKey -> Child Rows Cascade-Rejected (_CascadeParentRef)
    end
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
    Orch->>Bridge: GetExportValuesBatchAsync (BYOK Decrypt if canViewSensitive else '[REDACTED]')
    Orch->>Out: Format Cells ('@' NumberFormatId 49 for XLSX / Neutralize + Bidi Strip for CSV)
    Out-->>User: Binary Download Stream or 24h Blob URL (/jobs/{id}/download/export)
```

### Diagram 7: Database Ownership & Persistence

```mermaid
flowchart LR
    subgraph DT["DataTransfer Schema (Isolated Module Ownership)"]
        Jobs["DataTransferJob (Status, Counters, ActorSnapshot, 24h ExpiresAtUtc)"]
        Presets["SavedMappingPreset (TenantId, EntityKey, JSON Mappings, IsDefault)"]
        Legacy["ExternalLegacyKeyMap (Unique Index: TenantId + EntityKey + ExternalKey)"]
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

### Diagram 8: Background Job Execution, Cancellation & Orphan Recovery

```mermaid
stateDiagram-v2
    [*] --> Queued: Async import or export job created
    Queued --> Running: ImmediateWorker registers CancellationToken & runs
    Running --> Completed: All chunks committed and zero rejections
    Running --> CompletedWithErrors: Valid chunks committed and rejected xlsx written
    Running --> Failed: Unhandled chunk error or validation block
    Queued --> Cancelled: CancelJobAsync (Releases all distinct quota leases)
    Running --> Cancelled: Concurrency-guarded cancellation signal applied
    Running --> OrphanReaper: Crash/Restart leaves job > 10m & !IsJobActive
    OrphanReaper --> Failed: RecoverOrphanedRunningJobsAsync fails & releases leases
    CompletedWithErrors --> [*]: Download rejected xlsx and re-upload offline
```

---

## 5. Dynamic vs. Hardcoded Audit

The table below separates what genuinely adapts dynamically at runtime from what requires C# compilation or explicit configuration.

| Dimension | Mechanism Used | Classification | Evidence / Exact Behavior |
|---|---|---|---|
| **Core Entity Catalog** | `IEnumerable<IEntityDataExchangeProvider>` in ASP.NET DI | **Compiled / DI-Registered** | Adding a provider requires C# implementation + `AddScoped` + API restart; no DB entity catalog table exists. |
| **Core Columns & Natural Keys** | Hardcoded inside each provider's descriptor & `ExecuteChunkAsync` | **Compiled / Hardcoded per Provider** | All `10` providers implement `IEntityDataExchangeProvider` with SQL batch lookup helpers (`EfCoreEntityDataExchangeProviderBase` refactored in Slice 8 for future adoption). |
| **Tenant Custom Fields (`cf:*`) & Dropdowns** | `CustomFields` DB + `ICustomFieldBatchDataExchangeBridge` | **Truly Dynamic (Runtime DB / Per-Tenant)** | Newly created Custom Fields and `OptionSet` dropdowns appear automatically on next descriptor/template/export without code changes or restart. |
| **Entitlements & Permissions Filtering** | `IRequireFeature` on all Commands & Queries + RBAC/PBAC | **Truly Dynamic (Runtime Tenant Scope)** | Disabled modules or missing permissions hide catalog entities dynamically per tenant/user and enforce fail-closed API checks. |
| **Mapping Presets & Defaults** | `SavedMappingPreset` table (`TenantId`, `EntityKey`, `Mappings` JSON) | **Truly Dynamic (User/Tenant Persisted)** | Tenants create, rename, set default, and apply saved mapping profiles via UI/API with drift detection warnings. |
| **Normalization & Transform Rules** | `SpreadsheetValueNormalizer` (`10` offset / `52` wall-clock date formats, `16` currency tokens, `17` transform switches) | **Compiled Engine + Per-Column Runtime Config** | Engine rules are compiled in `Core.Application`; users dynamically toggle switches (`DataExchangeTransformRule`) per mapped column. |
| **Multi-Sheet Cluster Grouping** | `CatalogDiscovery.ComputeRelatedMultiSheetEntityKeys` | **Truly Dynamic Graph Traversal** | Groups strictly by `ParentEntityKeys` DAG edges and shared quota keys (no `sameModule` heuristic; `useLeadsCrudConfig.tsx` override removed). |
| **Entity Display Names (Admin Jobs/Presets)** | `registerEntityDisplayNames` fed by runtime catalog | **Truly Dynamic Runtime Registry** | Populated dynamically from the live backend catalog response; static `KNOWN_ENTITY_NAMES_*` and stale `"party.relationship"` removed. |
| **Quotas & Slot Reservation** | `QuotaFeatureKey` + `QuotaResourceTypes.*` (`6` entities) | **Truly Dynamic + Atomic Lease Protection** | Numeric quota limits resolve dynamically per tenant Edition, and all `6` quota-bound entities enforce atomic 2h CAS leases + fail-closed counter provisioning. |
| **Frontend View Auto-Discovery** | `GenericCrudView` `entityTypeKey` + live catalog check | **Dynamic Catalog Gating** | `35` frontend configs declare `entityTypeKey`; `useDataExchangeToolbarViewModel` queries the live catalog first so only the `10` backend-backed entities render buttons. |
| **Security Policies (`HardDenied` Lists)** | `DataExchangeSecurityPolicy` + `IRestrictedFieldsResolver` | **Mixed (Compiled Guard + Dynamic FLS)** | `35` hard-denied, `5` import-denied, and `12` substring blocks are compile-time constants; FLS & BYOK decrypt/redaction resolve dynamically per user/tenant. |

---

## 6. Enterprise Architecture Assessment & Remediation Status (`2026-11-15`)

### Overall Enterprise Architecture Assessment

- **Architectural Strengths:**
  - Clean modular isolation: `DataTransfer` never takes direct EF Core dependencies on owning module tables, communicating cleanly through `IEntityDataExchangeProvider` and `ICustomFieldBatchDataExchangeBridge`.
  - Symmetric pipeline governance: Both Commands and all `8` Queries enforce `IRequireFeature`, template/artifact downloads enforce fail-closed feature/permission checks, and all `6` quota-bound providers enforce atomic CAS reservations.
  - Strong defense-in-depth on file I/O: OWASP magic bytes, ZIP-bomb caps, macro rejection, XML DTD prohibition, bidi stripping, CSV formula neutralization, OpenXML `@` Text formatting, SHA-256 `_scripe_meta` drift detection, and detached scratch BYOK encryption + safe decryption.
  - Thoughtful DX/UX ergonomics: 17-flag non-destructive normalizer (`Arabic-Indic` digits, EU/US separators, multi-locale dates, scientific-notation guards), 250-row chunked commits with per-chunk `ExternalLegacyKeyMap` writes, offline Rejected `.xlsx` round-trip (`IsDiagnosticHeader`), `BulkAuditScope`, and full-screen isolated React Studio with exit confirmation and toast morphing.

### Audit Findings Remediated in Enterprise Hardening (Slices 1–8)

1. **Slice 1 — Confidential Custom Fields BYOK Decryption & Scratch Staging (FIXED):**
   - Import commit writes sensitive fields onto detached scratch entities before mutating tracked EF rows (`CUSTOM_FIELD_PERSISTENCE_FAILED` on encryption failure); authorized export resolves tenant BYOK keys under `try/catch`, preserves all `10` typed columns, and fails closed to `"[REDACTED]"`.
2. **Slice 2 — Atomic Relational Quotas & Fail-Closed Provisioning (FIXED):**
   - Extended `QuotaResourceTypes.*` across all `6` quota-bound providers (`CrmLead`, `CrmOpportunity`, `PartyPerson`/`PartyOrganization`, `User`, `Admin`), added `EnsureQuotaCounterAndGetUsageAsync(..., failClosedOnFiniteError: true)` (`DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`), CAS SQL `ExecuteUpdate`, and multi-sheet lease cancellation/reconciliation.
3. **Slice 3 — Orphan Running-Job Reaper & Cancellation Guards (FIXED):**
   - Added `IDataTransferCancellationRegistry` on `DataTransferImmediateWorker`, concurrency-guarded `TrySaveJobMutationAsync` (`expectedPreMutationStatus`, `verifyReloadedState`), and `RecoverOrphanedRunningJobsAsync` (`> 10 min` cutoff) failing stale `Running` jobs and releasing leases.
4. **Slice 4 — Multi-Sheet DAG, Cycle Fail-Fast & Per-Chunk Legacy Key Persistence (FIXED):**
   - Removed `sameModule` heuristic from `ComputeRelatedMultiSheetEntityKeys`, enforced fail-fast `TryTopologicalSortSheets`, persisted `ExternalLegacyKeyMap` per 250-row chunk, added pre-commit `FilterInsertExternalKeyConflictsAsync` (`EXTERNAL_KEY_CONFLICT`), and created pure EF Core unique index migrations (`AddUniqueExternalLegacyKeyMapIndex` across `SqlServer`, `Oracle`, `PostgreSql`).
5. **Slice 5 — Dynamic Frontend Catalog Discovery & Unbacked View Gating (FIXED):**
   - Removed hardcoded `KNOWN_ENTITY_NAMES_*` and `useLeadsCrudConfig.tsx` `multiSheetEntityKeys` overrides; updated `useDataExchangeToolbarViewModel` to check `repo.listEntities` first so the `25` unbacked `entityTypeKey` views stay cleanly hidden without 404s.
6. **Slice 6 — Symmetric Query Feature Gates & Fail-Closed Artifacts (FIXED):**
   - Applied `IRequireFeature` across all `8` queries in `DataTransferQueries.cs` and fail-closed permission/feature verification inside `GenerateTemplateAsync` and `DownloadArtifactAsync`.
7. **Slice 7 — SHA-256 Schema Fingerprinting & Structured Warnings UI (FIXED):**
   - Added SHA-256 `SchemaFingerprint` inside `_scripe_meta`, structured `SchemaWarnings` (`TEMPLATE_FINGERPRINT_DRIFT`, `PRESET_*`) on `InspectUploadAsync`, and `SchemaWarningsBanner.tsx` in Studio Upload Step.
8. **Slice 8 — Core `EfCoreEntityDataExchangeProviderBase` Refactoring (FIXED):**
   - Replaced N+1 lookups and max-row truncation with `500`-row keyset streaming `(CreatedAt DESC, Id ASC)`, `500`-ID preloading, `.IgnoreQueryFilters()`, and per-row fallback hooks.

### Verified Test Coverage & Remaining Gaps

#### Executed & Observed Passing Suites (Zero Failures in Data Exchange Scope)
- **Backend [`DataTransfer.Application.Tests`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj)** (run with `--no-restore -p:BuildProjectReferences=false -m:1` because upstream unrelated `Identity.Application`/`Venue.Application` WIP fails full solution build): **`189` passed / `189` total (`0` failed, `0` skipped, `23 s`)**, including all `21` hardening `[Fact]` methods in [`EnterpriseHardeningSlicesTests.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/DataTransfer.Application.Tests/EnterpriseHardeningSlicesTests.cs).
- **Backend [`Entitlements.Application.Tests`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj)** (`--filter "FullyQualifiedName~Quota" -p:BuildProjectReferences=false`): **`64` passed / `64` total (`0` failed, `0` skipped, `10 s`)**.
- **Frontend Vitest (`src/core/data-exchange`, `src/modules/admin/data-transfer`, `src/core/crud/components/generic-crud-view.phasec.test.tsx`):** **`97` passed / `97` total across `20` test files (`0` failed, `0` skipped, `108.99s`)**.
- **Docs Portal Build (`scripe build docs`):** **Exited `0` (`36.42s`, `0` Errors, `0` Warnings)**.
- **Architecture Checks:** `scripe arch-check --target frontend` **exited `0`** (`93/100`, `admin/data-transfer` scored **`100`** with `0` errors); `scripe arch-check --target backend` scored `DataTransfer` **`90`** with **`0` Errors** (`25` total errors confined exclusively to `Identity` [19] and `Venue` [6]).

#### Remaining Open Items & Verification Scope Boundaries
- **EF Core InMemory in Automated Suites:** [`DataTransfer.Application.Tests.csproj`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj) uses `Microsoft.EntityFrameworkCore.InMemory`, so relational index enforcement, cross-schema SQL DDL, and SQL Server/Oracle/PostgreSQL `ExecuteUpdate` CAS locking require live relational DB execution for final end-to-end SQL proof (unit tests verify LINQ CAS logic and EF model unique index metadata).
- **Host `API.csproj` & Frontend Global Build Blockers (External Unrelated WIP):** `SCRIPE-Backend/src/Host/API/API.csproj` currently fails build (`130` CS errors: `120` in `Venue.Application`, `10` in `Identity.Application`), blocking `:5035` live API startup and post-hardening live Playwright E2E until repaired. Similarly, `SCRIPE-Frontend` `tsc --noEmit` / `next build` fails solely on external WIP in `src/modules/shared/auth/password-reset/src/presentation/views/ResetPasswordView.tsx` (`0` Data Exchange errors).
- **25 Unbacked Frontend `entityTypeKey` Views:** `35` frontend configs declare `entityTypeKey`; `10` have backend providers and `25` backlog entities remain cleanly hidden from toolbars via catalog lookup until their module providers are implemented.
- **P3 Cleanup Items:** [`AdminDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs#L91) and [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L62) still rely on ambient tenant query filters on usage count queries, and current `10` production providers directly implement `IEntityDataExchangeProvider` rather than inheriting the Slice 8-refactored `EfCoreEntityDataExchangeProviderBase`.

---

## 7. Hardening History & Future Backlog

All **P0** and **P1** items from the initial `2026-11-14` as-built audit (`Confidential` BYOK decryption, `sameModule` over-grouping, fail-fast topological DAG, per-chunk `ExternalLegacyKeyMap` + unique index, symmetric `IRequireFeature` across queries, atomic quotas across all `6` quota-bound entities, orphan `Running` job recovery, SHA-256 `_scripe_meta` drift check, and dynamic frontend catalog/display-name discovery) plus `EfCoreEntityDataExchangeProviderBase` refactoring were **completed on `2026-11-15`**. For full file-by-file change logs, test outputs, and residual risk details, see [`ENTERPRISE_HARDENING_IMPLEMENTATION_REPORT.md`](file:///d:/01_PROJECTS/SCRIPE/docs/data-exchange/ENTERPRISE_HARDENING_IMPLEMENTATION_REPORT.md), [`ENTERPRISE_HARDENING_TEST_EVIDENCE.md`](file:///d:/01_PROJECTS/SCRIPE/docs/data-exchange/ENTERPRISE_HARDENING_TEST_EVIDENCE.md), and [`ENTERPRISE_HARDENING_REMAINING_RISKS.md`](file:///d:/01_PROJECTS/SCRIPE/docs/data-exchange/ENTERPRISE_HARDENING_REMAINING_RISKS.md).

### Open P3 & Deferred Backlog
- **Backend Providers for `25` Backlog `entityTypeKey` Entities** (`hrms.*`, `entitlements.*`, `compliance.*`, `integrations.*`, `facilityoperations.*`, extra `party.*`, `communication.message-template`, `identity.user-group`, `workmanagement.work-item`).
- **Explicit `.IgnoreQueryFilters()` Alignment** on [`AdminDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs#L91) and [`PartyContactPointDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs#L62) for uniformity with the other providers.
- **Server-Side Interactive Retry (`POST jobs/{jobId}/retry-rejected`)** for re-running minor edits without re-uploading `.xlsx`.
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
# Backend Data Exchange suite (observed: 189 / 189 passing in 23s)
dotnet test SCRIPE-Backend/tests/DataTransfer.Application.Tests/DataTransfer.Application.Tests.csproj --no-restore -p:BuildProjectReferences=false -m:1

# Backend Entitlements Quota slice (observed: 64 / 64 passing in 10s)
dotnet test SCRIPE-Backend/tests/Entitlements.Application.Tests/Entitlements.Application.Tests.csproj --no-restore -p:BuildProjectReferences=false -m:1 --filter "FullyQualifiedName~Quota"

# Frontend Data Exchange + Admin Data Transfer + GenericCrudView Phase C Vitest (observed: 20 files, 97 / 97 passing)
pnpm --dir SCRIPE-Frontend exec vitest run src/core/data-exchange src/modules/admin/data-transfer src/core/crud/components/generic-crud-view.phasec.test.tsx --maxConcurrency=1

# Platform architecture & docs builds
node SCRIPE-Dev-Tools/scripe.js build docs
node SCRIPE-Dev-Tools/scripe.js arch-check --target frontend
node SCRIPE-Dev-Tools/scripe.js arch-check --target backend
```

### Standard Error & Diagnostic Reference
| Code / Header | Where Emitted | Meaning |
|---|---|---|
| `422 DataTransfer.TenantRequired` | API Tenant Guard | Platform admin must select a tenant context before opening Data Exchange. |
| `DATA_TRANSFER_QUOTA_PROVISIONING_FAILED` | `EnsureImportGateAsync` | Finite quota counter provisioning failed; fails closed rather than bypassing limits. |
| `EXTERNAL_KEY_CONFLICT` | `FilterInsertExternalKeyConflictsAsync` | Insert-mode `ExternalKey` already maps to a different entity in `ExternalLegacyKeyMap`. |
| `CUSTOM_FIELD_PERSISTENCE_FAILED` | `CustomFieldBatchDataExchangeBridge` | Detached scratch BYOK encryption or custom-field batch persistence failed before mutating tracked rows. |
| `TEMPLATE_FINGERPRINT_DRIFT` | `InspectUploadAsync` (`SchemaWarnings`) | Uploaded `.xlsx` `_scripe_meta` SHA-256 `SchemaFingerprint` differs from current live entity schema. |
| `REQUIRED_FIELD` / `INVALID_ENUM` / `INVALID_EMAIL` / `INVALID_PHONE` | `ValidateRowAsync` / `ExecuteChunkAsync` | Domain or format failure after `SpreadsheetValueNormalizer` pass. |
| `DUPLICATE_NATURAL_KEY` | `ExecuteChunkAsync` (`Insert`) | Record already exists for natural key (`Email`, `Username`, `OrganizationNameEn`, `Title`, `LegalName`, `(PartyId, Type, NormalizedValue)`). |
| `RECORD_NOT_FOUND` | `ExecuteChunkAsync` (`Update`) | Target record not found by natural key or ID in `Update` mode. |
| `LOOKUP_NOT_FOUND` | Child Provider `ExecuteChunkAsync` | Parent reference missing from `ExternalLegacyKeyMap`, in-job cache, and SQL natural lookup. |
| `SCIENTIFIC_NOTATION_CORRUPTION` | Phone validator | Detects Excel `1.23E+11`-mangled phone values before persisting corrupt strings. |
| `_RowNumber`, `_ErrorCode`, `_ErrorColumn`, `_ErrorMessage`, `_CascadeParentRef` | Rejected `.xlsx` workbook | Diagnostic columns prepended on export; automatically skipped (`IsDiagnosticHeader`) on re-upload. |
