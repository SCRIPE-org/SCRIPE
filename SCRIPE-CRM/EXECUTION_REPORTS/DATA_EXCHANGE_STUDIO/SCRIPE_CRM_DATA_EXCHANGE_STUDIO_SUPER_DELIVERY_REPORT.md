# SCRIPE Data Exchange Studio — Super Delivery Report

- **Ticket / Milestone:** `DATA_EXCHANGE_STUDIO`
- **UX Audit Verdict:** `UX APPROVED` (`@ux-journey-reviewer`, Swarm Board `#140` — 26/26 `1440x900` PNGs verified)
- **PM Release Decision:** `RELEASE APPROVED` (`@pm-director`, Swarm Board `#142`)
- **Architecture Decision Record:** [ADR-039-scripe-data-exchange-studio.md](file:///d:/01_PROJECTS/SCRIPE/docs/adr/ADR-039-scripe-data-exchange-studio.md)
- **Visual Showcase Artifact:** [data_exchange_studio_showcase.md](file:///C:/Users/seifmoustafa/.gemini/antigravity/brain/5be28d43-7588-4c64-8a57-5c5f55823949/data_exchange_studio_showcase.md)
- **Docs Portal Single Source of Truth (`/archify`):** [scripe-data-exchange-studio.html](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Docs-Portal/public/archify-hub/scripe-data-exchange-studio.html)

---

## 1. Executive Summary

**SCRIPE Data Exchange Studio** is a production-hardened, metadata-driven enterprise data exchange platform delivering bulk import, formula-safe `.xlsx`/`.csv`/`.tsv` export, topological multi-sheet DAG migration, deterministic linear-time `O(n)` MENA & enterprise normalization, pre-flight dry-run simulation, atomic quota lease enforcement, background execution with live cancellation, and self-healing Rejected Workbook (`.xlsx`) recovery across `SCRIPE-Backend` (`.NET 10` + `AstraFlow 2.3.0`), `SCRIPE-Frontend` (`Next.js 16` + `React 19` + `GenericCrudView<T>` + Nexus Tokens), `SCRIPE-Dev-Tools`, and `SCRIPE-Docs-Portal` (`/archify` SSOT).

Wave 2/3 enhancements upgraded the entire implementation across four critical axes:
1. **3-Route 5-Layer SOLID MVVM Admin Module:** Replaced the monolithic legacy view with dedicated sub-modules (`@modules/admin/data-transfer/{entities,jobs,presets}`) rendered inside unified `GenericCrudView<T>` (`Table`, `CardGrid`, `SplitPane`) backed by `DataTransferMenuProvider` (`3` child menu routes) and backend `Search`/`Status` filtering.
2. **Clean 1-Button CRM Toolbar Integration:** Replaced multi-button CRM header clutter across all 5 CRM views (`Leads`, `Opportunities`, `Accounts`, `Contacts`, `Activities`) with a single compact `@core/ui/dropdown-menu` trigger (`Data Exchange ▾`) inside `CrmSectionHeader` (`hideToolbarActions: true`).
3. **`O(n)` MENA & Enterprise Normalization Engine:** Implemented all 17 declarative `DataExchangeTransformRule` capabilities across `SpreadsheetValueNormalizer` (zero user-supplied regexes, zero ReDoS), all 10 `CRM`/`PartyKernel`/`Identity` providers, and `ColumnNormalizationPopover.tsx` live `Raw → Normalized` client preview.
4. **Background Worker Tenant Context & Cancellation Safety:** Fixed background immediate dispatch (`Channel<Guid>`) via `.IgnoreQueryFilters()` -> `DataExchangeAmbientContext.Begin(snapshot)` and `DbUpdateConcurrencyException` reload recovery, alongside Single-DB `DatabaseOptions.GetModuleProvider` resolution.

---

## 2. 11-Point Definition of Done Verification Matrix (`11/11 PASS`)

| # | DoD Criterion | Verification Evidence | Status |
|---|---|---|---|
| 1 | Code implemented (.NET 10 Clean Architecture + Next.js 16 MVVM + CLI/Codegen + Archify SSOT) | 3-project `DataTransfer` module, `Core.Application/Infrastructure.DataExchange`, 10 hardened entity providers, `@core/data-exchange` Studio, 3-route `@modules/data-transfer` MVVM module, compact CRM dropdowns, CLI/Codegen/Studio templates, 3 `/archify` SSOT artifacts | **PASS** |
| 2 | Builds and automated tests passing | `logs/05-backend-debug-build.log` (`0` errors); `logs/03-backend-tests-release.log` (`2,094` BE tests + `558` DevTools tests passed, `0` failed, `7` pre-existing container skips); `logs/04-frontend-vitest.log` (`137/137`); `logs/06-frontend-prod-build.log` (`FRONTEND_BUILD_EXIT=0`, `TSC_EXIT=0`, `OXLINT_EXIT=0`, `DT_VITEST_EXIT=0` `46/46`, `ARCH_FE_EXIT=0`); `logs/07-docs-portal-build.log` (`0` errors) | **PASS** |
| 3 | Database migrations verified (SQL Server, Oracle, PostgreSQL) | Multi-provider EF Core migrations for `DataTransfer`, `Entitlements` (`AddQuotaReservationLeases`), and `Identity` (`AddUserBulkOnboardingParity`); live SQL Server migrated and seeded (`logs/08-idempotent-db-seed-2x.log`) | **PASS** |
| 4 | Permissions registered, seeded, and enforced | `DataTransferPermissionProvider` registers `datatransfer.jobs.view`, `datatransfer.jobs.manage`, `datatransfer.presets.view`, `datatransfer.presets.manage`, `datatransfer.migrations.execute`; backend `[PermissionRequired]` + frontend `PAGE_PERMISSIONS` enforced (`@sec-pbac-tenant` `#127`) | **PASS** |
| 5 | Features activated per Edition in Entitlements | `DataTransferFeatureProvider` + `EditionSeeder.cs` configure `DataTransfer.Access`, `DataTransfer.Import`, `DataTransfer.Export`, and `DataTransfer.MultiSheetMigration` | **PASS** |
| 6 | Quotas configured & Hard Pre-Flight Quota Block verified | Per-resource `QuotaReservationLease` (`Entitlements`) + pre-flight net-new simulation blocks over-quota batches cleanly on finite Pro tenant (`/admins`: `3` net new vs `0` of `25` remaining, `11-studio-hard-quota-block-enforcement.png`) | **PASS** |
| 7 | Menus & routes accessible | `DataTransferMenuProvider` registers Administration -> `Data Exchange` with 3 child items (`/admin/data-exchange`, `/admin/data-exchange/jobs`, `/admin/data-exchange/presets`); verified in SQL Server `[identity].[MenuItems]` (`Cnt = 1` each, `logs/08-idempotent-db-seed-2x.log`) | **PASS** |
| 8 | Production/reference seeders verified | `DataTransferModuleSeeder` (Order `100`) idempotently applies `DataTransfer` migrations across configured provider | **PASS** |
| 9 | Rich development data available & idempotent | `DataTransferDevDataSeeder` (Order `155`) seeds deterministic mapping presets + initial job history for Al-Ahly SC; verified idempotent across 2x consecutive `scripe db seed --dev` runs (`SEED_PASS_1_EXIT=0`, `SEED_PASS_2_EXIT=0`, `logs/08-idempotent-db-seed-2x.log`) | **PASS** |
| 10 | Real browser UAT completed with 26 `1440x900` PNGs | Unmocked Playwright Chromium (`logs/09-playwright-uat.log`: `2 passed (49.6s)`, `0` failed, `0` skipped) captured 26 `1440x900` PNGs verified via `read_file` and approved **`UX APPROVED`** by `@ux-journey-reviewer` (`#140`) | **PASS** |
| 11 | Super Delivery Report & Evidence Pack mirrored to Brain | Report, showcase, logs `01`–`09`, 26 screenshots, and standalone/full `.zip` packs written to `SCRIPE-CRM` and Brain | **PASS** |

---

## 3. 17-Rule `O(n)` MENA & Enterprise Normalization Matrix

All 17 transform options on `Core.Application.DataExchange.DataExchangeTransformRule` execute in deterministic linear time `O(n)` with **zero user-supplied regexes** (`@sec-owasp-upload` ReDoS-free verified `#124`) on the backend (`SpreadsheetValueNormalizer`) and render instant live `Raw → Normalized` previews on the frontend (`mapping-validation.ts` + `ColumnNormalizationPopover.tsx`):

| # | `DataExchangeTransformRule` Property | Default | Deterministic `O(n)` Normalization Behavior (BE & FE Parity) |
|---|---|---|---|
| 1 | `Trim` | `true` | Trims leading & trailing Unicode whitespace characters |
| 2 | `CollapseWhitespace` | `true` | Collapses consecutive horizontal whitespace / tabs / NBSP into a single ASCII space |
| 3 | `CanonicalizeNullTokens` | `true` | Maps spreadsheet placeholders (`N/A`, `null`, `NULL`, `-`, `--`, `—`, `لا يوجد`, `غير متوفر`) to `null` |
| 4 | `NormalizeUnicodeCompatibility` | `true` | Applies NFKC compatibility normalization and strips zero-width / BiDi control characters (`U+200B..U+200F`, `U+202A..U+202E`, `U+2066..U+2069`) |
| 5 | `StripArabicDiacritics` | `true` | Strips Arabic tashkeel / harakat (`U+064B..U+065F`, `U+0670`) and tatweel (`U+0640`) and converts Arabic-Indic (`٠-٩`) & Eastern Arabic-Indic (`۰-۹`) digits to ASCII `0-9` |
| 6 | `NormalizeArabicLetters` | `false` | Canonicalizes Alef (`أ إ آ -> ا`), Alef Maksura (`ى -> ي`), and Teh Marbuta (`ة -> ه`) for lookup/deduplication tolerance |
| 7 | `CaseMode` | `null` | Enumerated casing (`None`, `Lower`, `Upper`, `Title`) for codes, ISO tags, and proper nouns |
| 8 | `Uppercase` | `false` | Legacy boolean flag unified into `CaseMode = Upper` |
| 9 | `Lowercase` | `false` | Legacy boolean flag unified into `CaseMode = Lower` |
| 10 | `DefaultValue` | `null` | Supplies fallback literal when normalized cell value is null or empty |
| 11 | `DateFormat` | `null` | Deterministic MENA/ISO date parsing (`dd/MM/yyyy`, `yyyy-MM-dd`, Arabic-Indic digits, Excel serial OADate) -> UTC |
| 12 | `SourceTimeZoneId` | `null` | Converts timezone-naive spreadsheet timestamps from declared IANA/Windows zone (e.g. `Africa/Cairo`, `Asia/Riyadh`) to strict UTC |
| 13 | `StripCurrencyAndGrouping` | `true` | Strips MENA & ISO currency tokens (`SAR`, `EGP`, `AED`, `USD`, `ر.س`, `ج.م`, `$`) and thousands separators while respecting Arabic decimal separator |
| 14 | `ConvertAccountingNegatives` | `true` | Converts accounting parenthesized numbers (`(1,250.50)` -> `-1250.50`) cleanly |
| 15 | `DefaultCountryDialCode` | `null` | Prepends MENA/international country dial code (`+20`, `+966`, `+971`, etc.) to local mobile numbers (e.g. `01011223344 -> +201011223344`) |
| 16 | `NormalizeEmailAddress` | `true` | Trims, lowercases, and strips mailto prefixes / whitespace from email strings prior to validation |
| 17 | `MultiValueDelimiter` | `null` | Splits multi-value tag/collection cells cleanly on `,`, `;`, `|`, or Arabic comma `،` |

---

## 4. 16-Member Gemini 4 Swarm Roster & Wave 1/2/3 Sign-Off Ledger

| # | Roster Member | Role | Active Model | Key Wave 2 / Wave 3 Sign-Offs |
|---|---|---|---|---|
| 1 | `coordinator` | Lead Orchestrator | `gemini-pro-orchestrator` | Coordinated Wave 1 implementation, Wave 2 audit, Wave 3 Playwright visual polish & releases |
| 2 | `pm-director` | Principal PM Release Gatekeeper | `gemini-4-carbon-high` | Scope lock (`#65`) & final Wave 3 **`RELEASE APPROVED`** (`#142`) |
| 3 | `pm-goal-planner` | Requirements & 11-Point DoD Planner | `gemini-4-hydrogen-high` | Mapped 11-Point DoD, 17 normalization requirements & Wave 1–3 decomposition (`#110`) |
| 4 | `arch-guardian` | Clean Architecture & AstraFlow Auditor | `gemini-4-carbon-high` | **APPROVED** (`#125`): `0` arch errors (`92/100`), `0` missing locales (`18,298` keys), Single-DB fix, 3-route MVVM parity |
| 5 | `backend-reviewer` | .NET 10 CQRS & AstraFlow Reviewer | `gemini-4-carbon-high` | **APPROVED** (`#126`): `.IgnoreQueryFilters()` ambient context, `DbUpdateConcurrencyException` recovery, `[AstraGenerateMapping]` |
| 6 | `frontend-reviewer` | Next.js 16 MVVM & `@core/ui/*` Reviewer | `gemini-4-argon-high` | **APPROVED** (`#117`): 5-layer SOLID MVVM (`100/100`), `0` raw HTML controls, `@core/ui/*` KPI cards, compact CRM dropdowns |
| 7 | `be-crm-dev` | CRM Providers & Lookup Specialist | `gemini-4-hydrogen-xhigh` | Delivered all 5 CRM providers + `cf:` normalization & Lookup safety (`#116`) |
| 8 | `be-party-identity-dev` | PartyKernel & Identity Onboarding Dev | `gemini-4-hydrogen-xhigh` | Hardened all 10 providers with `O(n)` MENA normalization & `cf:` `Id` auto-inclusion (`#118`) |
| 9 | `be-db-migrations-dev` | Multi-DB, Normalizer & Seeding Dev | `gemini-4-hydrogen-xhigh` | Delivered `DatabaseOptions` Single-DB fix, 17-rule `SpreadsheetValueNormalizer`, Worker fix, `DataTransferMenuProvider` (`#113`) |
| 10 | `fe-crm-views-dev` | CRM Toolbar & PartyKernel Integration Dev | `gemini-4-hydrogen-xhigh` | Migrated all 5 CRM views to 1-button `Data Exchange ▾` in `CrmSectionHeader` (`#111`) |
| 11 | `fe-admin-devtools-dev` | Admin MVVM Module & Studio UX Dev | `gemini-4-hydrogen-high` | Built 3-route `@modules/data-transfer` MVVM module, fixed `:5035` DI/error mapping & `"use client"` (`#114`, `#131`, `#133`) |
| 12 | `sec-owasp-upload` | OWASP Upload, ReDoS & BiDi Auditor | `gemini-4-hydrogen-xhigh` | **APPROVED** (`#124`): Verified magic-byte, ZIP bomb, formula injection, BiDi stripping, zero regex `O(n)` normalizer |
| 13 | `sec-pbac-tenant` | PBAC, FLS, Quotas & Tenant Auditor | `gemini-4-hydrogen-high` | **APPROVED** (`#127`): Verified 5 permissions, controller guards, `PAGE_PERMISSIONS`, tenant filters, `ExportOnly` audit fields |
| 14 | `ux-journey-reviewer` | Senior UI/UX, Nexus & RTL Expert | `gemini-4-argon-high` | **`UX APPROVED`** (`#140`): Inspected all 26 `1440x900` PNGs after final polish; `0` clipping/contrast/RTL defects |
| 15 | `qa-backend-api` | Monorepo Automated Suite Gatekeeper | `gemini-4-hydrogen-high` | **APPROVED** (`#128`): Executed & archived `logs/03` (`2,094` BE + `558` DevTools) & `logs/04` (`137` FE Vitest), `0` failed |
| 16 | `qa-e2e-visual` | Unmocked Playwright & Visual QA Lead | `gemini-4-argon-high` | **APPROVED** (`#138`): `2 passed (49.6s)`, `0` failed, captured & mirrored all 26 fresh PNGs to Brain |

---

## 5. Verification Gate Matrix (`logs/01` – `logs/09`)

| Gate | Log File | Observed Result & Exact Scope |
|---|---|---|
| Deep Clean Architecture Audit | `logs/01-arch-check-deep.log` | Exit `0`: `0` errors, `214` warnings, Overall `92/100 (Excellent)` (Backend `93/100`, Frontend `90/100`) |
| Bilingual Locale Parity & TSC | `logs/02-validate-locales-and-tsc.log` | Exit `0`: `108` module locale pairs, `18,298` total keys, `0` missing keys, `0` undefined keys; `tsc --noEmit` Exit `0` |
| Backend & DevTools Tests (`-c Release`) | `logs/03-backend-tests-release.log` | Exit `0`: `Core.Application.Tests` `659/659` (`11s`); `DataTransfer.Application.Tests` `147/147` (`3s`); `CRM.Application.Tests` `317/317` (`25s`); `PartyKernel.Application.Tests` `352` passed / `3` skipped (`2s`); `Identity.Application.Tests` `619` passed / `4` skipped (`2s`); DevTools `scripe-cli` `510/510` & `scripe-codegen` `48/48` (`0` failed; `7` pre-existing container skips) |
| Full DataTransfer + CRM Vitest | `logs/04-frontend-vitest.log` | Exit `0`: `25` test files passed, `137` tests passed, `0` failed (`24.30s`) |
| Backend Debug Solution Build | `logs/05-backend-debug-build.log` | Exit `0`: `0 Error(s)`, `99 Warning(s)` (`00:01:46.55`) |
| Final Frontend Production Build & Gates | `logs/06-frontend-prod-build.log` | Exit `0` (post-`JobsExecutionView` 7-column polish): `FRONTEND_BUILD_EXIT=0`, `TSC_EXIT=0`, `OXLINT_EXIT=0` (`0` errors, `1` pre-existing warning), `DT_VITEST_EXIT=0` (`10` files, `46` passed, `5.36s`), `ARCH_FE_EXIT=0` (`0` errors, `95` warnings, Frontend `90/100`) |
| Archify HTML & Docs Portal Build | `logs/07-archify-verify.log` + `logs/07-docs-portal-build.log` | Exit `0`: `0` issues across all 3 Data Exchange `/archify` HTMLs (`23/23` total catalog green); `SCRIPE-Docs-Portal` Next.js 16 production build Exit `0` |
| SQL Server Migration & 2x Seed | `logs/08-idempotent-db-seed-2x.log` | Exit `0`: `SEED_PASS_1_EXIT=0`, `SEED_PASS_2_EXIT=0`, `SQLCMD_EXIT=0` (`data-transfer-entities = 1`, `data-transfer-jobs = 1`, `data-transfer-presets = 1`) |
| Live Browser Chromium UAT | `logs/09-playwright-uat.log` | Exit `0`: **`2 passed (49.6s)`**, `0` failed, `0` skipped; **26** fresh `1440x900` PNGs captured & Brain-mirrored |

---

## 6. Steady-State Playwright Screenshot Evidence Index (`26/26` at `1440x900`)

| # | Screenshot File | Size (Bytes) | Verified Visual State (`@ux-journey-reviewer` `#140 UX APPROVED`) |
|---|---|---|---|
| 01 | `01-crm-leads-toolbar-dropdown.png` | `155,000` | Leads Management compact `Data Exchange ▾` dropdown menu inside `CrmSectionHeader` |
| 02 | `02-crm-opportunities-clean-header.png` | `136,853` | Opportunities & Deals header with clean single `Data Exchange ▾` trigger |
| 03 | `03-crm-accounts-clean-header.png` | `132,081` | Commercial Accounts 360 header with single `Data Exchange ▾` trigger |
| 04 | `04-crm-contacts-clean-header.png` | `161,641` | Commercial Contacts header with single `Data Exchange ▾` trigger |
| 05 | `05-crm-activities-clean-header.png` | `162,596` | Sales Activities Execution Desk header with single `Data Exchange ▾` trigger |
| 06 | `06-smart-template-and-export-live.png` | `163,126` | Formula-Safe Export modal over Leads (`Excel Workbook (.xlsx)`, column selector, Background Export & Signal Lime CTA) |
| 07 | `07-studio-step1-upload-and-sheet-detection.png` | `124,942` | Studio Step 1: `.xlsx/.csv/.tsv` dropzone, `Multi-Sheet Migration` toggle, OWASP security card, Smart Templates |
| 08 | `08-studio-step2-column-mapping-and-type-lock.png` | `135,647` | Studio Step 2: sample pills, auto-mapped CRM + custom fields, data type badges, System ID lock |
| 09 | `09-column-normalization-popover-mena-live-preview.png` | `170,908` | `Column Normalization & Rules` popover (`Phone Number -> Phone`): live preview `01011223344 -> +201011223344`, fits cleanly in viewport |
| 10 | `10-studio-step3-dry-run-and-quota-guard.png` | `114,471` | Studio Step 3: 5 KPI cards, per-sheet breakdown, `INVALID_EMAIL` diagnostic |
| 11 | `11-studio-hard-quota-block-enforcement.png` | `113,658` | Finite Pro tenant `/admins` (`Oliver Sterling`): `Hard Pre-Flight Quota Block` (`0` of `25` remaining), commit buttons disabled |
| 12 | `12-studio-step4-partial-commit-and-rejected-xlsx.png` | `140,580` | Studio Step 4: `Partial Commit Completed` (`Committed: 2`, `Rejected: 1`), `Download Rejected Rows (.xlsx)`, preset pills |
| 13 | `13-background-job-floating-dock-and-cancel.png` | `202,643` | Bottom-right `Data Exchange Tasks` Floating Dock (`Queued` + `Cancel Task`, `Cancelled`, `Completed` export download) + interpolated `'Crm.Lead'` toast |
| 14 | `14-admin-data-exchange-entities-table.png` | `164,071` | `/admin/data-exchange` `GenericCrudView` Table (`10` entities, 4 matte KPI cards, zero spurious `Add` button) |
| 15 | `15-admin-data-exchange-entities-cards-and-detail.png` | `135,244` | `/admin/data-exchange` `CardGrid` view with wrapped unclipped card action buttons |
| 16 | `16-admin-data-exchange-jobs-table-filters.png` | `155,178` | `/admin/data-exchange/jobs` 7-column `GenericCrudView` Table (`Download Export` & `Download Rejections` fit unclipped at `1440px`) |
| 17 | `17-admin-data-exchange-jobs-split-pane-detail.png` | `126,490` | `/admin/data-exchange/jobs` `SplitPane` master/detail telemetry view |
| 18 | `18-admin-data-exchange-presets-table.png` | `179,009` | `/admin/data-exchange/presets` `GenericCrudView` Table (`Default` badges, mapped column counts) |
| 19 | `19-admin-data-exchange-presets-dialog-detail.png` | `186,654` | `/admin/data-exchange/presets` `@core/ui/dialog` delete preset confirmation modal |
| 20 | `20-party-kernel-contact-points-data-exchange.png` | `137,676` | `PartyKernel` `ContactPoints` zero-config Data Exchange directory integration |
| 21 | `21-identity-onboarding-and-sovereign-guard.png` | `143,233` | `Identity` `/users` Step 2 (`Staged Pending Invite` onboarding selector & System ID lock) |
| 22 | `22-dark-theme-crm-leads-data-exchange.png` | `136,990` | Dark Theme CRM Leads + Studio overlay using Nexus tokens (`--nx-ground`, `--nx-surface`, `--nx-ink`) |
| 23 | `23-dark-theme-admin-data-exchange-jobs.png` | `157,626` | Dark Theme Admin Jobs 7-column Table with unclipped `Download Export` / `Download Rejections` buttons |
| 24 | `24-rtl-arabic-crm-and-studio.png` | `111,944` | Native Arabic RTL (`dir="rtl"`) CRM Leads + Studio Step 2 |
| 25 | `25-rtl-arabic-admin-data-exchange.png` | `142,867` | Native Arabic RTL (`dir="rtl"`) Admin Entities Table |
| 26 | `26-docs-portal-archify-data-exchange-ssot.png` | `248,468` | `SCRIPE-Docs-Portal` (`/archify`) SSOT (`23/23 Verified (0 Errors)`) |

---

## 7. Founder UAT Handoff (Zero Secrets Disclosed)

### Live Development Services
- **Web Application Portal (`SCRIPE-Frontend`):** `http://localhost:3010`
- **Backend API Host (`SCRIPE-Backend`):** `http://localhost:5035` (Health probe: `http://localhost:5035/diagnostics/astraflow/health`)
- **Documentation & Archify SSOT (`SCRIPE-Docs-Portal`):** `http://localhost:3002/archify`

### Key UAT Routes
- **Admin Data Exchange Studio Module:**
  - `/admin/data-exchange` — Entity Catalog, Quotas & Quick Launch (`datatransfer.jobs.view`)
  - `/admin/data-exchange/jobs` — Background Execution History & Cancellation (`datatransfer.jobs.view`)
  - `/admin/data-exchange/presets` — Saved Column Mapping Presets (`datatransfer.presets.view`)
- **Integrated Domain Surfaces (1-Button `Data Exchange ▾` Trigger):**
  - CRM: `/crm/leads`, `/crm/opportunities`, `/crm/accounts`, `/crm/contacts`, `/crm/activities`
  - PartyKernel: `/parties`, `/party-people`, `/party-organizations`, `/contact-points`
  - Identity: `/admins`, `/users`

### Designated Development Tenants & Test Accounts
- **Primary Demo Tenant (`Al-Ahly SC`, Enterprise/Unlimited):** `ahly.admin@scripe-dev.local` (uses configured development seed password via local environment/seeder config)
- **Finite Quota Verification Tenant (`Manchester City` / Pro tier, `25` Admin slots):** `city.admin@scripe-dev.local` (uses configured development seed password via local environment/seeder config)

### Reproducible Single-DB Seeding & Verification Commands
```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:Database__Mode = "Single"
$env:Database__Provider = "SqlServer"
$env:Database__ConnectionString = "Server=localhost\SCRIPE;Database=SCRIPE_DATA_EXCHANGE_UAT;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True;"
scripe db update
scripe db seed --dev
scripe arch-check --target all --depth deep
scripe validate-locales
```

### Scope Boundaries & Known Platform / CLI Issues Observed
- **Phase 1 Tabular Scope & Sovereign Exclusions:** `PartyRelationship` is intentionally excluded/deferred from Phase 1 tabular import per `ADR-039`, and sovereign/secret-bearing entities (`platform.tenant`, `identity.role`, `identity.idp`, `integrations.webhook`, `identity.apikey`) are hard-blocked at both API and UI surfaces.
1. `SCRIPE-Dev-Tools/scripe-cli/src/registrars/build-dev.ts`: forwarding `-p <port>` via `scripe dev frontend -p <port>` passes `-- -p` into Next.js 16 CLI (`Invalid project directory`). Used `next start -p 3010` / `-p 3002` directly for UAT daemons.
2. `AstraFlow.Generators @ 2.3.0` (`AFM001`): `AstraFlowExecutableMapperGenerator.IsScalar` requires explicit pass-through `[AstraValueConverter]` helpers for `Guid`, `Enum`, and `DateTime` properties in `DataTransferMaps.cs` (cleanly applied without bypassing `[AstraGenerateMapping]`).

---

## 8. Git Branches & Local Slice Commits (Slices 1–9, Local Only — No Push)

| Slice | Repository | Branch | Commit Hash & Message |
|---|---|---|---|
| **Slice 1** | `SCRIPE-Backend` | `Update/CRM` | `9ffc0579c` (`9ffc0579c0e69fa401337cc25d4ecc6f85c55f51`) `feat(core,entitlements): add O(n) MENA normalizer, DataExchange contracts, quota leases, and single-DB provider fix` |
| **Slice 2** | `SCRIPE-Backend` | `Update/CRM` | `49244cf6b` (`49244cf6bbd25c767b48c8525313b26a3c3b2129`) `feat(datatransfer,api): add sovereign DataTransfer module, OWASP validator, immediate worker, and API endpoints` |
| **Slice 3** | `SCRIPE-Backend` | `Update/CRM` | `f3ebe9109` (`f3ebe910932867bcdd035c36da62a0d153544d5b`) `feat(crm): register 5 CRM DataExchange providers, features, permissions, and tests` |
| **Slice 4** | `SCRIPE-Backend` | `Update/CRM` | `92e68551c` (`92e68551ccbac591b6822943574c731aeedef316`) `feat(party-kernel,identity): add PartyKernel and Identity DataExchange providers, bulk onboarding parity, and lookup bridges` |
| **Slice 5** | `SCRIPE-Frontend` | `Update/CRM` | `fcfd1e38a` (`fcfd1e38a399a431060adaca2a30840616df571e`) `feat(data-exchange): add 4-step Data Exchange Studio wizard, live MENA normalization preview, and Floating Dock` |
| **Slice 6** | `SCRIPE-Frontend` | `Update/CRM` | `1d92ade6d` (`1d92ade6d88595ef065dcef4d6d33db3cca9b736`) `feat(admin,crm,e2e): add 3-route MVVM Data Exchange module, compact CRM dropdown integration, and 26-stage Playwright UAT` |
| **Slice 7** | `SCRIPE-Dev-Tools` | `development` | `f6bc23c` (`f6bc23c3ae0b1a51a0762e35254bd66bb909d0f7`) `feat(cli,codegen): add automatic DataExchange provider and frontend toolbar scaffolding capabilities` |
| **Slice 8** | `SCRIPE-Docs-Portal` | `main` | `1ed325e` (`1ed325ee803788f369931f3eb0e142930d3c7de9`) `docs(archify): publish Data Exchange Studio architecture, workflow, and explainer SSOT artifacts` |
| **Slice 9** | `d:\01_PROJECTS\SCRIPE` (Root) | `Update/CRM` | `chore(release): record Data Exchange Studio submodules, Archify specs, ADRs, and UAT delivery evidence` (head of root branch after submodule pointer updates) |
