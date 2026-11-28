# SCRIPE Data Exchange Studio — Enterprise Hardening Implementation Report

> **Date:** `2026-11-15`  
> **Scope:** Slices 1–8 Hardening, Dynamic Extensibility, Pure EF Core Migrations, Documentation Sync (`SCRIPE-Docs-Portal` + As-Built Reference), and Multi-Agent Peer Review Sign-Off.  
> **Verdict:** **CONDITIONAL GO** — All Data Exchange backend/frontend/docs slices compile, pass architectural checks, and pass their isolated unit/component suites. Live host API startup (`:5035`) and fresh live Playwright E2E are temporarily blocked by unrelated external uncommitted WIP in `SCRIPE-Backend/src/Host/API/API.csproj`.

---

## 1. Executive Summary

Following the deep-dive As-Built Reference audit (`2026-11-14`), eight engineering hardening slices were implemented and peer-reviewed across backend domain/infrastructure modules, the `CustomFields` BYOK bridge, the `Entitlements` relational quota engine, `DataTransfer` orchestration/jobs, pure EF Core multi-provider migrations, the `SCRIPE-Frontend` Studio & toolbar discovery layer, and `SCRIPE-Docs-Portal`.

Key architectural outcomes:
- Eliminated confidential BYOK ciphertext exposure on authorized exports while protecting tracked EF entities on encryption failures via detached scratch staging.
- Extended atomic relational CAS quota slot leases and fail-closed provisioning across all `6` quota-bound entities (`crm.lead`, `crm.opportunity`, `party.person`, `party.organization`, `identity.admin`, `identity.user`).
- Eliminated `sameModule` multi-sheet cluster leakage (`identity.admin` & `identity.user` remain standalone `[]`), enforced fail-fast topological DAG validation, persisted `ExternalLegacyKeyMap` per 250-row chunk with pre-commit `EXTERNAL_KEY_CONFLICT` guards, and added pure EF Core unique index migrations across SQL Server, Oracle, and PostgreSQL.
- Closed Command vs. Query `IRequireFeature` asymmetry, added SHA-256 `_scripe_meta` drift detection with structured UI warnings, hardened orphan `Running` job crash recovery, refactored `EfCoreEntityDataExchangeProviderBase`, and removed hardcoded frontend display-name dictionaries and cluster overrides.

---

## 2. Hardening Slices Delivered (Slices 1–8)

### Slice 1 — Confidential Custom Fields BYOK Encryption Staging & Authorized Decryption
- **Implementation:** [`CustomFieldBatchDataExchangeBridge.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldBatchDataExchangeBridge.cs#L330-L525)
- **Changes:**
  - Import writes for `Confidential` custom fields stage encryption onto a detached scratch `CustomFieldValue` before mutating tracked EF Core entities (`CUSTOM_FIELD_PERSISTENCE_FAILED` on error).
  - Export hydration (`GetExportValuesBatchAsync`, `L415-L525`) resolves tenant keys inside `try/catch` when `canViewSensitive == true`, decrypts `ValueText`/`ValueLongText` onto decoupled `CustomFieldValue` instances preserving all `10` typed value columns, and fails closed to `"[REDACTED]"` if key lookup or decryption fails.

### Slice 2 — Atomic Relational Quotas & Fail-Closed Provisioning
- **Implementation:**
  - [`QuotaCounterProvisioner.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Services/QuotaCounterProvisioner.cs), [`QuotaCounterService.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Services/QuotaCounterService.cs), [`QuotaCounterRepository.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/QuotaCounterRepository.cs)
  - [`DataExchangeOrchestrator.DescriptorsAndGates.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.DescriptorsAndGates.cs#L280-L381)
  - Providers: [`CrmLeadDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmLeadDataExchangeProvider.cs), [`CrmOpportunityDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmOpportunityDataExchangeProvider.cs), [`PartyPersonDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyPersonDataExchangeProvider.cs), [`PartyOrganizationDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyOrganizationDataExchangeProvider.cs), [`AdminDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs), [`UserDataExchangeProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/UserDataExchangeProvider.cs)
- **Changes:**
  - Mapped `CRM.MaxLeads -> CrmLead`, `CRM.MaxOpportunities -> CrmOpportunity`, `PartyKernel.Parties.MaxPerTenant -> Party`, `Identity.Admins.MaxPerTenant -> Admin`, `Identity.Users.MaxPerTenant -> User` in `QuotaFeatureMap`.
  - Wired guarded SQL `ExecuteUpdate` compare-and-swap (CAS) reservations and fail-closed counter provisioning (`EnsureQuotaCounterAndGetUsageAsync(..., failClosedOnFiniteError: true)` -> `DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`).
  - Added net-new insert estimation (`EstimateNetNewInsertsAsync`) using `ExternalLegacyKeyMaps.IgnoreQueryFilters()` and multi-sheet distinct lease cancellation/release.

### Slice 3 — Orphan Running-Job Recovery & Concurrency-Safe Cancellation
- **Implementation:**
  - [`DataTransferImmediateWorker.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/BackgroundJobs/DataTransferImmediateWorker.cs)
  - [`DataExchangeOrchestrator.JobPersistence.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.JobPersistence.cs)
  - [`DataExchangeOrchestrator.Lifecycle.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.Lifecycle.cs)
- **Changes:**
  - Added `IDataTransferCancellationRegistry` tracking active job `CancellationTokenSource` instances in `_activeTokens`.
  - Added concurrency-guarded `TrySaveJobMutationAsync` (`expectedPreMutationStatus`, `verifyReloadedState`, detaching outbox entries and clearing stale domain events on `DbUpdateConcurrencyException`).
  - Added `RecoverOrphanedRunningJobsAsync` (`> 10 min` cutoff) checking `!_cancellationRegistry.IsJobActive(orphan.Id)` before failing stalled `Running` jobs and releasing reserved quota leases.

### Slice 4 — Strict Multi-Sheet DAG, Cycle Fail-Fast, Per-Chunk Legacy Keys & Unique Index Migrations
- **Implementation:**
  - [`DataExchangeOrchestrator.CatalogDiscovery.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.CatalogDiscovery.cs#L71-L132)
  - [`DataExchangeMappingHelper.Topology.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeMappingHelper.Topology.cs)
  - [`DataExchangeOrchestrator.ExecutionChunkCommit.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.ExecutionChunkCommit.cs)
  - [`ExternalLegacyKeyMapConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Persistence/Configurations/ExternalLegacyKeyMapConfiguration.cs)
- **Changes:**
  - Removed `sameModule` heuristic from `ComputeRelatedMultiSheetEntityKeys`, leaving **CRM 5-sheet DAG** and **PartyKernel 3-sheet cluster** cleanly grouped while `identity.admin` and `identity.user` remain standalone (`[]`).
  - Converted Kahn's topological sort (`TryTopologicalSortSheets`) to fail fast on direct/indirect cycles and missing parent sheets (`@sheet:` error diagnostics).
  - Added pre-commit `FilterInsertExternalKeyConflictsAsync` (`EXTERNAL_KEY_CONFLICT`) before `ExecuteChunkAsync`, per-chunk `ExternalLegacyKeyMap` persistence, intra-workbook duplicate `ExternalKey` / composite natural-key screening, and pure EF Core `AddUniqueExternalLegacyKeyMapIndex` migrations across all three database providers:
    - SQL Server: [`20261114221327_AddUniqueExternalLegacyKeyMapIndex.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Migrations/SqlServer/20261114221327_AddUniqueExternalLegacyKeyMapIndex.cs)
    - Oracle: [`20261114221337_AddUniqueExternalLegacyKeyMapIndex.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Migrations/Oracle/20261114221337_AddUniqueExternalLegacyKeyMapIndex.cs)
    - PostgreSQL: [`20261114221349_AddUniqueExternalLegacyKeyMapIndex.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/Migrations/PostgreSql/20261114221349_AddUniqueExternalLegacyKeyMapIndex.cs)
  - Resolved an unrelated duplicate `[MaxLength(100)]` attribute on [`Permission.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Entities/Permission.cs#L45) that blocked multi-module EF Core design-time model loading during `scripe db migrate` generation.

### Slice 5 — Dynamic Frontend Catalog Discovery & Unbacked View Gating
- **Implementation:**
  - [`useDataExchangeToolbarViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/viewmodels/useDataExchangeToolbarViewModel.ts#L72-L85)
  - [`entity-display-names.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/utils/entity-display-names.ts)
  - [`useLeadsCrudConfig.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsCrudConfig.tsx#L79-L84)
- **Changes:**
  - Checked `repo.listEntities` before querying `getEntityDescriptor(entityKey)`, preventing 404 requests and dead toolbar buttons across the `25` unbacked frontend `entityTypeKey` configs.
  - Replaced hardcoded `KNOWN_ENTITY_NAMES_*` and stale `"party.relationship"` entries with dynamic catalog-fed `registerEntityDisplayNames`.
  - Removed hardcoded `multiSheetEntityKeys` from `useLeadsCrudConfig.tsx`.

### Slice 6 — Symmetric Query Feature Gates & Fail-Closed Templates/Artifacts
- **Implementation:**
  - [`DataTransferQueries.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Application/Queries/DataTransferQueries.cs)
  - `DataExchangeOrchestrator` (`GenerateTemplateAsync`, `DownloadArtifactAsync`)
- **Changes:**
  - Applied `IRequireFeature` across all **8** queries in `DataTransferQueries.cs`.
  - Enforced fail-closed multi-sheet feature and permission checks in `GenerateTemplateAsync` and `DownloadArtifactAsync`.

### Slice 7 — SHA-256 Schema Fingerprinting & Structured Schema Warnings UI
- **Implementation:**
  - [`SpreadsheetStreamEngine.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/SpreadsheetStreamEngine.cs)
  - [`SchemaWarningsBanner.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/components/studio/SchemaWarningsBanner.tsx) & [`StudioUploadStep.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/data-exchange/presentation/components/studio/StudioUploadStep.tsx)
- **Changes:**
  - Embedded deterministic SHA-256 `SchemaFingerprint` into VeryHidden `_scripe_meta`.
  - Emitted structured `DataExchangeSchemaWarningDto` (`TEMPLATE_FINGERPRINT_DRIFT`, `PRESET_MISSING_HEADERS`, `PRESET_STALE_TARGET_FIELDS`, `PRESET_REQUIRED_TARGET_UNMAPPED`) on `InspectUploadAsync` with zero raw secrets/hashes exposed, rendered cleanly in `SchemaWarningsBanner.tsx`.

### Slice 8 — Core `EfCoreEntityDataExchangeProviderBase` Refactoring
- **Implementation:** [`EfCoreEntityDataExchangeProviderBase.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DataExchange/EfCoreEntityDataExchangeProviderBase.cs) & [`DataExchangeContracts.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/DataExchange/DataExchangeContracts.cs)
- **Changes:**
  - Replaced N+1 queries and max-row truncation with `500`-row keyset streaming over `(CreatedAt DESC, Id ASC)`, `500`-ID `PreloadExistingEntitiesAsync` batching, virtual natural-key lookup hooks, `.IgnoreQueryFilters()` + `Where(e => !e.IsDeleted)`, and per-row exception fallback.

---

## 3. Documentation & Docs Portal Sync

Updated all Data Exchange documentation and all 7 UI locales in `SCRIPE-Docs-Portal` to reflect post-hardening reality:
- [`data-transfer-overview.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Docs-Portal/src/data/content/modules/data-transfer/data-transfer-overview.ts) — Fixed provider example (`UserDataExchangeProvider`), marked `identity.admin`/`identity.user` as standalone, documented SHA-256 drift checks, fail-closed 6-entity quotas, per-chunk `ExternalLegacyKeyMap` unique index, query feature gates, and BYOK protection.
- [`data-transfer-api.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Docs-Portal/src/data/content/api-reference/data-transfer-api.ts) — Added `IRequireFeature` query note, `SchemaWarnings` field note, and new error codes (`DataTransfer.InvalidArtifactKind`, `DATA_TRANSFER_QUOTA_PROVISIONING_FAILED`, `EXTERNAL_KEY_CONFLICT`, `CUSTOM_FIELD_PERSISTENCE_FAILED`, `TEMPLATE_FINGERPRINT_DRIFT`).
- [`data-exchange-studio.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Docs-Portal/src/data/content/commercial/data-exchange-studio.ts) & [`archify-catalog.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Docs-Portal/src/data/archify-catalog.ts).
- All 7 localized Data Exchange portal dictionaries under `SCRIPE-Docs-Portal/src/locales/pages/data-transfer/` (`en.ts`, `ar.ts`, `de.ts`, `es.ts`, `fr.ts`, `ru.ts`, `zh.ts`).
- [`data-exchange-studio-as-built-reference.md`](file:///d:/01_PROJECTS/SCRIPE/docs/architecture/data-exchange-studio-as-built-reference.md) (mirrored identically to Brain artifact).

---

## 4. Peer Reviewer Sign-Off Matrix

| Reviewer Agent | Domain Reviewed | Formal Verdict | Key Verified Areas |
|---|---|---|---|
| `arch-guardian` | Clean Architecture, Module Boundaries, Multi-DB Agnosticism | **APPROVED** | `DataTransfer` 3-project isolation, pure EF migrations (SQL Server/Oracle/PG), DAG clustering, symmetric `IRequireFeature` |
| `backend-reviewer` | C# Quality, Concurrency, Security, Quotas, BYOK | **APPROVED** | Scratch BYOK encryption & decrypt fail-closed redaction, CAS quota leases across 6 entities, orphan recovery, pre-commit external key conflict guard |
| `ux-journey-reviewer` | Studio Workflow, Confirmation Dialogs, Warnings UI | **APPROVED** | `SchemaWarningsBanner.tsx` drift clarity, unbacked toolbar suppression, dynamic display names, zero regressions |
| `frontend-reviewer` | Next.js 16 MVVM, `@core/ui/*`, React 19, Locales | **APPROVED** | `useDataExchangeToolbarViewModel` live catalog gate, removal of `KNOWN_ENTITY_NAMES_*` & `multiSheetEntityKeys` hardcoding, TypeScript & Vitest compliance |
