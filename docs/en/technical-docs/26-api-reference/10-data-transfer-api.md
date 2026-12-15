# Data Exchange Studio API

Complete REST API reference for SCRIPE Data Exchange Studio (/api/v1/data-transfer): entity descriptors, smart templates, OWASP inspection, dry-run simulation, import/export, mapping presets, and job telemetry.

The DataTransferController exposes 16 REST endpoints under /api/v1/data-transfer (API v1.0) dispatched exclusively through AstraFlow Mediator. All endpoints return standard Result<T> envelopes with RFC-7807 problem details on validation, permission, feature, or quota failures.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/data-transfer |
| API Version | 1.0 (DataTransferModuleRegistration) |
| Auth Required | Yes — Bearer JWT + [Authorize] + Tenant Context (No [AdminOnly]) |
| Permission Prefix | datatransfer.* (jobs.*, presets.*, migrations.execute) |
| Rate Limits | per-user (100 req/min sliding) + export-heavy (5 req/min fixed) |
| Upload Max Size | 26,214,400 bytes (25 MB) + X-Content-Type-Options: nosniff |

> [!WARNING]
> **Authentication, Tenant Resolution & Rate Limits**
> 
> Every endpoint requires [Authorize] and endpoint-level [PermissionRequired("datatransfer.*")] alongside an active tenant context — class-level [AdminOnly] was intentionally removed so all 7 authorized roles including CRM_SALES_REP operate seamlessly (6 roles excluding CRM_SALES_REP for migrations.execute; missing tenant yields DataTransfer.TenantRequired; unknown entity keys return DataTransfer.UnknownEntity 404). Enforces per-user (100 req/min) and export-heavy (5 req/min) limits with X-Content-Type-Options: nosniff.

## Entity Discovery, Descriptors & Smart Templates

Inspect caller-authorized entities, retrieve dynamic column descriptors merged with Custom Fields (cf:*) and Field-Level Security redactions, and download formatted templates.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/data-transfer/entities` | Lists all registered Data Exchange entities filtered by caller view permissions and tenant edition features, including topologically ordered relatedMultiSheetEntityKeys, remaining quota slots, and import/export capability flags. | datatransfer.jobs.view | `datatransfer.jobs.view` |
| `GET` | `/api/v1/data-transfer/entities/{entityKey}/descriptor` | Returns the effective DataExchangeEntityDescriptor for an entity, caller-authorized relatedMultiSheetEntityKeys DAG cluster, restricted FLS field keys, import/export feature flags, and live quota usage/reservation counters. | datatransfer.jobs.view | `datatransfer.jobs.view` |
| `GET` | `/api/v1/data-transfer/template` | Streams a localized (.xlsx, .csv, or .tsv) single-entity or topologically ordered multi-sheet template containing @ Text column formats, Excel dropdown validations, Field Guide, and hidden _scripe_meta metadata. | datatransfer.jobs.view | `datatransfer.jobs.view` |

## 4-Step Import Ingestion Pipeline

Stage validated uploads, run zero-write simulations against live lookup tables and quotas, and execute partial-commit imports synchronously (<= 250 rows) or in the background worker.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/data-transfer/inspect` | Accepts multipart/form-data (.xlsx, .csv, .tsv up to 25 MB / 26,214,400 bytes), enforces OWASP container/XXE/macro checks, stages the sanitized file in blob storage, and returns sheets, headers, 5 sample rows, and suggested column mappings. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |
| `POST` | `/api/v1/data-transfer/dry-run` | Simulates schema validation, 17-rule transforms, custom field batch checks, lookup resolution, and hard license quota limits against a staged UploadId without persisting database changes. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |
| `POST` | `/api/v1/data-transfer/import` | Executes a single-entity or multi-sheet topological import with 2-hour TryReserveSlotsAsync / ReconcileReservationLeaseAsync quota leasing, 250-row partial-commit chunks, optional identity onboarding modes, rejected workbook generation, and DataExchangeJobCompletedEvent Outbox emission. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |

## Formula-Safe Streaming Exports

Generate on-demand or background workbook exports filtered automatically by tenant isolation, DataScope, and IRestrictedFieldsResolver FLS policies with CsvFormulaGuard neutralization.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/data-transfer/export` | Streams a formula-neutralized, FLS-redacted .xlsx, .csv, or .tsv export workbook directly in the HTTP response and records a completed audit job. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |
| `POST` | `/api/v1/data-transfer/export/jobs` | Enqueues a heavy export job for background worker rendering into 24h-TTL blob storage and immediately returns HTTP 202 Accepted with the DataTransferJobDto tracker. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |

## Saved Column-Mapping Presets

Manage reusable tenant-scoped column mappings and per-column transform rule configurations.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/data-transfer/presets` | Lists tenant-scoped saved mapping presets, optionally filtered by entityKey or search term. | datatransfer.presets.view | `datatransfer.presets.view` |
| `POST` | `/api/v1/data-transfer/presets` | Creates a new mapping preset or updates an existing preset owned by the current tenant (persisted cleanly via DataTransferMaps compile-time projection). | datatransfer.presets.manage | `datatransfer.presets.manage` |
| `POST` | `/api/v1/data-transfer/presets/{id}/default` | Atomically promotes a tenant-owned mapping preset to default for its entityKey, demoting sibling defaults and logging DATA_EXCHANGE_PRESET_DEFAULT_SET. | datatransfer.presets.manage | `datatransfer.presets.manage` |
| `DELETE` | `/api/v1/data-transfer/presets/{id}` | Soft-deletes a tenant-owned mapping preset and returns HTTP 204 No Content. | datatransfer.presets.manage | `datatransfer.presets.manage` |

## Job History, Cancellation & Artifact Downloads

Monitor queued background transfers via ProcessedRows and ProgressPercent telemetry, cancel active runs with automatic quota lease reconciliation, and download rejected or exported workbooks.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/data-transfer/jobs` | Returns paginated DataTransferJobDto records for the current tenant (page >= 1, pageSize clamped 1..100), filterable by entityKey, search, and DataTransferJobStatus. | datatransfer.jobs.view | `datatransfer.jobs.view` |
| `GET` | `/api/v1/data-transfer/jobs/{jobId}` | Retrieves full execution metrics, row counters, artifact flags, and UTC timestamps for a single Data Transfer job. | datatransfer.jobs.view | `datatransfer.jobs.view` |
| `POST` | `/api/v1/data-transfer/jobs/{jobId}/cancel` | Signals cooperative cancellation for a queued or running job, updates terminal status, reconciles unused quota lease slots, and writes an immutable security audit event. | datatransfer.jobs.manage | `datatransfer.jobs.manage` |
| `GET` | `/api/v1/data-transfer/jobs/{jobId}/download/{artifactKind}` | Streams either the error-annotated rejected workbook (artifactKind = rejected) or completed background export file (artifactKind = export) within its 24-hour blob retention window. | datatransfer.jobs.view | `datatransfer.jobs.view` |

#### Dry-Run (POST)

<!-- POST /api/v1/data-transfer/dry-run -->
```json
{
  "uploadId": "7f3c92b0-4f1b-4c28-9b7a-100293847561",
  "format": "xlsx",
  "entityKey": "crm.lead",
  "isMultiSheet": false,
  "mode": "Upsert",
  "onboardingMode": "StagedPendingInvite",
  "allowCreateMissingLookups": true,
  "timeZoneId": "Africa/Cairo",
  "mappings": [
    {
      "sourceColumnHeader": "Email",
      "targetFieldKey": "Email",
      "transform": { "trim": true, "normalizeEmailAddress": true }
    },
    {
      "sourceColumnHeader": "Phone",
      "targetFieldKey": "Phone",
      "transform": { "trim": true, "defaultCountryDialCode": "+20" }
    }
  ]
}
```

#### Execute Import (POST)

<!-- POST /api/v1/data-transfer/import -->
```json
{
  "uploadId": "7f3c92b0-4f1b-4c28-9b7a-100293847561",
  "format": "xlsx",
  "originalFileName": "ahly-initial-leads-migration.xlsx",
  "entityKey": "crm.lead",
  "isMultiSheet": false,
  "mode": "Upsert",
  "onboardingMode": "StagedPendingInvite",
  "allowCreateMissingLookups": true,
  "timeZoneId": "Africa/Cairo",
  "mappings": [
    { "sourceColumnHeader": "Email", "targetFieldKey": "Email" }
  ],
  "runInBackground": false
}
```

#### Job Telemetry (GET)

<!-- GET /api/v1/data-transfer/jobs/{jobId} -->
```json
{
  "id": "b8c4f1d2-6e92-4c4b-9e08-221133445566",
  "kind": "Import",
  "entityKey": "crm.lead",
  "isMultiSheet": false,
  "importMode": "Upsert",
  "onboardingMode": "StagedPendingInvite",
  "fileFormat": "xlsx",
  "originalFileName": "ahly-initial-leads-migration.xlsx",
  "status": "CompletedWithErrors",
  "totalRows": 120,
  "processedRows": 120,
  "progressPercent": 100,
  "validRows": 115,
  "committedRows": 115,
  "createdRows": 90,
  "updatedRows": 25,
  "rejectedRows": 5,
  "hasRejectedWorkbook": true,
  "hasExportWorkbook": false,
  "createdAt": "2026-11-14T10:00:00Z",
  "expiresAtUtc": "2026-11-15T10:00:00Z"
}
```

#### Save Preset (POST)

<!-- POST /api/v1/data-transfer/presets -->
```json
{
  "entityKey": "crm.lead",
  "name": "Standard Lead Intake",
  "importMode": "Upsert",
  "isDefault": true,
  "mappings": [
    {
      "sourceColumnHeader": "Club Email",
      "targetFieldKey": "Email",
      "transform": { "trim": true, "lowercase": true }
    }
  ]
}
```

## Payload & Rate-Limit Safeguards

Summary of enforced request size limits, sliding/fixed rate limit policies, synchronous vs async cutoffs, and diagnostic download retention bounds.

| Policy / Boundary | Configured Threshold | Applies To |
| --- | --- | --- |
| per-user limiter | 100 requests / 1-min sliding window | All 16 /api/v1/data-transfer endpoints (every query & command implements IRequireFeature) |
| export-heavy limiter | 5 requests / 1-min fixed window | template, export, export/jobs, jobs/{jobId}/download/{artifactKind} |
| Upload size limit | 26,214,400 bytes (25 MB) | POST /api/v1/data-transfer/inspect (returns SchemaWarnings on fingerprint/preset drift) |
| Synchronous import ceiling | <= 250 rows (or <= 100 for OneTimeAutoPassword) | POST /api/v1/data-transfer/import |
| Quota lease TTL | 2 hours (TryReserveSlotsAsync / ReconcileReservationLeaseAsync) | Import dry-run & execution |
| Blob artifact TTL | 24 hours (rejected & export artifacts) | GET /jobs/{jobId}/download/{artifactKind} |
| Jobs pagination clamp | page >= 1, pageSize clamped 1..100 | GET /api/v1/data-transfer/jobs |

## Canonical Error Codes & HTTP Mapping

AstraFlow.AspNetCore translates handler Result<T> failures cleanly into standardized HTTP responses without throwing business exceptions.

| Error Code | HTTP Status | Meaning & Trigger Condition |
| --- | --- | --- |
| DataTransfer.TenantRequired | 400 / 422 | Orchestrator invoked without an active resolved tenant context |
| DataTransfer.UnknownEntity | 404 | Requested entityTypeKey has no registered IEntityDataExchangeProvider |
| DataTransfer.Forbidden | 403 | Caller lacks required datatransfer.* or target module/entity permission |
| FeatureDisabled | 403 | Missing DataTransfer.* edition entitlement or target module feature flag (enforced via IRequireFeature on all 8 queries) |
| DataTransfer.PresetNotFound | 404 | Requested saved mapping preset missing or outside caller tenant |
| DataTransfer.InvalidArtifactKind | 400 | Download artifactKind outside allowed 'rejected' or 'export' values |
| DataTransfer.QuotaExceeded | 400 / 422 | Tenant edition quota exceeded during TryReserveSlotsAsync reservation |
| DATA_TRANSFER_QUOTA_PROVISIONING_FAILED | 500 | Fail-closed finite quota counter provisioning error during EnsureCounterAsync |
| DataTransfer.OneTimePasswordLimit | 400 / 422 | Interactive sync import > 100 password-protected rows rejected |
| DataTransfer.JobNotCancellable | 400 / 422 | Cancellation requested for an already terminal job state |
| ValidationFailed | 400 | Null/empty multipart file on inspect or FluentValidation contract failure |
| UNKNOWN_COLUMN | 422 (Row/Mapping) | Mapped targetFieldKey hidden by FLS or absent from descriptor |
| UNMAPPABLE_SYSTEM_COLUMN | 422 (Row/Mapping) | Attempt to map read-only Id or ExportOnly/SystemGenerated column |
| MASKED_SENTINEL | 422 (Row Diagnostic) | Redacted sentinel placeholder detected by LooksLikeMaskedSentinel |
| EXTERNAL_KEY_CONFLICT | 422 (Row/Conflict) | Duplicate ExternalKey in Insert mode pre-commit or unique composite index race |
| CUSTOM_FIELD_PERSISTENCE_FAILED | 422 (Row/CF) | Typed/confidential cf:* persistence or BYOK failure with [REDACTED] diagnostics |
| PARENT_ROW_FAILED | 422 (Cascade) | Child row deferred in multi-sheet DAG with _CascadeParentRef diagnostic |
| TEMPLATE_FINGERPRINT_DRIFT | Warning (Inspect) | DataExchangeSchemaWarningDto emitted when _scripe_meta SchemaFingerprint differs from current descriptor |

---

## See Also

- [Data Exchange Studio & DataTransfer Engine](../../technical-docs/21.5-module-data-transfer)
- [SCRIPE Data Exchange Studio](../../commercial-docs/29-modules/data-exchange)

