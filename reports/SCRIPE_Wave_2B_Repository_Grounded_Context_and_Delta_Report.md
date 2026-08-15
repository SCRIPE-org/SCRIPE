# SCRIPE Wave 2B — Repository-Grounded Context and Delta Report

> **Status:** Stage-2 planning artifact. Repository-grounded; every claim below is either verified
> against code at the stated path or explicitly labelled.
> **Created:** 2026-07-27
> **Authority:** `AGENTS.md` §11 (Repository Baseline Artifact), §24.3 (`reports/` is valid for
> baselines, audits, and gap analysis).

**Evidence labels used throughout:** `VERIFIED` (inspected at a stated path this session) ·
`RECOVERED` (read from git history, not current working tree) · `CLAIMED` (asserted by a document,
not re-run) · `ABSENT` (searched for, not found) · `DEFERRED` (cannot be verified in this environment).

---

## 1. Repository preflight

| Item | Value | Label |
|---|---|---|
| Superproject | `D:\01_PROJECTS\SCRIPE` · branch `Feature/scale-up` · HEAD `c9ad11c` | VERIFIED |
| Backend submodule | `SCRIPE-Backend` @ `3bf38efd` · branch `Feature/scale-up` | VERIFIED |
| Frontend submodule | `SCRIPE-Frontend` @ `dfc0e6ba` · branch `feature/scale-up` | VERIFIED |
| Working tree | Clean in all three repositories | VERIFIED |
| Other worktree | `…/superpowers/worktrees/SCRIPE/ui-ux-bounded-hybrid` @ `b70fc17` [`codex/ui-ux-bounded-hybrid`] — **not owned by Wave 2B, not touched** | VERIFIED |
| `.gitmodules` | Both submodules declare `branch = development`; both are actually on `*/scale-up`. Pre-existing drift, out of Wave 2B scope | VERIFIED |

**Governance files:** `AGENTS.md` (1,944 L), `CLAUDE.md`, `CODEX.md` (768 L) at root.
**No nested `AGENTS.md`/`CLAUDE.md`/`CODEX.md` exists in `SCRIPE-Backend/` or `SCRIPE-Frontend/`** —
VERIFIED. The only nested hits are `tools/scripe-studio/ui/{AGENTS,CLAUDE}.md`, which govern the
internal Studio tool only and are stale (they hard-code `E:\Templates\SCRIPE`). Backend and frontend
are governed entirely by the root files.

### Environment constraint

Docker is unavailable and, per approved decision **D-06**, will not be installed, started, invoked,
or diagnosed.

Scope of the constraint, VERIFIED: only `SCRIPE-Backend/tests/API.IntegrationTests` references
Testcontainers (`Testcontainers.PostgreSql 3.10.0`, `API.IntegrationTests.csproj:18`). The other 18
test projects carry no Testcontainers reference. `TestWebApplicationFactory.cs:21` constructs a
`PostgreSqlBuilder` container, and `Persistence/TenantQueryFilterTests.cs:240` builds contexts with
`.UseNpgsql(Factory.ConnectionString)` — so **tenant-isolation and runtime-architecture tests are
Docker-gated by construction**.

Consequence for Wave 2B: any persistence-level race or isolation test lands in the same gated lane.
The plan therefore places provable logic outside the database (see D-08) and records live execution
as `DEFERRED ENVIRONMENT VALIDATION`.

### Discovered commands (from `AGENTS.md` §21 and CLI source)

```text
scripe build backend | frontend | all | cli
scripe test backend | frontend [--coverage]
scripe lint · scripe format · scripe check [--quick|--fix]
scripe arch-check [--target backend] [-m <Module>] [--rules BE-021,…]
scripe validate-locales
scripe db add-migration <Name> -m <Module> [-p SqlServer|Oracle|PostgreSql]
scripe db update | seed | status
scripe new-module <Name> · scripe new-feature <module> <entity> -p "<props>"
```

`scripe` is a Node CLI at `tools/scripe-cli` (v4.0.0, entry `bin/scripe.ts`, registrars in
`src/registrars/`) — VERIFIED. It is **not** a dotnet tool; root `dotnet-tools.json` contains only
`csharpier@1.3.0`.

---

## 2. Current verified baseline

### 2.1 Module inventory — as-built

All 14 module folders exist under `SCRIPE-Backend/src/Modules/` with domain entities, three-provider
migrations, provider trios, and Host controllers. VERIFIED by direct enumeration:

| Module | Domain entities | SqlServer migration files | Providers | Controllers |
|---|---|---|---|---|
| Entitlements | 67 | 53 | 5 | 34 |
| Identity | 39 | 5 | 3 | 8 |
| Marketplace | 13 | 3 | 3 | 6 |
| Compliance | 11 | 5 | 3 | 7 |
| Plugins | 8 | 5 | 3 | 6 |
| PartyKernel | 7 | 3 | 3 | 7 |
| Hrms | 7 | 3 | 3 | 7 |
| OrganizationCore | 6 | 5 | 3 | 6 |
| Integrations | 5 | 7 | 3 | 2 |
| Communication | 4 | 5 | 3 | 3 |
| Media | 4 | 3 | 3 | 3 |
| Analytics | 2 | 3 | 3 | 1 |
| CustomFields | 1 | 3 | 3 | 1 |
| WorkManagement | 1 | 3 | 3 | 1 |

**Baseline: 12 active + 2 business-deferred (Marketplace, Plugins).** Matches `AGENTS.md` §2, which
also states: *"Never describe the current platform as having only five or eight active modules."*
See decision **D-15** for the three-way source conflict and its resolution.

### 2.2 Phase 1 evidence — the material finding

`SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md` is an **unpopulated template**.
VERIFIED: **1,099 occurrences of `TBD` in 1,871 lines**. Every audit row (246), every finding
(`F-0001..F-0250`), every carryover (`CO-001..CO-150`), every command-evidence row
(`CMD-001..CMD-100`), all ten gates `G1..G10` (lines 1176-1185), and all thirteen DoD checkboxes are
`TBD` or unchecked.

**Consequence:** the kickoff's stated administrative truth ("zero blocking P0/P1") cannot be
evidenced from this document. It is not contradicted either — the register simply was never filled
in. Real evidence lives in `reports/` artifacts, several of which were deleted (§2.3).

### 2.3 Wave 2A closure — RECOVERED from git

Commit `cb5f962` ("refactor: remove redundant legacy configuration file", 2026-07-22) deleted 16
files from `reports/`, including all Wave-2A closure evidence and the brand/design authority trio.

**Five load-bearing files have been restored** to `reports/archive/wave-2a/` (2026-07-27), each with
a `RECOVERED HISTORICAL EVIDENCE` header marking it as non-authoritative. The remaining 11 were
deliberately **not** restored — several carry superseded framing (Football-only, eight-module) that
would conflict with the current authority stack. They remain recoverable via
`git show cb5f962^:<path>`.

| Recovered artifact (now at `reports/archive/wave-2a/`) | Key content | Label |
|---|---|---|
| `SCRIPE_Wave_2A_Final_Forensic_Closure_and_Pre_2B_Readiness_Report.md` | **Historical verdict: `NO-GO (PENDING)`** — sole stated blocker is absent Docker. **This is not the current Wave 2B status**; superseded by D-06. 14/14 DbContexts tenant-filtered (Analytics remediated). `Hrms.Application.Tests` 77 passed; `WorkManagement.Application.Tests` 19 passed; build 0 errors / 0 warnings | RECOVERED / CLAIMED |
| `SCRIPE_WAVE_2A_SUPER_REVIEW_REPORT.md` | "Proceed to Wave 2B planning". 505 unit tests pass. 22 HRMS nullable warnings (later fixed) | RECOVERED / CLAIMED |
| `SCRIPE_Wave2A_TenantIsolation_Decision_And_Fix.md` | Background jobs run without `HttpContext` → `CurrentTenantId` is null → filter degrades to `TenantId == null`, silently. Fixed by explicit `IgnoreQueryFilters()` at ~20 job call sites | RECOVERED |
| `SCRIPE_Entitlements_Gates_Quotas_UI_Super_Review_2026-07-18.md` | 548/548 non-container tests; 119 passed / 32 environment-blocked integration; ~9 declared-but-unenforced quotas; feature-gate marker gaps in Entitlements/Identity/Marketplace | RECOVERED / CLAIMED |
| `SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md` | **FENCE NOW, EXTRACT LATER** for `TenantPlan*`, `CommissionInvoice`, `CommissionLedgerEntry`, `PlatformCommission`, `UserSubscription`, `TenantPaymentGateway`, `TenantStripeAccount`. Sequencing: **Catalog before tenant Finance** | RECOVERED |
| `SCRIPE_Execution_Progress_Ledger.md` (160 L) | Wave 2A exit gate PASS (2026-07-14); "no P0, no 2A-blocking P1"; **CO-02 is the only OPEN carryover** | RECOVERED |

> The `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` currently at HEAD is a **different, 91-line
> frontend-program ledger**. The 160-line Wave-2A backend ledger exists only at `cb5f962^`.

**Resolution of the `NO-GO`:** the 2A report's blocker is Docker, which approved decision **D-06**
classifies as permanent `DEFERRED ENVIRONMENT VALIDATION` rather than a Wave-2B blocker. Wave 2B
planning and implementation proceed; live-provider execution remains a required pilot gate.

### 2.4 P0 status

The recovered gates/quotas review names one open P0:
`Media.Application/Commands/UploadChunkCommand.cs` trusting session tenant metadata.

**VERIFIED FIXED.** Read at
`SCRIPE-Backend/src/Modules/Media/Media.Application/Commands/UploadChunkCommand.cs`:

- L44-49 require a tenant context and fail with `Error.Unauthorized(ErrorCodes.NotAuthenticated, …)`.
- L70-74 compare `metadata.TenantId != tenantId.Value` and return an enumeration-safe
  `SessionNotFound()`, with the comment *"Use the same response for absent and foreign sessions to
  avoid identifier enumeration."*

The recovered report predates this remediation. **No open P0 blocks Wave 2B.**

### 2.5 CO-02 — the real gate

Wave 2A's only OPEN carryover is the `scripe-cli` generator. Wave 2B scaffolds four modules, making
this a P0-class risk rather than tooling debt. VERIFIED in
`tools/scripe-cli/templates/backend/module/`:

| Template | State | Verdict |
|---|---|---|
| `Entity.cs.hbs` | `public class {{entity.name}} : AuditableEntity<Guid>` — **no `TenantId`, no `ITenantAwareEntity`** | DEFECT |
| `CreateEntityCommandHandler.cs.hbs` | Constructs the entity with `Id`, `Name`, `Description`, `IsActive` — **never stamps `TenantId`** | DEFECT |
| `EntityCommands.cs.hbs` | **No `IRequireFeature`** — generated commands are ungated | DEFECT |
| `DbContext.cs.hbs:43` | Emits `ApplyTenantFilters(modelBuilder)` | OK (2A hardening) |
| `EntityController.cs.hbs:21,38,…` | Emits `[BelongsToModule]` and `[PermissionRequired]` per action | OK |

**Compound failure mode.** `BaseDbContext.ApplyTenantFilters` selects entities **by the presence of a
`TenantId` property** — name-based, not by `ITenantAwareEntity` (VERIFIED at
`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:279`, filter applied at L349).
A generated entity has no `TenantId`, so the filter silently skips it, and its writes are unstamped.
No exception, no log, cross-tenant exposure.

Remediation is approved for Slice 0 under **D-07**, strictly scoped to these three templates plus
focused generator tests.

---

## 3. Wave 2B delta — what exists, what is absent

**Headline: Wave 2B is greenfield in both repositories.** No prior Wave 2B plan, work package, or
facility/booking design exists in any branch — VERIFIED via
`git log --all --diff-filter=AM -- '*2B*' '*Facility*' '*Booking*'`; the only matches are Wave-2A
files whose *names* mention 2B, plus the governing Facility blueprint itself.

### 3.1 Backend concept sweep — VERIFIED

| Concept | Verdict |
|---|---|
| Facility, Venue, Booking, Reservation, Court, Pitch, NoShow, Incident, Closure, Recurrence, RRule, Agreement, Offering, PriceBook, PricingRule, PriceSnapshot, Receivable, Deposit, Utilization, Workflow, CheckIn | **ABSENT as domain code.** No type declarations. `CheckIn` hits are `HealthCheck` substrings |
| Availability | Exists **only** as `Hrms.Domain.Entities.StaffAvailability` — staff, not resource |
| Resource | Exists **only** as RBAC/quota vocabulary (`ITenantResourceCountProvider`, `QuotaByTenantAndResourceSpec`) — not a bookable resource |
| Calendar / Schedul* | Hangfire recurring-job and scheduled-email infrastructure only |
| Catalog | Platform meta-registries (`IWebhookEventCatalog`, `CoreEntityTypeCatalog`) + Marketplace app-store — not commerce |
| Invoice, Payment, Receipt | Exist **only** as Entitlements platform billing (§3.2) |
| Document | ABSENT. Closest asset model is `Media` (`MediaFile`, `MediaFolder`, `MediaAccessGrant`) |
| Approval | Marketplace app submissions, QR login, Compliance DSR only |

**Pre-declared and unenforced:** `SportsOperationsPacksFeatureProvider.cs` already declares
`Venue.Enabled`, `Venue.MaxFacilities`, `Venue.MaxBookableResources`,
`Venue.MaxReservationsPerMonth` (defaults `false`/`0`) — VERIFIED at lines 30, 34, 38, 42.
**No enforcement code exists for any of them.**

### 3.2 Entitlements boundary — VERIFIED

Platform-billing types in `Entitlements.Domain.Entities`: `Invoice`, `InvoiceLineItem`,
`InvoiceStatus`, `CommissionInvoice`, `CommissionLedgerEntry`, `PlatformCommission`,
`PaymentTransaction`, `TransactionStatus`, `TenantPaymentGateway`, `TenantSubscription`,
`UserSubscription`, `TenantPlan(+Feature/Price/Promotion/Version)`, `Edition(+…)`.

`Invoice.cs` carries the boundary comment in code: *"This is not a tenant-customer business invoice.
Future tenant Finance Lite should introduce its own customer invoice aggregate instead of reusing
this platform billing entity."*

The fence is enforced by a live test —
`tests/API.IntegrationTests/Runtime/RuntimeArchitectureTests.cs:200`
`EntitlementsBoundaryComments_FenceKnownTemporaryBusinessConcepts`.

**No tenant-customer invoice or payment exists anywhere.** Wave 2B's `Finance` module builds clean
aggregates (decision **D-13**).

### 3.3 Frontend concept sweep — VERIFIED

| Term | Verdict |
|---|---|
| facility / venue / booking / reservation / court / pitch / check-in | **ABSENT as features.** Hits are: forward-reference copy literally naming "Wave 2B (Facility & Booking)" in the analytics event-stream view and locales; marketing/docs prose; "revenue" substring for *venue*; "Pitch Black" as a theme colour name |
| availability | Real — `src/modules/hrms/hrms/staff-availability/**`, route `(workspace-hrms)/hrms/staff-availabilities`. Closest existing analogue for slot modelling |
| pricing / invoice / payment | Real — but entirely `src/modules/billing/entitlements/**` platform billing |
| resource | Real — RBAC permission-resource vocabulary. **Name collision**: use `BookableResource` in Wave 2B UI code (decision **D-20**) |

### 3.4 Infrastructure gaps that Wave 2B must close

| Gap | Evidence | Slice |
|---|---|---|
| **No concurrency token** | `Entity<TId>` and `AuditableEntity<TId>` declare none (`Core.Domain/Primitives/`). Only 3 real `IsRowVersion()` mappings repo-wide. ~60 DTOs carry an inert `RowVersion` no handler reads. `ETagMiddleware` is GET-only | 0 |
| **No generic idempotency** | `InboxMessage` is mapped in `BaseDbContext` and DDL-provisioned by `OutboxTableInitializer`, but **nothing writes it**; sole reader is `OutboxCleanupJob`. `IntegrationEventConsumer` has no dedupe | 0 |
| **No timezone layer** | `OrganizationCore.Site.TimeZone` is an unvalidated `string?` (VERIFIED, `Site.cs:18`). No `TimeZoneInfo` in domain code; no `date-fns-tz` in frontend | 0 |
| **No cross-module read contracts** | `ISiteRepository`, `IPartyRepository`, `IStaffMemberRepository` are all module-internal. `IAnalyticsRecorder` sits in `Analytics.Application`, referenced by no module | 0 |
| **No scheduler UI primitive** | No FullCalendar/gantt/resource-grid dependency. `core/ui/custom-calendar.tsx` is a bespoke month grid (with booking-shaped per-day veto hooks); dnd-kit is used only by the dashboard builder | B |
| **Feature-gate coverage test skips new modules** | `FeatureGatePolicyTests.AssembliesToScan` is a hard-coded 14-assembly list (`FeatureGatePolicyTests.cs:18-34`); Analytics is already missing from it | 0 |
| **Seeder parity test hard-fails** | `ProviderSeederParityTests` requires every declared feature to appear exactly once in every base edition matrix | A |
| **Cross-module ban unenforced in CI** | `BE-021` exists only in the Node CLI scanner; backend CI runs `dotnet test` only. Clean today by convention | 0 |

### 3.5 Reusable patterns — VERIFIED, to be followed exactly

**Backend module shape** (`AGENTS.md` §13.1, confirmed against OrganizationCore and PartyKernel):

```text
src/Modules/{M}/
├── {M}.Domain/          Entities/ Enums/ Interfaces/ Specifications/ GlobalUsings.cs
├── {M}.Application/     Abstractions/I{M}UnitOfWork.cs  Commands/ Queries/ DTOs/ Mapping/
│                        Resources/{en,ar}.json  DependencyInjection.cs
└── {M}.Infrastructure/  Persistence/{ {M}DbContext.cs, ProviderDbContexts.cs, {M}UnitOfWork.cs,
                                       {M}ModuleSeeder.cs, Configurations/, Repositories/ }
                         Migrations/{SqlServer,Oracle,PostgreSql}/
                         {M}DbContextFactory.cs
                         Providers/{ {M}PermissionProvider, {M}MenuProvider, {M}FeatureProvider }.cs
                         BackgroundJobs/  DependencyInjection.cs
```

Zero module→module `ProjectReference` across all 14 modules — VERIFIED.

**Registration:** `Add{M}Module(this IServiceCollection, IConfiguration)` in
`{M}.Infrastructure/DependencyInjection.cs`, called from `Host/API/Extensions/ModuleRegistration.cs`.

**Permissions / features / menus:** declared as `PermissionDefinition` / `FeatureDefinition` /
`WorkspaceDefinition` + `MenuItemDefinition` records in the three provider classes, DI-discovered at
seed time via `GetServices<IModulePermissionProvider>()`. Feature values: `-1` unlimited, `0`
unavailable, positive enforced.

**Gating:** declarative `IRequireFeature { string RequiredFeatureName { get; } }` intercepted by
`Core.Application/Behaviors/FeatureCheckBehavior.cs` (opt-in: a command without the marker is not
gated). Numeric limits use `IFeatureChecker.GetLimitAsync`; **numeric keys must never implement
`IRequireFeature`** because the behavior tests `IsEnabledAsync == true`.

**API:** MVC controllers in the **Host**, not the module —
`Host/API/Controllers/{M}/{Entities}Controller.cs`, with
`[ApiController] [ApiVersion("1.0")] [Route("api/v{version:apiVersion}/[controller]")]
[BelongsToModule("{M}")] [Authorize] [EnableRateLimiting("per-user")]`, injecting only `ISender`,
`[PermissionRequired("{resource}.{action}")]` per action, `pageSize = Math.Min(pageSize, 100)`.

**Frontend Clean MVVM** (exemplar: `src/modules/hrms/hrms/staff-availability/`):

```text
{submodule}/src/data/services/{name}.endpoints.ts     ← module-local endpoint constants
                    services/{Name}Service.ts          ← IApiService, returns Models
                    models/{Name}Model.ts · mappers/{Name}Mapper.ts
                    repositories/{Name}Repository.ts   ← Models → Entities
             domain/entities/{Name}.ts · interfaces/I{Name}{Service,Repository}.ts
             presentation/viewmodels/use{Name}ViewModel.ts · views/{Name}ListView.tsx
{submodule}/locales/{name}.{en,ar}.ts + index.ts
{module}/di.ts · permission-constants.ts · index.ts
```

Chain: `page.tsx → View → use{X}ViewModel → get{M}Container() → Repository → Service → IApiService`.
Views never call HTTP. Enforced by CLI rules `FE-011`, `FE-012`, `FE-017`, `FE-023`.

**Wiring a new frontend module requires** (VERIFIED as load-bearing): `tsconfig.json` alias pair ·
`ENV_MAP` entry in `core/services/api-factory.ts` (Next inlines only literal `process.env.NEXT_PUBLIC_*`) ·
`core/locales/module-registry.ts` import+spread · `core/common/types/permissions.ts` re-export ·
`(workspace-*)` route group + `loading.tsx` · `core/common/pageRegistry.ts` rows.

Menus and workspaces are **backend-driven** (`GET /v1/Menus/my`); there is no frontend menu tree.

---

## 4. Delta summary per Wave 2B work package

| WP | Backend | Frontend | Action |
|---|---|---|---|
| 2B-00A Documents | ABSENT | ABSENT | **Deferred** (D-14) |
| 2B-00B Workflow | ABSENT | ABSENT | **Deferred** (D-14) |
| 2B-01 Facility Topology | ABSENT | ABSENT | New module `FacilityOperations` |
| 2B-02 Resource Composition | ABSENT | ABSENT | New module `ResourceSchedulingBooking` |
| 2B-03 Availability & Calendars | ABSENT | ABSENT | Same |
| 2B-04 Reservation Core | ABSENT | ABSENT | Same |
| 2B-05 Atomic Conflict Engine | ABSENT — **and no primitive to build on** | n/a | Slice 0 + B |
| 2B-06 Recurrence & Series | ABSENT | ABSENT | Custom contract (D-04) |
| 2B-07 Block Booking Agreements | ABSENT | ABSENT | Facility Ops owns agreement |
| 2B-08 Catalog & Pricing | ABSENT as commerce | ABSENT | New module `CatalogPricing` |
| 2B-09 Finance | ABSENT as tenant-customer | ABSENT | New module `Finance` |
| 2B-10 Check-In & Operations | ABSENT | ABSENT | Split per D-05 |
| 2B-11 Facility Web Portal | n/a | ABSENT | New `(workspace-venue)` |
| 2B-12 Facility Analytics | Foundation only (`AnalyticsEvent`, `AnalyticsDailyMetric`) | Placeholder copy only | Projections |

---

## 5. Contradictions found in current governing files

Recorded here; resolved in the Decision Register.

| # | Contradiction | Resolution |
|---|---|---|
| C-1 | Module baseline: `AGENTS.md` §2 says 12 (and bans saying 8); Release 1 §22 and `CODEX.md` §1 say 8; Phase 1 header says 12, body says 8 | **D-15** — 12 active + 2 deferred, per `AGENTS.md` and repo evidence |
| C-2 | Release 1 §8 classifies Organization / Party / HRMS / Analytics as "New R1" although they shipped in 2A | Read as **audit**, not build |
| C-3 | Three Reservation state machines (Release 1 §10.1, Facility §7, Facility §10.3) | **D-01** — Release 1 baseline + journey-justified additions only |
| C-4 | Two permission catalogues in one file (Facility §21 vs §8.18/§8.22), zero overlap; Release 1 Appendix C adds a third `.export` class | **D-02** — Release 1 / Part II convention |
| C-5 | Gate keys contain literal `&` (`ResourceScheduling&Booking.*`, `Catalog&Pricing.*` — VERIFIED) while permissions use `-and-` | **D-03** — code-safe prefixes, recorded deviation |
| C-6 | Two API route schemes (Facility §20 REST nouns vs §8.18/§8.22 capability slugs) | **D-16** — repository REST convention |
| C-7 | Event names and envelopes differ between Facility §23 and Release 1 §8.18 | **D-17** — §23 catalogue + richer envelope |
| C-8 | `CheckInRecord` declared under both Booking and Facility Operations | **D-05** — split by responsibility |
| C-9 | `AGENTS.md` §5 omits Documents, Workflow, CRM, CustomFields, Inventory, ServiceManagement present in Master Blueprint §7 | Master Blueprint governs target intent; not a Wave 2B blocker since both are deferred |
| C-10 | Facility blueprint lives at `SCRIPE-Vertical/football-academy-os/mvp/` — a stale Football-Academy-OS path for a Sports-Operations-OS document | Stale artifact recorded; no move performed |

---

## 6. Specification quality — what must be authored, not inherited

The governing blueprints contain large placeholder regions. Wave 2B planning must **not** treat these
as specifications. VERIFIED as boilerplate:

| Location | Issue |
|---|---|
| Facility §18 field tables + Appendix A | Every field reads *"Required unless explicitly nullable…"*, including fields whose names end in `?`. **No status enum members are enumerated anywhere** |
| Facility §30.1 | 250 test rows; scenarios are real and distinct, but all 250 acceptance requirements are one identical sentence |
| Facility §31 | All 8 delivery slices share one identical 8-item checklist; no slice-specific gate |
| Facility §32 | 140 backlog stories, all identical text; self-declares *"Story text must be replaced…"* |
| Facility §33 | All 35 edge-case resolutions identical. Real resolutions exist for ~15 cases in Part II §10.8, under different IDs |
| Facility §25 | 5 of 7 aspect rows identical across all 15 screens |
| Facility §29 | **No numeric NFR target anywhere** — "p95 target defined" is a placeholder |
| Release 1 §8.x | Test class scenarios and event envelopes byte-identical across all modules |

**20 of the 35 edge cases have no resolution in any source** — notably EC-003 leap-day recurrence,
EC-015 customer merge with open invoices, EC-021 wrong-currency manual payment, EC-022 refund exceeds
captured amount, EC-023 operator loses permission mid-session, EC-027 quota reached after quote,
EC-033 deposit across several reservations, EC-034 credit used then cancelled, EC-035 maintenance
shortened after rebooking. These require product decisions before Slices C, E, and F can close
truthfully, and are carried in the Risk Register.

Numeric targets that **do** exist come from Release 1 §2.1: zero confirmed incompatible overlaps;
zero duplicate business effects from retries; 100% invoice/payment reconciliation; zero critical/high
cross-tenant findings; **booking commit P95 ≤ 2s**; **operator one-off booking ≤ 90 seconds**; zero
release-blocking EN/AR or RTL defects. Facility §8.2 adds: **100 parallel requests for one exclusive
slot produce exactly one confirmed allocation.**

---

## 7. Honest status statement

- Phase 1: administratively closed; **its evidence register is empty**. Not re-verified this session.
- Wave 2A: `CLAIMED` complete with recovered evidence; last written verdict is `NO-GO (PENDING)` on
  Docker grounds, superseded for Wave 2B by decision **D-06**.
- Blocking P0: **none open** (the one named P0 is VERIFIED fixed).
- Blocking carryover: **CO-02 generator**, VERIFIED, remediated in Slice 0 under **D-07**.
- No baseline gates were re-run in this planning session. Every count in §2.3 is `RECOVERED /
  CLAIMED`, not fresh evidence. The first fresh gate run happens at the start of Slice 0.
