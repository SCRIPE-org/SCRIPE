# ADR-049: Unified Data Exchange, Branded Reporting & Synchronous Document Generation Architecture

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** SCRIPE Platform Architecture Board
- **Extends:** `ADR-041` (*SCRIPE Data Exchange Studio*, archived under alias `ADR-039-scripe-data-exchange-studio.md`), `ADR-001`, `ADR-005`, `ADR-040`, `ADR-048`
- **Modules Affected:** `Core.Application`, `Core.Infrastructure`, `DataTransfer` (`Domain`, `Application`, `Infrastructure`), `Academy`, `Compliance`, `CRM`, `CustomFields`, `Entitlements`, `Finance`, `Hrms`, `Identity`, `PartyKernel`, `Venue`, `Host/API`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`

---

## 1. Context

Following `ADR-041` (`ADR-039-scripe-data-exchange-studio.md`), which established the `DataTransfer` module for bulk spreadsheet import/export, reporting and transactional document rendering remained fragmented across business modules:
1. **3rd-Party Document Library Sprawl:** Multiple business modules (`CustomFields`, `Entitlements`, `Identity`, `CRM`, `Venue`, `Academy`, `Compliance`) directly referenced or duplicated `QuestPDF`, `ClosedXML`, `CsvHelper`, `DocumentFormat.OpenXml`, and `SkiaSharp` rendering code (`IExportService`, `ExcelExportService`, `PdfExportService`, `CsvExportService`, controller-inline `StringBuilder` CSV builders, and client-side SpreadsheetML `.xls` XML builders in `SCRIPE-Frontend`).
2. **Inconsistent Branding & Contrast Failures:** Static infrastructure branding (`Core.Application.Settings.BrandingSettings`) was conflated with tenant white-label report branding, risking SCRIPE brand leakage on white-label tenant PDFs/workbooks and WCAG contrast failures.
3. **Provider Boundary Ambiguity & Circular DI Risks:** Synchronous transactional documents (invoices, receipts, payslips, statements, certificates) need synchronous rendering without background jobs, while multi-format reports require dataset providers across modules without pulling peer `DbContext` references into `DataTransfer` or creating DI cycles between `ReportOrchestrator`, `IDocumentGenerationService`, and module providers.
4. **Phone vs. CSV Formula Injection Edge Case:** Naive formula neutralization corrupted valid E.164 international phone numbers (`+2010...`) in `.xlsx` cells by injecting literal leading apostrophes, while unguarded CSV/TSV exports risked CWE-1236 formula execution.
5. **Constitutional & CLI Drift:** Governance docs still cited `{Name}.Contracts` projects (violating `BE-001`), hardcoded `.ToTable("Courts", "venue")` schemas (violating `BE-043`), Tailwind `3.4.17` (superseded by `4.3.5`), pre-evolution `DESIGN.md` color hexes, and stale module/CLI counts (`18` modules / `176`–`202` commands vs `21` modules / `204` commands).

---

## 2. Decision

### 2.1 Three-Slice `DataTransfer` Ownership Model

`DataTransfer` is organized into three cohesive vertical slices (`DataTransfer.Application/Slices/` and `DataTransfer.Infrastructure/Slices/`), persisting exclusively in the `"datatransfer"` schema (`data_transfer_jobs`, `saved_mapping_presets`, `external_legacy_key_maps`, `outbox_messages`, `inbox_messages`, `idempotency_receipts`, 6/6 RLS-protected):

1. **`DataExchange` Slice (`IDataExchangeOrchestrator`):** Inspect, dry-run, template generation, single- and multi-sheet DAG import/export, saved mapping presets, rejected workbook generation, and `IEntityDataExchangeProvider` catalog discovery.
2. **`Reporting` Slice (`IReportOrchestrator` & `TransactionalDocumentOrchestrator : IDocumentGenerationService`):** Unified report catalog discovery (`GET /api/v1/reports/catalog`), sync/async report execution (`POST /api/v1/reports/generate`), gated job downloads (`GET /api/v1/reports/jobs/{id}/download`), and synchronous transactional document generation.
3. **`Governance` Slice (`DataTransferExecutionGuard`, `DataTransferJobProcessorJob`, `DataTransferImmediateWorker`, `DataTransferArtifactCleanupJob`, `DataTransferSoftDeleteCleanupJob`, `DataTransferMetrics`):** Bounded fair background execution, OpenTelemetry instrumentation, cooperative/DB cancellation, 24-hour artifact TTL purge, and `AsyncLocal<bool>` re-entrancy guards.

### 2.2 Request-Side vs. Provider-Side Contracts (`Core.Application.Documents` & `DataExchange`)

Per `BE-001`, all cross-module interfaces reside in `Core.Application/Abstractions/`, `Core.Application/DataExchange/`, and `Core.Application/Documents/` (separate `{Name}.Contracts` projects are superseded and prohibited):

| Role | Contract (`Core.Application`) | Implementing Layer | Semantics |
|---|---|---|---|
| **Request-Side Document Port** | `IDocumentGenerationService` (`GenerateTransactionalDocumentAsync`, `GenerateReportDocumentAsync`) | `DataTransfer.Infrastructure` (`TransactionalDocumentOrchestrator`) | Synchronous, stateless rendering for business modules; creates **zero** `DataTransferJob` rows or persisted blobs. |
| **Provider-Side Report Port** | `IReportDatasetProvider` (`ReportDescriptor`, `BuildDatasetAsync(ReportExecutionContext)`) | `Scripe.Module.{Name}.Infrastructure/Reporting/*` (`BE-049`) | Supplies authorized, tenant-scoped `ReportDocumentModel` datasets without coupling `DataTransfer` to module `DbContext`s. |
| **Provider-Side Exchange Port** | `IEntityDataExchangeProvider` | `Scripe.Module.{Name}.Infrastructure/DataExchange/*` (`BE-049`) | Supplies entity descriptors, FLS/PBAC gates, and chunked import/export execution. |
| **Stateless Render Engine** | `IDocumentRenderEngine` (`RenderReportAsync`, `RenderTransactionalDocumentAsync`, `RenderStyledSpreadsheetAsync`) | `Core.Infrastructure/Documents/DocumentRenderEngine` | Pure byte/stream rendering; consumed **only** by `DataTransfer.Infrastructure` and `Core` internals. |

### 2.3 Stateless `Core.Infrastructure/Documents` Engine & `BE-046` Isolation

All third-party document, spreadsheet, and chart libraries (`QuestPDF`, `SkiaSharp`, `CsvHelper`, `DocumentFormat.OpenXml`, `ClosedXML`) are strictly encapsulated inside `Core.Infrastructure/Documents/` and `Core.Infrastructure/DataExchange/`:
- `DocumentRenderEngine` delegates PDF output to `QuestPdfDocumentRenderer` + `SkiaChartRenderer` + `DocumentFontRegistry`, styled/report XLSX output to `SpreadsheetStreamEngine`, and CSV/TSV output to `ScripeCsvWriter`.
- Business modules (`SCRIPE-Backend/src/Modules/*`) and `Host/API/Controllers/` MUST hold **zero** `<PackageReference>` or `using` statements for `QuestPDF`, `ClosedXML`, `CsvHelper`, `DocumentFormat.OpenXml`, or `SkiaSharp` (`BE-046`, `BE-048`), and zero legacy `IExportService` / `ExcelExportService` / `PdfExportService` / `CsvExportService` wrappers.

### 2.4 Zero-Circularity, Normal-RLS & Binary Safety Invariants

1. **Zero Circular DI:** `TransactionalDocumentOrchestrator` (`IDocumentGenerationService`) holds **zero** dependencies on `IReportDatasetProvider`, `IEntityDataExchangeProvider`, `DataTransferDbContext`, or `IArtifactStorageService`. Conversely, `ReportOrchestrator` **never** injects `IDocumentGenerationService`.
2. **Re-Entrancy Fence:** `DataTransferExecutionGuard` uses `AsyncLocal<bool>` scopes (`TryEnterTransactionalDocument`, etc.) to fail closed on recursive orchestration attempts (`DataTransfer.ReentrancyBlocked`).
3. **Normal-RLS Provider Execution:** `ReportOrchestrator` executes every `IReportDatasetProvider.BuildDatasetAsync` strictly under the caller's active tenant DB-RLS context; `IRlsElevationScope` is used **only** for `"datatransfer"` job ledger writes.
4. **Non-Cacheable Binary Commands (`BE-047`):** All `IIdempotentCommand` records returning binary payloads (`DataExchangeBinaryFile`, `GeneratedDocumentFile`, `FileDownloadDto`) MUST set `IsResponseCacheable => false` so binary streams are never persisted in `idempotency_receipts`.
5. **Controller Hygiene (`BE-048`):** Controllers dispatch via AstraFlow CQRS and emit `Response.Headers.XContentTypeOptions = "nosniff"`; controller-inline `StringBuilder` CSV building or binary rendering is prohibited.

### 2.5 Seven Functional `DocumentArtifactClass` Classes & Frontend Convergence

`Core.Application.Documents.DocumentArtifactClass` classifies every generated artifact:
1. `ExecutiveReport` (1) — multi-sheet XLSX / branded QuestPDF with KPI cards & SkiaSharp CVD charts.
2. `OperationalReport` (2) — module operational/audit reports (`academy.operational`, `academy.fees-receivable`, `compliance.audit-report`, `compliance.dashboard`, `crm.commercial-pipeline`, `custom-fields.definitions`, `custom-fields.values`, `entitlements.analytics`, `entitlements.subscriptions`, `identity.audit-logs`, `venue.utilization`).
3. `StructuredDataExport` (3) — styled entity exports with localized headers and `_scripe_meta` round-trip metadata.
4. `ImportTemplate` (4) — validated import workbooks with bilingual guidance sheets.
5. `RejectedWorkbook` (5) — self-healing `_RowNumber`/`_ErrorCode`/`_ErrorColumn`/`_ErrorMessage` workbooks.
6. `TransactionalDocument` (6) — synchronous invoices, receipts, payslips, statements, and certificates (`TransactionalDocumentKind`).
7. `RawMachineData` (7) — UTF-8 BOM CSV/TSV/JSON machine feeds.

On `SCRIPE-Frontend`, all report exports and downloads converge onto `@core/ui/data-exchange` (`ReportExportDialog`, `useReportExport`, `EntityDataTransferTrigger`) and `@core/common/file-download.ts` (`downloadBlobFile`, `buildCsvBlobWithBom`, `parseContentDispositionFilename`, `neutralizeCsvFormulaValue`), prohibiting `window.open` API downloads, module-level `fetch()`, duplicate `URL.createObjectURL` downloaders, and client-side SpreadsheetML `.xls` XML builders (`FE-038`).

### 2.6 Multi-Tenant Branding & White-Label Policy (`DocumentBrandContextResolver`)

- **`Core.Application.Settings.BrandingSettings`** remains static platform-level deployment configuration (`appsettings.json` `"Branding"` section: `PlatformName`, `CookiePrefix`, `CacheInstanceName`, etc.) and does **not** supply per-tenant document branding.
- **`DocumentBrandContextResolver`** resolves per-tenant `DocumentBrandContext` from `ITenantInfoResolver` + `IFeatureChecker` across three explicit modes (`DocumentBrandingMode`):
  - `ScripeDefault` (`Tenancy.Logo.Enabled = false && Tenancy.Branding.Enabled = false`): SCRIPE Relay/Nexus palette (`NexusDocumentPalette`: `#0B0D10`, `#15181C`, `#1F242B`, `#C6FF00` fill + `#0B0D10` ink only, `#4C6200` light accent, `#F7F8F5`, `#CFD4CD`, `#B4232A`, CVD chart palette `["#2A78D6", "#1BAF7A", "#EB6834", "#4A3AA7", "#E34948"]`) and `ShowScripeFooterMark = true`.
  - `CoBranded` (`Tenancy.Logo.Enabled = true && Tenancy.Branding.Enabled = false`): tenant logo + `"<Company> • Powered by SCRIPE"` / Arabic equivalent footer.
  - `TenantWhiteLabel` (`Tenancy.Branding.Enabled = true`): custom primary/secondary colors normalized with WCAG 2.1 `>= 4.5:1` contrast, `ShowScripeFooterMark = false`, `"Organization"` fallback if `CompanyDisplayName` equals `"SCRIPE"` on non-internal tenants, and monogram fallback when `LogoBytes` is null — suppressing 100% of SCRIPE marks and footers.
- **Internal Logo SSRF Shield:** Logos are fetched strictly via `IBlobStorage` (`tenant-logo` / `tenant-logos`) or confined `IFileService` with magic-byte validation (`PNG`/`JPEG`/`WEBP`/`GIF` `<= 2 MB`); arbitrary external HTTP fetches are prohibited.

### 2.7 Phone Number vs. CSV Formula Neutralization Distinction

- **OpenXML `.xlsx` (`SpreadsheetStreamEngine.OpenXmlStyles`):** Valid international phone numbers (`DataExchangeColumnType.Phone` or `IsSafeInternationalPhone` matching `^\+[0-9][0-9 \-\.\(\)]{4,24}$` with no embedded `=`, `@`, `|`, `!`, `;`, `,`, `+`, `\t`, `\r`, `\n` after index 0) are stored as clean text with OpenXML cell `QuotePrefix = true` (`StyleTextQuotePrefix`) — preventing Excel numeric/scientific-notation corruption **without** injecting a literal visible `'` character into the value. All genuinely dangerous formula payloads (`=`, `+cmd`, `-`, `@`, BiDi controls) remain neutralized.
- **RFC-4180 CSV/TSV (`ScripeCsvWriter` & `buildCsvBlobWithBom`):** Because plain delimited text lacks OpenXML `QuotePrefix` metadata, `CsvFormulaGuard.Neutralize` (backend) and `neutralizeCsvFormulaValue` (frontend) unconditionally prefix `'` before any value starting with `=`, `+`, `-`, `@`, `\t`, `\r`, or `\n` (even after leading whitespace or Unicode `Format` invisibles) and emit a UTF-8 BOM (`\uFEFF`) for clean Arabic rendering in Excel.

---

## 3. Enforcement (`scripe arch-check`) & Constitutional Reconciliation

Automated enforcement is implemented in `SCRIPE-Dev-Tools` via `BE-046`, `BE-047`, `BE-048`, `BE-049`, and `FE-038`. Simultaneously, this ADR records the reconciliation of `SCRIPE-Frontend/DESIGN.md`, `.agents/rules/ui-components.md`, `.agents/rules/uat-readiness-and-seeding.md`, `.agents/skills/scripe-contracts-integration/SKILL.md`, `.agents/skills/scripe-backend/SKILL.md`, `.agents/rules/archify-docs-portal-ssot.md`, `.agents/rules/cli-tools.md`, `AGENTS.md`, and `SCRIPE-Docs-Portal/src/data/archify-catalog.ts` onto live repository ground truth (`21` backend modules, `204` CLI commands, Tailwind `4.3.5`, live `globals.css` / `NexusDocumentPalette` tokens).

---

## 4. Consequences

### Positive
- Eliminates 3rd-party document library sprawl across all 21 backend modules and removes legacy client-side `.xls` / unauthenticated download paths across `SCRIPE-Frontend`.
- Guarantees strict WCAG contrast, SSRF-safe internal logo loading, and leak-free white-label tenant isolation across PDF and XLSX outputs.
- Preserves clean international phone strings in `.xlsx` while maintaining strict CWE-1236 defense on `.csv`/`.tsv`.

### Trade-Offs & Mitigations
- **Centralization in `Core.Infrastructure` & `DataTransfer`:** All new report layouts and chart types route through `Core.Application.Documents` contracts; mitigated by declarative `ReportDocumentModel` / `ReportTableSection` / `ReportChartModel` abstractions that let modules add new reports without touching rendering engines.
- **Synchronous Document Size Cap:** `IDocumentGenerationService` executes inline without job persistence and is strictly reserved for bounded transactional documents and small synchronous reports; large analytical datasets must register `IReportDatasetProvider` and spill cleanly to `ReportOrchestrator` background jobs.
