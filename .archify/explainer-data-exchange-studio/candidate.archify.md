# How does SCRIPE Data Exchange Studio Deliver OWASP-Hardened Streaming Excel Imports, Dry-Run Diagnostics, and Partial Commits? {#scripe-data-exchange-studio}

SCRIPE Data Exchange Studio unifies enterprise spreadsheet imports, exports, and background processing across CRM, PartyKernel, and Identity modules using a **4-step Next.js 16 wizard**, a **background floating dock with Sileo notifications**, and an **AstraFlow 2.3.0 streaming engine with immediate worker dispatch**.[](source:dx_overview)

- The backend `OwaspSpreadsheetSecurityValidator` inspects magic bytes, blocks ZIP bombs, neutralizes formula payloads, and enforces `IsImportDeniedField` protections on `CreatedAt`, `UpdatedAt`, and `ModifiedAt` timestamps.[](source:dx_owasp)
- `SpreadsheetStreamEngine` generates 3-tab `.xlsx` templates with embedded SHA-256 schema compatibility hashes, bilingual headers, `cf:*` custom field badges, and live reference lookup sheets.[](source:dx_stream)
- `DataTransferImmediateWorker` delivers `< 50ms` event-driven dispatch via `Channel<Guid>`, cooperative cancellation (`POST /jobs/{id}/cancel`), and real-time `ProcessedRows` / `ProgressPercent` tracking in `DataTransferDbContext`.[](source:dx_worker)
- `DataExchangeOrchestrator` executes dry-run validation, reserves atomic quota leases, and commits valid rows, while the frontend provides zero-config CRUD discovery, floating dock progress, and an ephemeral onboarding vault.[](source:dx_orchestrator)

@answer scope="SCRIPE Data Exchange Studio · 4-Step Wizard · Floating Dock · Immediate Worker · OWASP Security · OpenXML Streaming · Dry-Run & Partial Commit · Quota Leases · Ephemeral Vault · 10 Entity Providers"
@meta locale=en style=editorial quality_profile=showcase
@source dx_overview title="SCRIPE Data Exchange Studio Architecture Overview" url=https://docs.scripe.org/architecture/data-exchange-studio
@source dx_owasp title="OWASP Spreadsheet Security & Formula Neutralization" url=https://docs.scripe.org/security/owasp-spreadsheet-validator
@source dx_stream title="OpenXML SpreadsheetStreamEngine & 3-Tab Templates" url=https://docs.scripe.org/backend/spreadsheet-stream-engine
@source dx_worker title="DataTransferImmediateWorker Channel Queue & Cooperative Cancellation" url=https://docs.scripe.org/backend/data-transfer-immediate-worker
@source dx_orchestrator title="DataExchangeOrchestrator Dry-Run & Partial Commit Engine" url=https://docs.scripe.org/backend/data-exchange-orchestrator
@source dx_providers title="10 Pluggable IEntityDataExchangeProvider Contracts (CRM, Party, Identity)" url=https://docs.scripe.org/backend/entity-data-exchange-providers
@source dx_quota_fls title="Atomic Edition Quota Leases & Field-Level Security Scrubbing" url=https://docs.scripe.org/security/quota-and-fls-governance
@source dx_studio_ui title="GenericCrudView Auto-Discovery & DataExchangeFloatingDock" url=https://docs.scripe.org/frontend/data-exchange-studio-overlay

## How does the 4-step Data Exchange Studio pipeline execute secure streaming imports and exports? {#data-exchange-pipeline}

@sequence id=data-exchange-sequence title="4-Step Streaming Data Exchange, Quota Lease, Immediate Worker & Partial Commit Sequence"
| actor user | Tenant Operator | external |
| actor studio | Studio & Dock | frontend |
| actor owasp | OwaspValidator | security |
| actor worker | ImmediateWorker | backend |
| actor orchestrator | Orchestrator | backend |
| actor quota | QuotaService | security |
| actor db | DataTransferDb | database |
| phase | 1. Multipart Upload & OWASP Stream Inspection |
| user | studio | Upload .xlsx, Multi-Sheet or Launch Export | emphasis |
| studio | owasp | POST /api/v1/data-transfer/{entity}/dry-run | security |
| owasp | orchestrator | Verify Magic Bytes, ZIP Ratio & Sanitize Formulas | emphasis |
| phase | 2. Auto-Map, Schema Hash Check & Dry-Run Diagnostics |
| orchestrator | db | Stage Workbook & Validate 10-Provider Contracts | emphasis |
| db | studio | Return Dry-Run Summary & Custom Field cf:\* Diagnostics | return |
| phase | 3. Channel Worker, Cooperative Cancel & Live Progress |
| user | studio | Enqueue Commit or Export Job (POST /export/jobs) | emphasis |
| studio | worker | Enqueue Job ID via Bounded Channel Queue | emphasis |
| worker | orchestrator | ProcessSingleJobAsync with CancellationToken | emphasis |
| orchestrator | quota | Reserve Atomic Edition Quota Lease | security |
| orchestrator | db | Commit Chunks & Update ProcessedRows/ProgressPercent | emphasis |
| db | studio | Poll Progress (2s) to FloatingDock & Progress Bar | return |
| phase | 4. Recovery Loop, Ephemeral Vault & Sileo Alerts |
| user | studio | Optional: Cancel Job (POST /jobs/{id}/cancel) | security |
| studio | worker | Cancel CancellationTokenSource & Reconcile Quota | security |
| orchestrator | db | Persist Valid Rows + Generate Rejected .xlsx | emphasis |
| db | studio | Sileo Alerts, Download Artifacts & Ephemeral Vault | return |

@steps id=data-exchange-steps
| st_upload | Upload & Zero-Config Discovery | Operator triggers Import/Export from GenericCrudView auto-discovered toolbar. | data-exchange-sequence | user |
| st_owasp | OWASP Security & Timestamp Protection | Validator verifies file signatures, prevents ZIP bombs, and enforces ExportOnly timestamps. | data-exchange-sequence | owasp |
| st_dryrun | Auto-Map & 10-Provider Dry-Run | Orchestrator validates schema hash, resolves cf:\* custom fields, and reports cell diagnostics. | data-exchange-sequence | orchestrator |
| st_worker | Channel Dispatch & Progress | Immediate worker picks up jobs with sub-50ms latency and streams live ProcessedRows progress. | data-exchange-sequence | worker |
| st_commit | Partial Commit, Cancel & Recovery | Valid records commit atomically, cooperative cancel releases quota, and errors export to .xlsx. | data-exchange-sequence | db |

The pipeline separates validation from persistence through a staged two-phase protocol. Operators inspect row-level diagnostics during dry-run preview before committing a single record to the database.[](source:dx_orchestrator)

| Pipeline Stage | Core Component | Execution Behavior | Operational Guarantee |
| --- | --- | --- | --- |
| 1. Auto-Discovery & Upload {#stage-template} | `GenericCrudView` & `SpreadsheetStreamEngine` | Auto-detects `entityTypeKey` and generates 3-tab `.xlsx` with `cf:*` badges | {good:Zero-config auto-discovery} |
| 2. Security & Timestamp Gate {#stage-security} | `OwaspSpreadsheetSecurityValidator` | Blocks macros, ZIP bombs, formula injection, and rejects timestamp tampering | {good:OWASP & ExportOnly locked} |
| 3. Dry-Run & Hash Check {#stage-dryrun} | `DataExchangeOrchestrator` | Validates required fields, foreign keys, enums, and SHA-256 template fingerprint | {good:Non-destructive preview} |
| 4. Immediate Worker Queue {#stage-worker} | `DataTransferImmediateWorker` | Dispatches jobs via `Channel<Guid>` (under 50ms) with cooperative cancellation | {good:Instant async execution} |
| 5. Partial Commit & Dock {#stage-commit} | `IEntityDataExchangeProvider` & `DataExchangeFloatingDock` | Commits valid chunks, streams `ProcessedRows`, and outputs rejected rows `.xlsx` | {good:Self-service error recovery} |

## How do the Backend Orchestrator and Entity Providers enforce OWASP security, quota leases, and FLS? {#backend-governance-security}

@facts id=data-exchange-facts
| Sovereign Schema | Isolated datatransfer schema managing DataTransferJob with ProcessedRows and DataTransferRowError |
| OWASP Protection | Blocks =, +, -, @, tab, and CR/LF formula triggers on import, export, and rejected workbooks |
| Timestamp Protection | IsImportDeniedField forces CreatedAt, UpdatedAt, and ModifiedAt to ExportOnly status |
| Compatibility Lock | SHA-256 schema fingerprint prevents importing outdated spreadsheet templates |
| Immediate Worker | System.Threading.Channels.Channel bounded queue delivers under 50ms dispatch with cooperative cancellation |
| Cooperative Cancel | POST /jobs/{id}/cancel signals CancellationTokenSource and releases reserved quota leases |
| Quota Governance | IQuotaCounterService reserves atomic edition leases before batch persistence and reconciles on cancel |
| Field-Level Security | IRestrictedFieldsResolver strips unauthorized columns from templates and payloads |
| 10 Entity Providers | Complete parity across 5 CRM, 3 PartyKernel, and 2 Identity user and admin providers |
| Onboarding Vault | Ephemeral one-time credential export for bulk Identity user and admin provisioning |

Every module integrates with the central `DataExchangeOrchestrator` by implementing `IEntityDataExchangeProvider`. Cross-cutting security, edition quotas, and field-level redaction execute uniformly before domain handlers run.[](source:dx_providers)

@callout level=note title="Zero Formula Injection, Timestamp Integrity & Ephemeral Vault (OWASP A03 / A04)"
All exported and rejected spreadsheet cells starting with `=`, `+`, `-`, or `@` are automatically prefixed with a single quote to prevent execution. Audit timestamps (`CreatedAt`, `UpdatedAt`, `ModifiedAt`) are marked `ExportOnly` via `IsImportDeniedField` to prevent historical data tampering. Bulk user and admin imports return temporary passwords once in an ephemeral memory response and never store plaintext credentials.[](source:dx_owasp)

| Governance Layer | Backend Service | Enforcement Mechanism | Security Outcome |
| --- | --- | --- | --- |
| OWASP File Gate {#gov-owasp} | `OwaspSpreadsheetSecurityValidator` | Magic-byte header check, ZIP ratio guard, formula neutralization | {good:OWASP A03/A04 compliant} |
| Timestamp Hardening {#gov-timestamp} | `DataExchangeSecurityPolicy` | `IsImportDeniedField` denies inbound `CreatedAt`, `UpdatedAt`, `ModifiedAt` | {good:Audit trail integrity} |
| Immediate Worker & Queue {#gov-worker} | `DataTransferImmediateWorker` | Event-driven `Channel<Guid>` worker with cancellation token registry | {good:Sub-50ms async dispatch} |
| Cooperative Cancellation {#gov-cancel} | `IDataTransferCancellationRegistry` | Signals in-flight tokens and reconciles `QuotaReservationLease` capacity | {good:Zero orphaned allocations} |
| Edition Quota Lease {#gov-quota} | `IQuotaCounterService` | Pre-commit atomic lease reservation with partial rollback adjustment | {good:Zero quota bypass} |
| Field-Level Security {#gov-fls} | `IRestrictedFieldsResolver` | Prunes restricted columns from templates, exports, and import maps | {good:Zero PII leakage} |
| 5 CRM Providers {#gov-crm} | `CRM.Application` Providers | Leads, Opportunities, Accounts, Contacts, and Activities batch upserts | {good:100% CRM coverage} |
| 3 Party Providers {#gov-party} | `PartyKernel` Providers | Person, Organization, and normalized `party.contact-point` providers | {good:Unified master directory} |
| 2 Identity Providers {#gov-identity} | `Identity` Providers | User and Admin provisioning with role guards and Ephemeral Vault | {good:Zero plaintext storage} |
| Audit & Blob Storage {#gov-audit} | `DataTransferDbContext` & `IBlobStorage` | Stores `ProcessedRows` counters and stages encrypted blobs | {good:Full compliance lineage} |

## How does the Frontend GenericCrudView, Floating Dock, and Studio Overlay power interactive self-service recovery? {#frontend-studio-recovery}

`GenericCrudView` auto-discovers `effectiveDataExchange` from `config?.dataExchange ?? { entityKey: config.entityTypeKey }`, mounting `DataExchangeToolbarActions` with zero boilerplate. Active jobs stream live progress to `DataExchangeFloatingDock` and trigger Sileo notifications upon completion.[](source:dx_studio_ui)

| Studio Wizard Step | Frontend Component | User Experience & Controls | Architectural Benefit |
| --- | --- | --- | --- |
| Zero-Config Discovery {#ui-toolbar} | `GenericCrudView` & Toolbar | Auto-discovers `entityTypeKey`, mounting Import/Export buttons | {good:Zero manual wiring} |
| Step 1: Template & Source {#ui-step1} | `DataExchangeStudioOverlay` | Drag-and-drop `.xlsx`/`.csv` upload, multi-sheet, and mode selector | {good:Instant template download} |
| Step 2: Column Mapping {#ui-step2} | `DataExchangeStudioOverlay` | Auto-matches bilingual headers, `cf:*` custom fields, and hash check | {good:Blocks stale templates} |
| Step 3: Dry-Run Grid {#ui-step3} | `DataExchangeStudioOverlay` | Cell-level error diagnostics, valid vs invalid counters, and badges | {good:Pre-commit transparency} |
| Step 4: Partial Commit {#ui-step4} | `DataExchangeStudioOverlay` | Atomic batch commit, rejected rows download, and Ephemeral Vault | {good:Iterative re-upload loop} |
| Background Floating Dock {#ui-dock} | `DataExchangeFloatingDock` | 2s polling, live progress bar, Cancel CTA, and Sileo alerts | {good:Non-blocking workflow} |
| Admin Hub Monitor {#ui-hub} | `DataExchangeAdminHubView` | Cross-tenant job monitor, progress bars, cancellation, and download CTAs | {good:Total operations visibility} |

- [x] Clean Architecture `.NET 10` `DataTransfer` module and `Next.js 16` Studio overlay implemented.
- [x] Backend and frontend builds passing with zero compiler errors.
- [x] `DataTransferDbContext` migrations applied with `ProcessedRows` column across SQL Server, Oracle, and PostgreSQL.
- [x] Import, export, and cancel permissions registered in `IModulePermissionProvider` and seeded.
- [x] Data Exchange feature flags activated for enterprise editions in `EditionSeeder`.
- [x] Entity quota counters enforced via `IQuotaCounterService` with lease reconciliation on cancellation.
- [x] Toolbar actions auto-discovered in `GenericCrudView` across CRM, Party, and Identity routes.
- [x] Three-tab `.xlsx` templates verified with live lookups, `cf:*` custom fields, and SHA-256 hashes.
- [x] `DataTransferImmediateWorker` verified with `Channel<Guid>` under 50ms latency and cooperative cancel.
- [x] Partial commit flow verified with downloadable rejected `.xlsx` re-upload loop.
- [x] `DataExchangeFloatingDock` verified with 2s polling, live progress bars, and Sileo alerts.
- [x] Ephemeral onboarding credentials vault verified for bulk Identity user and admin imports.
- [x] Archify explainer, architecture, and workflow diagrams verified and registered in `SCRIPE-Docs-Portal`.
