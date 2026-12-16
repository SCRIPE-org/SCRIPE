# SCRIPE Architecture Rules & Arch-Check Catalog

Deterministic architecture constraints validated by `scripe arch-check` (`BE-000`–`BE-051`, `FE-001`–`FE-047`, `MO-001`–`MO-005`).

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
| `BE-050` | Handler Service Locator Prohibited | `critical` | Prohibits `IServiceProvider` injection or service-locator resolution inside Application `*Handler*.cs` classes. |
| `BE-051` | Application EF Core & AspNetCore Boundary | `critical` | Prohibits direct `Microsoft.EntityFrameworkCore*` (`CatalogPricing`, `CustomFields`, `Entitlements`, `Finance` tracked) or `Microsoft.AspNetCore.App` (`CRM`, `DataTransfer` tracked) references in `*.Application.csproj`. |

---

## 2. Frontend Architecture Rules (`scripe arch-check --target frontend`)

### MVVM, UI Primitives, Tokens & Security (`FE-001` – `FE-037`)
| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `FE-001`–`FE-004` | Sub-Module Isolation & MVVM | Strictly `src/modules/{module}/{sub-module}/` (zero root `src/`/`locales/`), 5-layer `View -> ViewModel -> Repository -> Service -> IApiService`. |
| `FE-006`–`FE-018` | DI, Routing & Cross-Module Hygiene | Views/ViewModels never import `IApiService`, `getModuleApiService`, or DTOs (`FE-002`/`FE-012`); pages delegate to Views (`FE-017`); cross-module `di.ts` & sibling isolation (`FE-018`). |
| `FE-019` & `FE-027` | Mandatory `@core/ui/*` Primitives | Prohibits native HTML `<input>`, `<button>`, `<select>`, `<textarea>` in feature UI. |
| `FE-020`–`FE-033` | State, Hooks & React 19 Discipline | Prohibits raw `fetch`/`axios` (`FE-023`), Zustand API server-state caching (`FE-021`/`FE-031`), manual React 19 member deps (`FE-033`), and enforces route 1:1 ownership (`FE-032`). |
| `FE-034` | Domain-First Naming | Prohibits ephemeral `Wave*`, `Phase*`, `Task*`, `Sprint*`, `Ticket*`, `Milestone*` tokens in frontend filenames and E2E specs. |
| `FE-035` | Client Bundle Secret, Raw HTML & Iframe Sandbox Guard | Bans `productionBrowserSourceMaps: true`, secret `NEXT_PUBLIC_*` env vars, unsanitized `dangerouslySetInnerHTML`, and `<iframe>` sandboxes combining `allow-scripts` + `allow-same-origin`. |
| `FE-036` | Cross-Origin `postMessage` Guard | Enforces explicit origin checks on `window.addEventListener("message", ...)` handlers and prohibits wildcard `postMessage(..., "*")`. |
| `FE-037` | Tailwind 4.3.5 Compatibility & Contrast | Allows Tailwind v4 `nx-*/<alpha>` (`color-mix()`), bans removed v3 `*-opacity-*` / non-quarter-step utilities, and bans unbacked `text-white` on light/adaptive surfaces. |

### Data Exchange, Boundaries & Modernization Gates (`FE-038` – `FE-047`)
| Rule ID | Name | Severity | Constraint Enforced |
|---|---|---|---|
| `FE-038` | Centralized Authenticated File Downloads & Safe CSV/XLSX | `critical` | Forbids `window.open(` targeting `/api/` or `/v1/` downloads, raw `fetch(` inside `src/modules/`, `URL.createObjectURL(` for file downloads outside `src/core/common/file-download.ts` (explicitly allowing local image preview components `image-upload-field.tsx` and `useAvatarViewModel.ts`), and client-side SpreadsheetML `.xls` XML builders (`schemas-microsoft-com:office:spreadsheet`). All downloads must flow through `@core/common/file-download.ts` (`downloadBlobFile`, `buildCsvBlobWithBom`) or `@core/ui/data-exchange` (`ReportExportDialog`, `useReportExport`). |
| `FE-039` | Core→Module Runtime Boundary | `critical` | Prohibits static runtime `@modules/*` imports inside `src/core/**` outside the governed bridge/registry allowlist (`@core/services/module-bridges`). |
| `FE-040` | Core UI Direct API & Container Prohibited | `critical` / `warning` | Prohibits `getModuleApiService`/`IApiService`/`apiService` (`critical`) and `getCoreContainer()` (`warning` during transition) inside `src/core/ui/**`. |
| `FE-041` | Effective Security-Scope Query Key Isolation | `warning` | Requires `useQuery`/`useInfiniteQuery` hooks across `core/crud/hooks`, `core/hooks`, and `modules/` (excluding `shared/auth/`) to include effective security/tenant scope in `queryKey` and forbids `?? "host"` / `?? "platform"` / `?? "default"` / `?? "global"` fallbacks. |
| `FE-042` | Mount-Time Write & Global Opacity-0 Stagger Guard | `warning` | Bans `:root[data-animation="moderate"\|"high"]` global `opacity: 0` stagger rules in `globals.css` and unsolicited mount-time API writes or settings mutations inside `useEffect`. |
| `FE-043` | Arabic RTL Physical CSS & Physical-Key Shortcut Guard | `warning` | Bans Ctrl/Meta single-letter `e.key === "k"`/`"z"` shortcuts (require `e.code`; allows `"Enter"`/`"Escape"`/`"Tab"`/`"Backspace"`), `rotate-90 rtl:-rotate-90` pairs, and physical CSS (`ml-`/`mr-`/`pl-`/`pr-`/`sticky left-0`/`space-x-*` without `rtl:space-x-reverse`, skipping `dir="ltr"`/`<bdi>`). |
| `FE-044` | TanStack Query v5 Conditional `isLoading` Trap Guard | `warning` | Flags conditional `useQuery`/`useInfiniteQuery` (`enabled:`) paired with raw `isLoading` instead of unified query-state / `isPending` handling. |
| `FE-045` | Bare `<LoadingSpinner>` View Hijack Prohibition | `warning` | Flags `<LoadingSpinner>` without `size="inline"`/`inline` inside views, route `loading.tsx`, and `generic-crud-view.tsx`. |
| `FE-046` | Accessible Loading Region & Workspace Boundary Hygiene | `warning` | Bans root `aria-hidden` in `loading.tsx` / `*Skeleton*.tsx`, requires `<LoadingRegion>` / `<PageSkeleton>` / `<ModulesLoadingSkeleton>` / `role="status"` / `<output aria-busy>`, bans outer `p-6` in `(workspace-*)/loading.tsx`, and verifies every `(workspace-*)` group defines both `loading.tsx` and `error.tsx`. |
| `FE-047` | Eager Locale Registry & Permission Key Integrity | `warning` / `critical` | Resolves `tsconfig.json` `@modules/*` aliases in `module-registry.ts` to verify eager `locales/index.ts` coverage (`warning` during remediation) and checks `SYSTEM_PERMISSIONS` duplicate key names with conflicting values statically (`critical`). |

---

## 3. Mobile Architecture Rules (`scripe arch-check --target mobile`)
| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `MO-001`–`MO-005` | Flutter Coach App Clean BLoC | Enforces feature-first isolation, BLoC/Repository separation, offline sync contracts, and localization discipline in `SCRIPE-Coach-App`. |
