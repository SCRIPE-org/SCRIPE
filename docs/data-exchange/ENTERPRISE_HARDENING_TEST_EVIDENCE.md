# SCRIPE Data Exchange Studio — Post-Hardening Verification & Test Evidence

> **Execution Date:** `2026-11-15`  
> **Run Scope:** All verification commands below were executed directly after the final code/documentation edits, with exact counts, durations, filters, and external blockers reported verbatim.

---

## 1. Execution Summary Matrix

| Check / Suite | Exact Command Scope | Exit Code | Result / Observed Output | Duration | Scope / Conditions |
|---|---|---|---|---|---|
| **Backend `DataTransfer.Application.Tests`** | `dotnet test ... --no-restore -p:BuildProjectReferences=false -m:1` | `0` | **Passed: `189` / `189`** (`0` failed, `0` skipped) | `23 s` | In-memory EF Core + isolated project references (`-p:BuildProjectReferences=false` due to external `Identity.Application`/`Venue.Application` WIP) |
| **Backend `Entitlements.Application.Tests` (Quota)** | `dotnet test ... --no-restore -p:BuildProjectReferences=false -m:1 --filter "FullyQualifiedName~Quota"` | `0` | **Passed: `64` / `64`** (`0` failed, `0` skipped) | `10 s` | Filtered by `FullyQualifiedName~Quota`; `-p:BuildProjectReferences=false` |
| **Isolated Data Exchange Builds (`11/12` `.csproj`)** | `dotnet build ... --no-restore -p:BuildProjectReferences=false -m:1` | `0` (`11`), `1` (`1`) | `11` projects built cleanly (`0` warnings, `0` errors); `Identity.Infrastructure` hit `5` missing-type errors from upstream broken `Identity.Application` WIP | `< 2s` each | `Core.*`, `DataTransfer.*`, `CustomFields.Infrastructure`, `Entitlements.Infrastructure`, `CRM.Infrastructure`, `PartyKernel.Infrastructure`, `Identity.Domain` all `0` errors |
| **Host `API.csproj` Build Check** | `dotnet build SCRIPE-Backend/src/Host/API/API.csproj --no-restore -m:1` | `1` | **`TOTAL_CS_ERRORS=130`**: `Venue.Application` (`120`), `Identity.Application` (`10`), `DataTransfer`/related (`0`) | — | External unrelated WIP blocks live `:5035` host startup & fresh live Playwright E2E |
| **Frontend Vitest (Data Exchange + Admin + CRUD Phase C)** | `pnpm --dir SCRIPE-Frontend exec vitest run src/core/data-exchange src/modules/admin/data-transfer src/core/crud/components/generic-crud-view.phasec.test.tsx --maxConcurrency=1` | `0` | **Test Files: `20` passed (`20`) \| Tests: `97` passed (`97`)** (`0` failed, `0` skipped) | `108.99s` | Scoped to Data Exchange, Admin DataTransfer, and GenericCrudView Phase C suites |
| **SCRIPE Docs Portal Production Build** | `node SCRIPE-Dev-Tools/scripe.js build docs` | `0` | **`100% HEALTHY • SUCCESS`** (`0` Errors, `0` Warnings, all `17` routes/steps passed) | `36.42s` | Full Docs Portal Turbopack build |
| **Frontend Architecture Check** | `node SCRIPE-Dev-Tools/scripe.js arch-check --target frontend` | `0` | **`COMPLETED WITH WARNINGS`**: `0` Errors, `61` Warnings (`93/100`); **`admin/data-transfer`: `100`** (`0` errors, `0` warnings) | `4.34s` | Full frontend deep architecture scan |
| **Backend Architecture Check** | `node SCRIPE-Dev-Tools/scripe.js arch-check --target backend` | `1` | `25` Errors (`19` in `Identity`, `6` in `Venue`), `77` Warnings (`92/100`); **`DataTransfer`: `90`** (`0` errors, `10` warnings, `1` info) | `20.92s` | Full backend deep architecture scan; zero DataTransfer errors |
| **Frontend TypeScript (`tsc --noEmit`) & Next Build** | `pnpm --dir SCRIPE-Frontend exec tsc --noEmit` & `scripe build frontend` / `next build` | `1` | Both fail ONLY on external `src/modules/shared/auth/password-reset/src/presentation/views/ResetPasswordView.tsx` (`TS17008`/`TS1005`/`TS1109` & Turbopack `Expected '</', got 'jsx text'`) | `241.13s` (`build frontend`) | `0` errors in Data Exchange / Admin DataTransfer / CRM Leads |
| **Monorepo Locale Audit** | `node SCRIPE-Dev-Tools/scripe.js validate-locales` | `1` | `0` EN/AR parity missing keys; **`3` undefined keys** in `shared/auth/signup` (`chrome.theme.toggle`) and `shared/profile/core` (`profile.rail.*`); `8633` dead keys across `108` pairs | — | `0` missing/broken keys in Data Exchange / Admin DataTransfer |

---

## 2. Backend Isolated Build Breakdown (`-p:BuildProjectReferences=false`)

| Project | Warnings | Errors | Exit Code |
|---|---|---|---|
| `SCRIPE-Backend/src/Core/Core.Domain/Core.Domain.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Core/Core.Application/Core.Application.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Core.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Domain/DataTransfer.Domain.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Application/DataTransfer.Application.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/DataTransfer/DataTransfer.Infrastructure/DataTransfer.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/CustomFields.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Entitlements.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/CRM.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/PartyKernel.Infrastructure.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Identity.Domain.csproj` | `0` | `0` | `0` |
| `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Identity.Infrastructure.csproj` | `0` | `5` (`IAuditDbContext`, `INotificationDbContext`, `IAdminPermissionCache`, `IAuditHubSubscriptionRegistry` missing from upstream failed `Identity.Application`) | `1` |

---

## 3. Hardening Test Suite Inventory

### Backend `DataTransfer.Application.Tests` (`13` Source Files, `189 / 189` Passing)
- `CrmMultiSheetEndToEndTests.cs`
- `CrossModuleProviderNormalizationTests.cs`
- `DataExchangeNormalizationAndWorkerTests.cs`
- `DataExchangeOrchestratorExecutionTests.cs`
- `DataExchangeSecurityPolicyAndScopeTests.cs`
- `DataTransferCqrsAndReviewRegressionTests.cs`
- [`EnterpriseHardeningSlicesTests.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/DataTransfer.Application.Tests/EnterpriseHardeningSlicesTests.cs) (`21` dedicated hardening `[Fact]` methods):
  1. `L54`: `TryTopologicalSortSheets_DirectAndIndirectCycles_ReturnsCycleFailure`
  2. `L92`: `TryTopologicalSortSheets_MissingParentSheet_ReturnsMissingParentFailure_AndAcyclicSortsParentFirst`
  3. `L130`: `ExecuteImport_DuplicateExternalKeyInWorkbook_RejectsSecondOccurrence`
  4. `L162`: `ExecuteImport_DuplicateCompositeNaturalKeyInWorkbook_RejectsSecondOccurrence`
  5. `L208`: `ExecuteImport_InsertModeWithExistingExternalKeyMappedToDifferentEntity_RejectsExternalKeyConflict`
  6. `L249`: `ExecuteImport_MultiChunkFailureOnChunk2_PersistsChunk1ExternalLegacyKeyMapsAtomically_AndStampsModifiedAt`
  7. `L305`: `ExternalLegacyKeyMapConfiguration_DefinesUniqueIndexOnTenantEntityAndExternalKey`
  8. `L322`: `ImmediateWorker_RegisterAndUnregisterJob_TracksIsJobActiveAndCancellationTokenSignal`
  9. `L342`: `ProcessPendingJobsAsync_OrphanedRunningJobsOver10Minutes_FailsInactiveOrphanAndReconcilesLeases_WhileSkippingActiveAndFreshJobs`
  10. `L442`: `TrySaveJobMutationAsync_ExpectedPreMutationStatusClaimGuard_PreventsCancelledJobExecutionAndOverwrite`
  11. `L516`: `ComputeSchemaFingerprint_AndTemplateMetaSheetRoundtrip_IsDeterministicAndDetectsSchemaChanges`
  12. `L545`: `InspectUploadAsync_EmitsAll4StructuredSchemaWarningCodes_WithZeroRawProseAndZeroHashes`
  13. `L687`: `EfCoreProviderBase_ExportRowsAsync_Over500Rows_StreamsAcross500RowPagesInCreatedAtDescThenIdAscOrder`
  14. `L750`: `EfCoreProviderBase_PreloadExistingEntitiesAsync_Over500Ids_ChunksLookupsInBatchesOf500`
  15. `L821`: `CustomFieldBridge_ApplyBatchPatchAsync_WhenConfidentialEncryptionThrows_LeavesExistingTrackedValueUntouched`
  16. `L905`: `CustomFieldBridge_GetExportValuesBatchAsync_ConfidentialExportProjection_PreservesAllTenValueColumns`
  17. `L1004`: `CommitImportChunkAsync_InsertModeExternalKeyConflict_RejectsBeforeExecuteChunkWithAccurateRowTotals`
  18. `L1085`: `GenerateTemplateAsync_And_DownloadArtifactAsync_MultiSheet_FailClosedWithoutFeaturesOrPermissions`
  19. `L1245`: `CancelJobAsync_MultiSheetQueuedJob_ReleasesAllDistinctQuotaLeases`
  20. `L1374`: `RecoverOrphanedRunningJobsAsync_AbortsRecoveryWhenReloadedRowIsFreshOrActiveInCancellationRegistry`
  21. `L1501`: `QuotaCounterService_And_EnsureImportGateAsync_FailClosedOnFiniteQuotaProvisioningError`
- `EnterpriseSecurityAndQuotaTests.cs`
- `GlobalUsings.cs`
- `MultiSheetDagAndPresetTests.cs`
- `OwaspSpreadsheetAndFormulaGuardTests.cs`
- `Phase2DataExchangeFeatureTests.cs`
- `SpreadsheetValueNormalizerTests.cs`

### Frontend Vitest Suites (`20` Test Files, `97 / 97` Passing)
- `src/core/data-exchange` (`10` test files): `DataExchangeRepository.test.ts`, `mapping-validation.test.ts`, `tenant-errors.test.ts`, `ColumnNormalizationSections.test.ts`, `DataExchangeExportAndDock.test.tsx`, `DataExchangeToolbarActions.test.tsx`, `StudioConfirmExitDialog.test.tsx`, `StudioUploadStep.test.tsx`, `useDataExchangeJobsStore.test.ts`, `entity-display-names.test.ts`.
- `src/modules/admin/data-transfer` (`9` test files): `DataExchangeEntityMapper.test.ts`, `EntitiesRepository.test.ts`, `useEntitiesViewModel.test.tsx`, `DataTransferJobMapper.test.ts`, `JobsRepository.test.ts`, `useJobsViewModel.test.tsx`, `DataExchangePresetMapper.test.ts`, `PresetsRepository.test.ts`, `usePresetsViewModel.test.tsx`.
- `src/core/crud/components/generic-crud-view.phasec.test.tsx` (`4` tests).

---

## 4. EF Core Migration Files Verified (`12` Files: `4` Migrations x `3` Providers)

- **InitialDataTransfer:** `SqlServer\20261113180541_InitialDataTransfer.cs`, `Oracle\20261113180543_InitialDataTransfer.cs`, `PostgreSql\20261113180546_InitialDataTransfer.cs`
- **AddProcessedRowsToDataTransferJob:** `SqlServer\20261114003518_AddProcessedRowsToDataTransferJob.cs`, `Oracle\20261114003643_AddProcessedRowsToDataTransferJob.cs`, `PostgreSql\20261114005003_AddProcessedRowsToDataTransferJob.cs`
- **WidenDataTransferJsonColumns:** `SqlServer\20261114130841_WidenDataTransferJsonColumns.cs`, `Oracle\20261114130931_WidenDataTransferJsonColumns.cs`, `PostgreSql\20261114131008_WidenDataTransferJsonColumns.cs`
- **AddUniqueExternalLegacyKeyMapIndex:** `SqlServer\20261114221327_AddUniqueExternalLegacyKeyMapIndex.cs`, `Oracle\20261114221337_AddUniqueExternalLegacyKeyMapIndex.cs`, `PostgreSql\20261114221349_AddUniqueExternalLegacyKeyMapIndex.cs`
