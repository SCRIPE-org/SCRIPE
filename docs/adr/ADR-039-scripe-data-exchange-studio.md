# ADR-039: SCRIPE Data Exchange Studio — 3-Project DataTransfer Module, Cross-Module Contract Boundary, Security Controls & Dual-Mode Persistence

- **Status:** Accepted *(Cataloged as **ADR-041** in [`./INDEX.md`](./INDEX.md); Extended by [`./ADR-049-unified-data-exchange-reporting-and-document-generation.md`](./ADR-049-unified-data-exchange-reporting-and-document-generation.md))*
- **Date:** 2026-11-13
- **Deciders:** SCRIPE Platform Architecture Board
- **Modules Affected:** `Core.Application`, `Core.Infrastructure`, `DataTransfer` (`Domain`, `Application`, `Infrastructure`), `CRM`, `PartyKernel`, `Identity`, `CustomFields`, `Entitlements`, `Host/API`

> **Cross-Reference Note (`2026-12-11`):** This historical specification retains its original filename alias for link stability and is extended by **`ADR-049`**, which establishes the 3-slice `DataTransfer` topology (`DataExchange`, `Reporting`, `Governance`), stateless `Core.Infrastructure/Documents` (`IDocumentRenderEngine`), `IDocumentGenerationService` vs. `IReportDatasetProvider`, multi-tenant white-label branding (`DocumentBrandContextResolver`), phone vs. CSV formula neutralization, and enforcement rules `BE-046`–`BE-049` / `FE-038`.

---

## 1. Context

Enterprise sports clubs, academies, and commercial operations migrating onto SCRIPE require deterministic, auditable, bilingual (EN/AR) bulk data exchange across sovereign bounded contexts (`CRM`, `PartyKernel`, `Identity`) using `.xlsx`, `.csv`, and `.tsv` workbooks.

Without a unified architectural boundary, per-module ad-hoc spreadsheet endpoints create severe enterprise risks:
1. **Clean Architecture & Coupling Violations:** Direct cross-module `DbContext` references or physical foreign keys between bounded contexts break SCRIPE's Dual-Mode Persistence (`Single` shared DB with isolated schemas vs. `Multi` independent physical databases).
2. **Spreadsheet Attack Surface (OWASP):** Polyglot uploads, ZIP bombs, XXE payloads inside OpenXML entries, VBA macros (`.xlsm`), CSV/Excel formula injection (`=`, `+`, `-`, `@`, control prefixes), and Unicode BiDi spoofing (`U+202A..U+202E`, `U+2066..U+2069`).
3. **Silent Data Corruption:** Implicit spreadsheet coercions (ASCII character-code sums, scientific notation corrupting phone numbers and national IDs, locale-ambiguous decimals/dates, Eastern Arabic-Indic numerals `٠..٩` / `۰..۹`, and redacted sentinel values `••••••` / `***` overwriting live data).
4. **Commercial Entitlement & Quota Bypass:** Bulk imports bypassing per-edition feature flags, PBAC permissions, Field-Level Security (FLS), or hard tenant resource quotas (`Admins`, `Users`, `CRM.MaxLeads`, `CRM.MaxOpportunities`).
5. **Relational Multi-Sheet Ordering & Recovery:** Relational migrations (e.g., `PartyOrganization -> CrmAccount -> CrmContact -> CrmOpportunity`) failing mid-flight without parent-before-child ordering, orphan deferral, or a self-healing Rejected Workbook loop.

---

## 2. Decision

### 2.1 Clean Architecture 3-Project `DataTransfer` Module & `Core.Application.DataExchange` Contract Boundary

We introduce a dedicated sovereign backend module **`DataTransfer`** paired with zero-dependency provider abstractions in **`Core.Application.DataExchange`**:

```
SCRIPE-Backend/src/
├── Core/
│   ├── Core.Application/DataExchange/
│   │   ├── DataExchangeContracts.cs              # IEntityDataExchangeProvider, descriptors, payloads, security policy
│   │   ├── SpreadsheetStreamingContracts.cs      # ISpreadsheetStreamEngine, template/export/rejected workbook specs
│   │   ├── ICustomFieldBatchDataExchangeBridge.cs# Cross-module CustomFields validation & batch-patch port
│   │   ├── SpreadsheetValueNormalizer.cs         # Strict bilingual numeral/decimal/date/bool & sentinel normalizer
│   │   ├── CsvFormulaGuard.cs                    # OWASP CSV/Excel formula neutralization
│   │   ├── DataExchangeAmbientContext.cs         # AsyncLocal background actor restoration & BulkAuditScope
│   │   └── DeterministicGuid.cs                  # RFC 4122 v5 deterministic GUID derivation
│   └── Core.Infrastructure/DataExchange/
│       ├── OwaspSpreadsheetSecurityValidator.cs  # Magic-byte, ZIP-bomb, XXE, macro & entry-count validator
│       └── SpreadsheetStreamEngine.cs            # ClosedXML + streaming CSV/TSV reader & workbook writer
└── Modules/
    ├── DataTransfer/
    │   ├── DataTransfer.Domain/                  # Pure entities (AuditableEntity<Guid>, ITenantAwareEntity); 0 external deps
    │   ├── DataTransfer.Application/             # AstraFlow CQRS Commands, Queries, Result<T> Handlers, Validators, DTOs
    │   └── DataTransfer.Infrastructure/          # DataTransferDbContext ("datatransfer" schema), Orchestrator, Jobs, Providers
    ├── CRM/CRM.Infrastructure/DataExchange/      # 5 providers: crm.lead, crm.account, crm.contact, crm.opportunity, crm.activity
    ├── PartyKernel/PartyKernel.Infrastructure/DataExchange/ # 3 providers: party.person, party.organization, party.contact-point
    └── Identity/Identity.Infrastructure/DataExchange/       # 2 providers: identity.admin, identity.user
```

Key boundary invariants:
- **`DataTransfer.Domain` Purity:** References only `Core.Domain`. Zero external NuGet or infrastructure dependencies. All entities (`DataTransferJob`, `SavedMappingPreset`, `ExternalLegacyKeyMap`) inherit `AuditableEntity<Guid>` and implement `ITenantAwareEntity`.
- **Zero Cross-Module `DbContext` Coupling:** `DataTransfer` never references `CRMDbContext`, `PartyKernelDbContext`, `IdentityDbContext`, or `CustomFieldsDbContext`. Domain modules self-register `IEntityDataExchangeProvider`, `IEntityLookupProvider`, and `ICustomFieldBatchDataExchangeBridge` implementations in DI.
- **AstraFlow CQRS & `Result<T>` Pipeline:** `DataTransferController` dispatches exclusively through `AstraFlow.Mediator` (`ISender`) to typed `ICommand<T>` / `IQuery<Result<T>>` handlers validated by `FluentValidation` in the mediator pipeline. Expected validation, entitlement, quota, and not-found errors return `Result<T>` failures—never business exceptions.

### 2.2 Dual-Mode Multi-Database Persistence (`datatransfer` Schema Isolation)

`DataTransferDbContext` inherits `BaseDbContext` and registers multi-provider derived contexts (`SqlServerDataTransferDbContext`, `PostgreSqlDataTransferDbContext`, `OracleDataTransferDbContext`) via `AddModuleMultiProviderDatabase`:
- **Schema Isolation:** All tables reside strictly in the `"datatransfer"` schema (`datatransfer.data_transfer_jobs`, `datatransfer.saved_mapping_presets`, `datatransfer.external_legacy_key_maps`) alongside dedicated per-schema Outbox and Inbox tables (`datatransfer.outbox_messages`, `datatransfer.inbox_messages`).
- **Dual-Mode Compatibility:** Operates identically in **Mode 1 (Single Database)** with isolated schemas and **Mode 2 (Multi Database)** where `Database:Modules:DataTransfer:ConnectionString` targets an independent database instance.
- **Zero Cross-Module Physical Foreign Keys:** `ExternalLegacyKeyMap.InternalEntityId` stores a logical `Guid` resolved per `(TenantId, EntityKey, ExternalKey)` with a unique composite index and zero cross-schema foreign keys.
- **Multi-Tenant Query Filters:** Global EF Core query filters enforce `TenantId == EffectiveTenantId` and soft-delete (`!IsDeleted`) on every query.

### 2.3 Defense-in-Depth Security & Governance Controls

1. **OWASP Upload & Output Hardening (`OwaspSpreadsheetSecurityValidator` & `CsvFormulaGuard`):**
   - Rejects files exceeding 25 MB (`26,214,400` bytes), `.xlsm` / `vbaProject.bin` macro archives, polyglot magic-byte mismatches (`PK\x03\x04` required for `.xlsx`; binary/OLE/MZ/PDF signatures blocked on `.csv`/`.tsv`), ZIP compression ratios `> 80:1`, uncompressed archive payloads `> 100 MB`, archive entry counts `> 2,500`, and XML `<!DOCTYPE` / `<!ENTITY` declarations (`DtdProcessing.Prohibit`, `XmlResolver = null`).
   - Neutralizes dangerous leading formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, even after leading whitespace) on every exported cell, template sample cell, and rejected workbook cell, and strips Unicode BiDi override characters (`U+202A..U+202E`, `U+2066..U+2069`).
   - Sets `X-Content-Type-Options: nosniff` on all binary downloads.
2. **Dual Feature Gate & Compound PBAC Authorization:**
   - Every operation requires **both** the platform `DataTransfer.*` feature (`DataTransfer.Access`, `DataTransfer.Import`, `DataTransfer.Export`, `DataTransfer.MultiSheetMigration`) **and** the target module's feature gate (e.g., `CRM.Enabled`, `CRM.BulkImportExport`).
   - Every operation enforces compound caller permissions: `datatransfer.jobs.*` + entity import/export permission + mode-specific write permission (`RequiredCreatePermission` for `Insert`, `RequiredUpdatePermission` for `Update`, **both** for `Upsert`).
3. **Field-Level Security (FLS), System `Id` Lock & Masked Sentinel Guard:**
   - `IRestrictedFieldsResolver` strips restricted fields from descriptors/mappings (`UNKNOWN_COLUMN`) and nulls restricted cells during export (`FieldLevelSecurityKeys.SelfEnforced = true`).
   - Primary key `Id` is force-locked (`IsAutoGenerated = true`, `IsMappable = false`, `Direction = SystemGenerated`) on every entity descriptor; attempts to map `Id` fail with `UNMAPPABLE_SYSTEM_COLUMN`.
   - Masked sentinel literals (`••••••`, `***`, `[REDACTED]`, etc.) are rejected on import (`MASKED_SENTINEL`) so redacted exports can never overwrite live database fields.
4. **Sovereign Entity & Secret Exclusions:**
   - `Tenants`, webhooks, API keys, SSO/IdP secrets, TOTP secrets, backup codes, token hashes, and password hashes (`Password`, `PasswordHash`, `IsSuperAdmin`, `IsProtected`, `IsSystem`, `TenantId`) are hard-blocked by `DataExchangeSecurityPolicy` and `IdentityDataExchangeHelpers.BlockedSensitiveColumnNames`.
5. **Ephemeral Identity Onboarding Modes:**
   - `StagedPendingInvite` (default): 64-byte CSPRNG unusable password + 24-hour SHA-256 hashed setup token; zero emails sent during import.
   - `ThrottledActivationEmails`: post-commit throttled activation emails (`AccountSetup` template) without persisting plaintext credentials.
   - `OneTimeAutoPassword`: restricted to synchronous imports of `<= 100` rows; generates 16-character CSPRNG credentials in memory only (`[property: AstraSensitive]`), marks `ExecuteDataExchangeImportCommand` with `IContainsSecretsInResponse` (`IsResponseCacheable = false`) so credentials are never cached in idempotency stores, and never logs or persists plaintext passwords.

### 2.4 Core Execution Semantics

- **Strict Bilingual Normalization:** `SpreadsheetValueNormalizer` normalizes Eastern Arabic-Indic (`\u0660..\u0669`) and Extended Arabic-Indic (`\u06F0..\u06F9`) digits via deterministic codepoint arithmetic, rejects scientific notation and locale-ambiguous numbers, and parses bilingual booleans (`نعم`/`لا`, `صح`/`خطأ`, `true`/`false`, `1`/`0`). Zero ASCII character-code coercions exist.
- **Hard Pre-Flight Quota Guard & Per-Resource Lease Reconciliation:** Dry-run and import execution compute net new inserts (excluding existing natural/external key updates), verify `IQuotaCounterService` and `IFeatureChecker` limits before any write, acquire a 2-hour reservation lease scoped to the exact quota-governed entity sheet(s), and reconcile the lease against confirmed created rows for that quota resource upon completion (or `0` on failure).
- **Topological Multi-Sheet DAG, 2-Pass Self-FK & Self-Healing Rejected Workbooks:** `TopologicalSortSheets` orders parent sheets ahead of dependent child sheets. Failed parent keys cascade `PARENT_ROW_FAILED` (`_CascadeParentRef`) to dependent child rows. Valid chunks (250 rows) commit while rejected rows are written to `rejected/{tenantId}/{jobId}.xlsx` with `_RowNumber`, `_ErrorCode`, `_ErrorColumn`, `_ErrorMessage`, and `_CascadeParentRef`; all `_`-prefixed diagnostic columns are automatically ignored on re-upload.
- **Synchronous vs. Queued Execution & TTL Cleanup:** Payloads `<= 250` rows (`<= 100` for `OneTimeAutoPassword`) execute inline; larger workloads queue for `DataTransferJobProcessorJob` (restoring captured actor/tenant context via `DataExchangeAmbientContext`), while `DataTransferArtifactCleanupJob` purges expired staging and artifact blobs after 24 hours.

---

## 3. Consequences

### Positive
- **Zero Boundary Leakage:** Adding Data Exchange support for future modules (e.g., `Venue`, `Hrms`, `Finance`) requires only implementing `IEntityDataExchangeProvider` in that module's `Infrastructure` project with zero changes to `DataTransfer`.
- **Operational Safety:** Pre-flight dry-run + per-resource quota reservation prevents partial quota overruns, while 250-row partial commits + re-uploadable Rejected Workbooks eliminate all-or-nothing migration rollbacks.
- **Full Auditability & Compliance:** Bulk imports suppress N-row audit storms via `BulkAuditScope` and record structured `DATA_EXCHANGE_IMPORT` / `DATA_EXCHANGE_EXPORT` security audit events.

### Trade-Offs & Mitigations
- **Staging Blob Storage Footprint:** Uploaded workbooks and rejected artifacts are staged in `IBlobStorage` (`data-exchange` container); mitigated by strict 25 MB upload caps and automated 24-hour TTL cleanup via `DataTransferArtifactCleanupJob`.
- **Two-Pass Self-Referential Updates:** Self-FK columns (e.g., parent hierarchy within one sheet) execute an additional targeted update pass for rows referencing in-sheet peers, trading a small extra chunk query for order-independent user spreadsheets.
