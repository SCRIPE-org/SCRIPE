# SCRIPE Architecture Rules & Arch-Check Catalog

Deterministic architecture constraints validated by `scripe arch-check` (`BE-000`–`BE-049`, `FE-001`–`FE-038`, `MO-001`–`MO-005`).

---

## 1. Backend Architecture Rules (`scripe arch-check --target backend`)

### Core Structure, Domain & Persistence (`BE-000` – `BE-045`)
| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `BE-000` | Owned CQRS / Mapping | AstraFlow-owned mediator and compile-time mapper only; `MediatR` and `AutoMapper` are retired. |
| `BE-001` | 3-Project Module Boundary | Every module contains strictly `.Domain`, `.Application`, and `.Infrastructure` (no `{Name}.Contracts` projects; shared cross-module contracts live in `Core.Application/Abstractions/`, `Core.Application/DataExchange/`, or `Core.Application/Documents/`). |
| `BE-002`–`BE-005` | Domain & Entity Purity | Entities inherit `AuditableEntity`, use `Guid` PKs, avoid domain infrastructure leaks, and enforce Result pattern (`Result<T>` / `Result`). |
| `BE-008`–`BE-019` | Clean Dependencies & Queries | Zero cross-module project/DbContext refs, `AsNoTracking()` on reads, zero business exceptions, no virtual lazy navigation leaks. |
| `BE-021`–`BE-035` | Controller, Security & Idempotency | `[BelongsToModule]`, `[Resource]`, `[PermissionRequired]`, `IRequireFeature`, `EncryptedGuidModelBinder`, zero cross-module EF FKs (`BE-034`), and `IIdempotentCommand` ambient key resolution (`BE-035`). |
| `BE-036` | Domain-First Naming | Prohibits ephemeral `Wave*`, `Phase*`, `Task*`, `Sprint*`, `Ticket*`, `Milestone*` tokens in backend files and C# symbols. |
| `BE-037`–`BE-042` | Encryption, Audit & Redaction | Prohibits plaintext GUID fallback on encrypted wire IDs, enforces `[AuditRedacted]` (`BE-040`), FLS (`IHasRestrictableFields`), and `IAutoRegisteredJob` registration. |
| `BE-043` | Multi-DB 3-Provider Parity | Enforces matching `SqlServer`/`PostgreSql`/`Oracle` migration counts and `.Designer.cs` `BuildTargetModel` parity; forbids unguarded `HasColumnType("jsonb")` and hardcoded `.ToTable(..., "schema")` in shared configs. |
| `BE-044`–`BE-045` | Coarse RLS & Bound-Grant AuthZ | Enforces `RlsPolicyRegistry` coverage and Bound-Grant operational scope invariants. |

### Data Exchange, Reporting & Document Generation Rules (`BE-046` – `BE-049`)
| Rule ID | Name | Severity | Constraint Enforced |
|---|---|---|---|
| `BE-046` | No 3rd-Party Document Libraries in Business Modules | `critical` | Forbids `<PackageReference>` or `using` of `QuestPDF`, `ClosedXML`, `CsvHelper`, `DocumentFormat.OpenXml`, or `SkiaSharp` inside `SCRIPE-Backend/src/Modules/*`. All technical document rendering belongs strictly in `Core.Infrastructure/Documents` (`IDocumentRenderEngine`), orchestrated via `DataTransfer` (`IDocumentGenerationService` / `IReportOrchestrator`). |
| `BE-047` | Non-Cacheable Binary/Report Commands | `critical` | Requires `IsResponseCacheable => false` on `IIdempotentCommand` records returning binary file/report payloads (`DataExchangeBinaryFile`, `GeneratedDocumentFile`, or `FileDownloadDto`) so binary streams are never persisted in `idempotency_receipts`. |
| `BE-048` | No Controller-Inline CSV/Document Rendering | `critical` | Forbids controller-inline `StringBuilder` CSV construction or direct `QuestPDF`/`ClosedXML`/`DocumentFormat.OpenXml` rendering inside `SCRIPE-Backend/src/Host/API/Controllers/`. Controllers must dispatch via AstraFlow CQRS to `IDocumentGenerationService` or `IReportOrchestrator`. |
| `BE-049` | Infrastructure Placement for Exchange & Report Providers | `critical` | Requires all `IEntityDataExchangeProvider` and `IReportDatasetProvider` implementations inside `SCRIPE-Backend/src/Modules/*` to reside in `*.Infrastructure` (never in `*.Application`) so `DbContext` queries and DB-RLS stay isolated in Infrastructure. |

---

## 2. Frontend Architecture Rules (`scripe arch-check --target frontend`)

### MVVM, UI Primitives, Tokens & Security (`FE-001` – `FE-037`)
| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `FE-001`–`FE-004` | Sub-Module Isolation & MVVM | Strictly `src/modules/{module}/{sub-module}/` (zero root `src/`/`locales/`), 5-layer `View -> ViewModel -> Repository -> Service -> IApiService`. |
| `FE-006`–`FE-018` | DI, Routing & Cross-Module Hygiene | Views/ViewModels never import `IApiService`, `getModuleApiService`, or DTOs (`FE-002`/`FE-018`); pages delegate to Views (`FE-017`). |
| `FE-019` & `FE-027` | Mandatory `@core/ui/*` Primitives | Prohibits native HTML `<input>`, `<button>`, `<select>`, `<textarea>` in feature UI. |
| `FE-020`–`FE-033` | State, Hooks & React 19 Discipline | Prohibits raw `fetch`/`axios` (`FE-023`), Zustand API server-state caching (`FE-021`/`FE-031`), manual React 19 member deps (`FE-033`), and enforces route 1:1 ownership (`FE-032`). |
| `FE-034` | Domain-First Naming | Prohibits ephemeral `Wave*`, `Phase*`, `Task*`, `Sprint*`, `Ticket*`, `Milestone*` tokens in frontend filenames and E2E specs. |
| `FE-035`–`FE-036` | Locale & Design System Parity | Enforces EN/AR dictionary parity (`scripe validate-locales`), flat matte card anatomy, and `--nx-*` token usage. |
| `FE-037` | Tailwind 4.3.5 Compatibility & Contrast | Bans `nx-*/<alpha>` opacity suffixes on CSS-variable tokens, removed v3 `*-opacity-*` / non-quarter-step utilities, and unbacked `text-white` on light/adaptive surfaces. |

### Centralized Download & Spreadsheet Export Security (`FE-038`)
| Rule ID | Name | Severity | Constraint Enforced |
|---|---|---|---|
| `FE-038` | Centralized Authenticated File Downloads & Safe CSV/XLSX | `critical` | Forbids `window.open(` targeting `/api/` or `/v1/` downloads, raw `fetch(` inside `src/modules/`, `URL.createObjectURL(` for file downloads outside `src/core/common/file-download.ts` (explicitly allowing local image preview components `image-upload-field.tsx` and `useAvatarViewModel.ts`), and client-side SpreadsheetML `.xls` XML builders (`schemas-microsoft-com:office:spreadsheet`). All downloads must flow through `@core/common/file-download.ts` (`downloadBlobFile`, `buildCsvBlobWithBom`) or `@core/ui/data-exchange` (`ReportExportDialog`, `useReportExport`). |

---

## 3. Mobile Architecture Rules (`scripe arch-check --target mobile`)
| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `MO-001`–`MO-005` | Flutter Coach App Clean BLoC | Enforces feature-first isolation, BLoC/Repository separation, offline sync contracts, and localization discipline in `SCRIPE-Coach-App`. |
