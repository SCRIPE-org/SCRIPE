# Data Exchange Studio & DataTransfer Engine

Enterprise multi-tenant bulk import, export, smart ClosedXML template generation, 17-rule MENA normalization, pre-flight quota verification, topological multi-sheet migration DAGs, and OWASP spreadsheet security.

SCRIPE Data Exchange Studio unites a sovereign Clean Architecture backend module (DataTransfer) with extensible Shared Core engines (Core.Application.DataExchange and Core.Infrastructure.DataExchange) and a 4-step full-viewport frontend Studio (@core/data-exchange). It replaces fragile manual CSV scripts with OWASP-hardened ingestion, deterministic linear-time normalization, atomic quota leasing, and fault-isolated chunked execution across SQL Server, PostgreSQL, and Oracle.

> [!WARNING]
> **Tenant Context Boundary & Shared Core Architecture**
> 
> Data Exchange endpoints and DataTransferMenuProvider routes enforce RequiresTenantContext = true; calling orchestrator routes without a resolved tenant returns DataTransfer.TenantRequired (400/422) and renders DataExchangeTenantRequiredCard guiding Platform Super Admins to select a tenant. Shared spreadsheet streaming, formula neutralization, OWASP ZIP validation, and IEntityDataExchangeProvider live in Core so domain modules plug in with zero coupling.

## 3-Project Clean Architecture & AstraFlow Lock

In accordance with SCRIPE backend invariants, DataTransfer isolates domain entities, CQRS contracts/compile-time mappers, and multi-DB infrastructure across three strictly decoupled projects with dedicated datatransfer schema isolation and transactional Outbox/Inbox support.

### layers Strict 3-Layer Modular Isolation

DataTransfer.*.csproj carry zero project references to CRM, Identity, or PartyKernel. DataTransfer.Domain models DataTransferJob (emitting DataExchangeJobCompletedEvent to datatransfer.outbox_messages), SavedMappingPreset, and ExternalLegacyKeyMap; DataTransfer.Application dispatches 16 AstraFlow CQRS requests using [AstraGenerateMapping] DataTransferMaps; DataTransfer.Infrastructure persists to datatransfer across SQL Server, PostgreSQL, and Oracle.

### file ClosedXML Smart Templates & Field Guide

Generates localized .xlsx, .csv, and .tsv workbooks with @ Text formatting (OOXML NumberFormatId 49) to protect leading zeros and phone numbers, native Excel in-cell validation dropdowns (up to row 5,000), a bilingual Field Guide sheet, and a VeryHidden _scripe_meta sheet storing a SHA-256 SchemaFingerprint verified against drift on upload.

### refresh 17-Rule Linear-Time MENA Normalization

SpreadsheetValueNormalizer runs in deterministic O(n) time with zero ReDoS-prone regexes: converting Arabic/Persian digits, stripping diacritics and BiDi controls, canonicalizing null placeholders, parsing SAR/EGP/AED/USD currency tokens and accounting negatives, normalizing E.164 phones, and blocking masked sentinels.

### check Pre-Flight Dry-Run & Hard Quota Leasing

Simulates schema, domain rules, Custom Fields, and license limits without writing a row. Before execution, TryReserveSlotsAsync acquires a 2-hour atomic relational quota lease (fail-closed finite EnsureCounterAsync across all 6 quota-bound entities) that ReconcileReservationLeaseAsync settles dynamically on completion, failure, or cancellation.

### workflow Topological Multi-Sheet DAG & 2-Pass Self-FK

ComputeRelatedMultiSheetEntityKeys dynamically discovers caller-authorized multi-sheet DAG clusters (CRM 5-sheet, PartyKernel 3-sheet; Identity entities standalone) and enables Multi-Sheet Migration automatically in DataExchangeToolbarActions and EntitiesCatalogView. TopologicalSortSheets orders parent-child tabs, ExternalLegacyKeyMap resolves legacy keys per chunk, and 2-pass self-FK resolution connects in-sheet hierarchies.

### shield OWASP Upload Defense, FLS Redaction & BYOK

OwaspSpreadsheetSecurityValidator enforces 25 MB uploads, 100 MB uncompressed / 1,000-entry / 100x ZIP bounds, macro blocking, DTD prohibition, HTML sanitization, and CsvFormulaGuard apostrophe neutralization alongside [AstraSensitive], IRestrictedFieldsResolver filtering, and confidential cf:* tenant BYOK encryption/decryption.

## Domain Aggregate Roots & Persistence Schema

All persistence entities inherit AuditableEntity<Guid> and implement ITenantAwareEntity, enforcing automatic query filters and multi-provider migrations across SQL Server, PostgreSQL, and Oracle inside the datatransfer schema.

| Entity | Schema & Table | Base & Tenant Contract | Key Persisted Columns |
| --- | --- | --- | --- |
| DataTransferJob | datatransfer.data_transfer_jobs | AuditableEntity<Guid>, ITenantAwareEntity | Kind, EntityKey, IsMultiSheet, ImportMode, OnboardingMode, FileFormat, Status, TotalRows, ProcessedRows, CommittedRows, CreatedRows, UpdatedRows, RejectedRows, QuotaResourceType, SourceBlobKey, RejectedBlobKey, ExportBlobKey, ExpiresAtUtc, RowVersion |
| SavedMappingPreset | datatransfer.saved_mapping_presets | AuditableEntity<Guid>, ITenantAwareEntity | EntityKey, Name, ImportMode, MappingJson, IsDefault, RowVersion (Index: TenantId, EntityKey, Name) |
| ExternalLegacyKeyMap | datatransfer.external_legacy_key_maps | AuditableEntity<Guid>, ITenantAwareEntity | EntityKey, ExternalKey, InternalEntityId (Composite indexes without cross-schema FKs) |

## 4-Step Full-Viewport Studio Pipeline

DataExchangeStudioOverlay orchestrates end-to-end ingestion from initial template download or OWASP file inspection through declarative transform configuration, zero-write Dry-Run verification, and chunked synchronous or queued background execution.

### Step 1: Step 1 — Template Download & OWASP Inspection

Download a smart single-entity or multi-sheet template or upload an existing .xlsx, .csv, or .tsv file (max 25 MB). InspectUploadAsync validates magic bytes, strips malicious markup, reads headers and 5 sample rows, and runs 3-tier header matching (exact, alias, Levenshtein >= 0.72).

<!-- GET /api/v1/data-transfer/template + POST /api/v1/data-transfer/inspect -->
```bash
# Download single-entity or topologically sorted multi-sheet workbook
GET /api/v1/data-transfer/template?entityKey=crm.lead&format=xlsx&locale=en&multiSheet=true

# Upload workbook for OWASP scan, staging & 3-tier header suggestions (<= 25 MB)
POST /api/v1/data-transfer/inspect
Content-Type: multipart/form-data (entityKey, multiSheet, file)
```

### Step 2: Step 2 — Column Mapping, Presets & Transform Rules

Bind file headers to descriptor columns and dynamically discovered Custom Fields (cf:* via ICustomFieldBatchDataExchangeBridge), attach 17-rule DataExchangeTransformRule policies, promote default tenant presets via POST /presets/{id}/default, or launch Studio pre-loaded with initialPresetId while canonical @core/ui/confirmation-dialog guards unsaved exits, job cancellations, and preset deletions.

<!-- DataExchangeColumnMapping + POST /api/v1/data-transfer/presets/{id}/default (initialPresetId) -->
```json
{
  "initialPresetId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "sourceColumnHeader": "Mobile Phone",
  "targetFieldKey": "PhoneNumber",
  "transform": {
    "trim": true,
    "canonicalizeNullTokens": true,
    "normalizeUnicodeCompatibility": true,
    "defaultCountryDialCode": "+20"
  }
}
```

### Step 3: Step 3 — Pre-Flight Dry-Run & Hard Quota Check

DryRunAsync validates every row across type parsers, lookup integrity, custom field rules, and license quotas before touching database tables, reporting exact valid/invalid counts, estimated inserts vs updates, and sync eligibility (<= 250 rows).

<!-- SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/DataExchange/UserDataExchangeProvider.cs -->
```csharp
// Domain modules implement IEntityDataExchangeProvider without coupling to DataTransfer
public sealed partial class UserDataExchangeProvider(
    IdentityDbContext db,
    IPasswordHasher passwordHasher, ...
) : IEntityDataExchangeProvider
{
    public string EntityKey => "identity.user";
}
```

### Step 4: Step 4 — Partial-Commit Execution & Rejected Workbook

Imports <= 250 rows synchronously (unless RunInBackground is set or OneTimeAutoPassword <= 100 applies) and queues larger batches with orphaned Running job lease recovery. Each 250-row chunk isolates failures, persists ExternalLegacyKeyMaps (guarded by a unique composite index and pre-commit EXTERNAL_KEY_CONFLICT check), and exports rejected rows with _RowNumber, _ErrorCode, _ErrorColumn, _ErrorMessage, and _CascadeParentRef (24h TTL).

<!-- Rejected Workbook Diagnostic Columns (24h Blob TTL) -->
```json
{
  "diagnosticColumns": [
    "_RowNumber",
    "_ErrorCode",
    "_ErrorColumn",
    "_ErrorMessage",
    "_CascadeParentRef"
  ],
  "syncCutoffRows": 250,
  "oneTimeAutoPasswordCutoffRows": 100
}
```

## Registered Entity Providers & Extensibility

Ten domain providers ship out of the box across CRM, Identity, and PartyKernel, and any new module can join the Studio by implementing IEntityDataExchangeProvider directly (the legacy EfCoreEntityDataExchangeProviderBase helper is deprecated/unused by production providers).

| EntityKey | Owning Module | DAG Parent Keys | RelatedMultiSheetEntityKeys & Notes |
| --- | --- | --- | --- |
| crm.account | CRM | - | 5-sheet CRM DAG cluster (crm.account -> contact -> lead -> opportunity -> activity) |
| crm.contact | CRM | crm.account | 5-sheet CRM DAG cluster + self-FK pass-2 |
| crm.lead | CRM | - | 5-sheet CRM DAG cluster; Quota (CRM.MaxLeads) & CustomFields (cf:*) aware |
| crm.opportunity | CRM | crm.account, crm.lead | 5-sheet CRM DAG cluster; Quota (CRM.MaxOpportunities) & Account/Contact/Lead lookup |
| crm.activity | CRM | crm.account, crm.lead, crm.opportunity | 5-sheet CRM DAG cluster; Insert-only; defers on parent cascade error |
| identity.admin | Identity | - | Standalone Identity entity (relatedMultiSheetEntityKeys: []); QuotaResourceTypes.Admin |
| identity.user | Identity | - | Standalone Identity entity (relatedMultiSheetEntityKeys: []); 3 onboarding modes (StagedPendingInvite default) |
| party.organization | PartyKernel | - | 3-sheet PartyKernel cluster (shared QuotaResourceTypes.Party -> contact-point) |
| party.person | PartyKernel | - | 3-sheet PartyKernel cluster (shared QuotaResourceTypes.Party); MENA Arabic & E.164 normalization |
| party.contact-point | PartyKernel | party.person, party.organization | 3-sheet PartyKernel cluster; multi-parent lookup |

## Declarative 17-Rule Transform Contract

Every DataExchangeColumnMapping optionally carries a DataExchangeTransformRule record executed cleanly in linear time prior to strict type parsing and validation.

| Property (DataExchangeTransformRule) | Type | Deterministic O(n) Behavior |
| --- | --- | --- |
| Trim | bool | Trims leading and trailing Unicode whitespace |
| Uppercase | bool | Converts characters to invariant uppercase |
| Lowercase | bool | Converts characters to invariant lowercase |
| DefaultValue | string? | Supplies fallback value when cell resolves empty or null |
| DateFormat | string? | Explicit date/time format pattern prioritized during parsing |
| SourceTimeZoneId | string? | IANA or Windows source timezone normalized to UTC |
| CanonicalizeNullTokens | bool | Maps N/A, null, NULL, and Arabic placeholders to null |
| CollapseWhitespace | bool | Collapses repeated inline whitespace and converts NBSP cleanly |
| NormalizeUnicodeCompatibility | bool | Applies FormKC normalization and removes hidden format chars |
| StripArabicDiacritics | bool | Removes Arabic Tashkeel (\u064B-\u065F, \u0670) and Tatweel (\u0640) |
| NormalizeArabicLetters | bool | Unifies Alef variants (أ/إ/آ/ٱ → ا), ى/ی → ي, and Persian ک → ك |
| CaseMode | None | Lower | Upper | Title | Structured casing policy including Title Case normalization |
| StripCurrencyAndGrouping | bool | Parses SAR/EGP/AED/USD/EUR symbols and grouping separators |
| ConvertAccountingNegatives | bool | Converts (1,250.50) accounting notation to -1250.50 |
| DefaultCountryDialCode | string? | Normalizes local phone numbers to E.164 with dial prefix |
| NormalizeEmailAddress | bool | Trims and normalizes email domain/local casing safely |
| MultiValueDelimiter | string? | Splits, trims, and deduplicates delimited multi-value tokens |

## OWASP Ceilings, Hard Field Denylist & FLS

Security controls operate identically across API uploads, background workers (via DataExchangeAmbientContext restored from ActorSnapshotJson), and formula-safe exports.

> [!WARNING]
> **Credential & System Field Immutability**
> 
> DataExchangeSecurityPolicy hard-blocks password hashes, security stamps, API keys, TOTP secrets, audit columns, RowVersion, and any member carrying [AstraSensitive] or [AstraRedact]. Sentinel tokens (such as redacted placeholders) are detected by LooksLikeMaskedSentinel and never overwrite live values during Update/Upsert.

| Safeguard / Mechanism | Enforced Limit or Token | Component |
| --- | --- | --- |
| Upload size cap | 25 MB (26,214,400 bytes) | DataTransferController / OwaspSpreadsheetSecurityValidator |
| Uncompressed ZIP ceiling | 100 MB across OpenXML entries | OwaspSpreadsheetSecurityValidator |
| Archive entry & ratio bounds | Max 1,000 entries; max 100x compression ratio | OwaspSpreadsheetSecurityValidator |
| XML / XXE & macros | DtdProcessing.Prohibit, XmlResolver = null, .xlsm blocked | OwaspSpreadsheetSecurityValidator |
| Formula injection neutralization | Prefixes '= + - @ \t \r \n' neutralized + BiDi stripped | CsvFormulaGuard |
| Hidden metadata sheet | VeryHidden _scripe_meta sheet (SHA-256 SchemaFingerprint validated via TEMPLATE_FINGERPRINT_DRIFT) | SpreadsheetStreamEngine (ClosedXML) & Orchestrator |
| Temp blob retention & lease | 24h artifact TTL; 2h fail-closed TryReserveSlotsAsync lease + orphan recovery | DataTransferArtifactCleanupJob / Orchestrator |

## PBAC Permissions, Feature Flags & Workspace Menu

DataTransferPermissionProvider (7 standard roles including CRM_SALES_REP; 6 roles excluding CRM_SALES_REP for migrations.execute), DataTransferFeatureProvider, DataTransferMenuProvider (RequiresTenantContext = true), and DataTransferDevDataSeeder (Order = 155) enforce [Authorize] + [PermissionRequired] without [AdminOnly] and mount Entity Catalog, Execution History, and Saved Mapping Presets on GenericCrudView with Showing 0-0 of 0 results pagination hardening.

| Permission Key | Provider | Default Roles | Scope |
| --- | --- | --- | --- |
| [datatransfer.jobs.view] | DataTransferPermissionProvider | 7 standard roles (incl. CRM_SALES_REP) | View Entity Catalog, descriptors, templates, job status, artifacts |
| [datatransfer.jobs.manage] | DataTransferPermissionProvider | 7 standard roles (incl. CRM_SALES_REP) | Upload/inspect, dry-run, import, export, cancel active jobs |
| [datatransfer.presets.view] | DataTransferPermissionProvider | 7 standard roles (incl. CRM_SALES_REP) | List tenant saved column-mapping presets |
| [datatransfer.presets.manage] | DataTransferPermissionProvider | 7 standard roles (incl. CRM_SALES_REP) | Create, update, promote default, and delete mapping presets |
| [datatransfer.migrations.execute] | DataTransferPermissionProvider | 6 roles (excludes CRM_SALES_REP) | Execute multi-sheet topological tenant migrations |

> [!NOTE]
> **Tenant-Scoped Execution & Platform Super Admin Flow**
> 
> Every entity, job, preset, and ExternalLegacyKeyMap is tenant-scoped; sovereign platform tables are blocked by DataExchangeSecurityPolicy. When logged in at global Platform level, Platform Super Admins simply pick a target tenant via the header Tenant Switcher (or follow the DataExchangeTenantRequiredCard banner) so the Administration → Data Exchange routes activate safely.

> [!NOTE]
> **Safety Model: Pre-Flight Dry-Run, Partial Chunk Commits & Cooperative Cancel (No Global Rollback)**
> 
> DataTransfer intentionally omits a destructive post-completion global rollback job that could revert concurrent edits. Instead, DryRunAsync catches validation/quota issues before any write; ExecuteImport commits isolated 250-row chunks and emits a downloadable Rejected .xlsx (_RowNumber, _ErrorCode, _ErrorColumn, _ErrorMessage, _CascadeParentRef); and POST /jobs/{id}/cancel reconciles unused quota via ReconcileReservationLeaseAsync while calling DetachPendingOutboxMessages().

## Zero-Coupling Plugin Architecture & Outbox Integration

DataTransfer discovers domain entities via Core abstractions and communicates completion asynchronously through its module Outbox — never referencing sibling module assemblies on backend or frontend.

| Integration Layer | Decoupling Mechanism | Guarantee |
| --- | --- | --- |
| Backend Domain Discovery | IEntityDataExchangeProvider in Core (legacy EfCoreEntityDataExchangeProviderBase unused by current 10 providers) | Zero cross-module .csproj references in DataTransfer.*.csproj; modules opt in via DI |
| Asynchronous Completion Outbox | DataExchangeJobCompletedEvent persisted to datatransfer.outbox_messages on Completed / CompletedWithErrors | Cancelled runs invoke DetachPendingOutboxMessages() so aborted jobs never notify subscribers |
| Frontend Operation Isolation | @core/data-exchange (GenericCrudView entityTypeKey -> DataExchangeToolbarActions + StudioOverlay) | Feature modules (CRM, Identity, PartyKernel) never import @modules/data-transfer |

## Why Entity Catalog Is Read-Only & How Every Surface Works

Operators often wonder why /data-exchange has no manual 'Add Entity' button: entity providers come dynamically from backend DI and custom columns come from /custom-fields, while Jobs and Presets are populated directly from Data Exchange Studio workflows.

| Route | Surface & Edit Model | Why It Works This Way & Available Actions |
| --- | --- | --- |
| /data-exchange | Entities Catalog (Auto-Discovered Read-Only Registry) | Schemas, keys, and quotas come dynamically from DI IEntityDataExchangeProvider + Edition entitlements. Supports Launch Import Studio, dynamic Multi-Sheet Migration, Download Template, and Export Data. |
| /custom-fields | Custom Fields (Tenant Schema Extension) | Tenant custom fields created here auto-inject cf:* columns and OptionSet dropdowns into descriptors, Smart Templates, Dry-Run, Import, and Export without restarting or editing DataTransfer. |
| /data-exchange/jobs | Execution History (Monitor + Launch Studio) | Records queued and synchronous runs initiated from any module toolbar or the Jobs Launch Studio CTA. Shows real API errors, DataExchangeTenantRequiredCard, cooperative Cancel, and Rejected/Export .xlsx download. |
| /data-exchange/presets | Saved Mapping Presets (Create, Default, Reuse, Delete) | Saved during Step 2 (Column Mapping) or launched via Create Preset in Studio. Supports Use Preset in Import Studio (initialPresetId), Set as Default (POST /presets/{id}/default), and soft Delete. |

## Single-Entity Import vs Multi-Sheet Topological Migration (DAG)

Both modes share the same OWASP, normalization, and 250-row chunk engine, while Multi-Sheet Migration unlocks automatically via ComputeRelatedMultiSheetEntityKeys when a module cluster spans two or more authorized parent-child entities.

| Dimension | Single-Entity Import | Multi-Sheet Topological Migration (DAG) |
| --- | --- | --- |
| Scope & Dependency Graph | 1 entity sheet (e.g., only crm.lead or only party.person) | Connected cluster ordered by ParentEntityKeys or shared quota resource/feature: CRM 5-sheet, PartyKernel 3-sheet (Identity entities standalone) |
| UI Discovery Gates (4/4 Required) | Requires DataTransfer.Import + datatransfer.jobs.manage + entity import permission | Auto-enabled in useDataExchangeToolbarViewModel when datatransfer.migrations.execute, DataTransfer.MultiSheetMigration, supportsImport, and relatedMultiSheetEntityKeys.length >= 2 all pass |
| Key Resolution & Ordering | Natural-key lookup, pre-commit Insert ExternalKey conflict guard, & pass-2 self-FK resolution inside 250-row chunks | Kahn's TopologicalSortSheets executes parents before children, propagates sessionResolvedKeys across sheets, and persists per-chunk ExternalLegacyKeyMap (unique composite index) |
| Cascade Failure Handling | Failed rows exported with _RowNumber, _ErrorCode, _ErrorColumn, _ErrorMessage | Failed parent rows defer child rows via PARENT_ROW_FAILED and populate _CascadeParentRef inside the downloadable Rejected .xlsx |

## Dynamic Runtime Behavior vs Hardcoded Security Boundaries

Schema, custom fields, permissions, quotas, and cluster discovery adapt dynamically per tenant and caller, whereas security ceilings and linear-time normalization remain hardcoded against abuse.

| Capability | Classification | Runtime Behavior vs Hardened Boundary |
| --- | --- | --- |
| Entity Catalog, cf:* Columns & OptionSet Dropdowns | 100% Dynamic | Merged per request from DI providers, ICustomFieldBatchDataExchangeBridge, and live DB lookups (<= 5,000 dropdown rows) using backend displayNameEn/Ar first |
| Related Multi-Sheet DAG Cluster | Dynamic Cluster Discovery | ComputeRelatedMultiSheetEntityKeys traverses ParentEntityKeys and shared quota resource/feature edges dynamically filtered by caller PBAC and tenant Edition entitlements |
| PBAC, Editions, FLS & Quotas | Dynamic Policy Enforcement | IRequireFeature on all 8 queries, atomic relational IQuotaCounterService (fail-closed finite EnsureCounterAsync + TryReserveSlotsAsync / ReconcileReservationLeaseAsync), and IRestrictedFieldsResolver + BYOK confidential cf:* protection |
| 17-Rule Normalizer & Security Blacklist | Hardcoded Deterministic Engine | O(n) SpreadsheetValueNormalizer (zero arbitrary user regexes) + DataExchangeSecurityPolicy blacklist + LooksLikeMaskedSentinel cannot be weakened by tenants |
| OWASP Container & Chunk Bounds | Hardcoded Safety Ceilings | 25 MB upload, 100 MB uncompressed / 1,000 entries / 100x ZIP ratio, 250-row chunks/sync cap, 100-row OneTimePassword cap, 50,000 max rows, 24h artifact TTL |

## 9-Stage Deterministic Linear-Time O(n) Execution Order

Enabled DataExchangeTransformRule toggles execute sequentially in deterministic O(n) passes before strict type parsing so MENA scripts, currencies, phone numbers, and timestamps clean consistently across preview, dry-run, and worker commits.

| Stage | Deterministic Operation | Exact Transformation Scope |
| --- | --- | --- |
| Stage 1 | Unicode NFKC & Invisible Controls | Normalizes FormKC compatibility glyphs and strips BiDi / zero-width format characters |
| Stage 2 | Arabic-Indic & Persian Digits | Normalizes Arabic-Indic (٠-٩) and Persian (۰-۹) digits plus decimal ٫ to ASCII before parsing |
| Stage 3 | Canonical Null Placeholders | Maps '-', '—', N/A, #N/A, null, NULL, and Arabic equivalents ('غير متاح', 'لا يوجد') to null |
| Stage 4 | Trim & Whitespace Collapse | Trims outer padding, converts NBSP to spaces, and collapses repeated inline whitespace |
| Stage 5 | MENA Arabic Script Cleanup | Strips Tashkeel (\u064B-\u065F, \u0670) and Tatweel (\u0640); unifies أ/إ/آ/ٱ → ا, ى/ی → ي, ک → ك |
| Stage 6 | Structured CaseMode | Applies None, Lower, Upper, or Title case policy deterministically |
| Stage 7 | Currency & Accounting Numerics | Strips SAR/EGP/AED/USD/EUR/GBP/% and converts accounting '(1,250.50)' or European decimals cleanly |
| Stage 8 | Contact & Multi-Value Channels | Normalizes emails (Trim + Lower), formats E.164 phones with DefaultCountryDialCode, deduplicates delimiters |
| Stage 9 | Typed Parse, UTC & DefaultValue | Applies DefaultValue fallback, parses DateFormat + IANA/Windows SourceTimeZoneId to UTC, rejects malformed cells |

## Edition Entitlement Matrix (EditionSeeder)

Capability availability resolves dynamically through the Entitlements engine based on tenant subscription edition tiers.

| SCRIPE Edition | DataTransfer.Access | DataTransfer.Export | DataTransfer.Import | DataTransfer.MultiSheetMigration |
| --- | --- | --- | --- | --- |
| Platform Free | false | false | false | false |
| Sports Starter | true | true | false | false |
| Standard | true | true | true | false |
| Sports Pro | true | true | true | false |
| Sports Ultra | true | true | true | true |
| Sports Enterprise | true | true | true | true |
| Enterprise | true | true | true | true |

---

## See Also

- [Data Exchange Studio API](../../technical-docs/26-api-reference)
- [SCRIPE Data Exchange Studio](../../commercial-docs/29-modules/data-exchange)
- [Analytics Event Foundation](../../technical-docs/17-module-analytics)
- [Work Management Module](../../technical-docs/16-module-work-management)

