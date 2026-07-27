> **RECOVERED HISTORICAL EVIDENCE**
>
> Not current implementation authority.
> Current code and the current Wave 2B authority stack take precedence.
>
> Recovered from `cb5f962^:reports/SCRIPE_Execution_Progress_Ledger.md` on 2026-07-27 (deleted by commit `cb5f962`).
> The Docker-based `NO-GO` verdict in this archive is **historical**; Wave 2B status is governed by
> decision D-06 (`DEFERRED ENVIRONMENT VALIDATION`), not by this file.

---

# SCRIPE — Execution Progress Ledger

> **Role:** Durable progress ledger for the full engagement (Phase 1 carryover closure → revised Phase 2 → next-step plan).
> **Owner:** AI Technical Lead (accountable owner mode).
> **Started:** 2026-07-11
> **Authority order:** Ultimate Master Blueprint → Sports Ops OS Release 1 → specialized MVP blueprints → Phase 1 As-Built/Carryover → Revised Phase 2 → Ultimate Implementation Master Plan → repository evidence → historical plans.

---

## GLOBAL GOAL

Bring SCRIPE from its current 12-module as-built state through:
1. Verified closure of all Release-relevant Phase 1 gaps and carryovers.
2. Full execution of the revised Phase 2 Sports Operations Business and Product Kernel.
3. Completion of mandatory Release 1 Facility, Booking, Multi-Sport Academy, Football Intelligence, Web, Flutter, Data, Security, Migration, Testing, Observability, and Pilot-readiness requirements.
4. Production of a detailed plan for the next major step after Phase 2.
5. STOP before implementing that next major step.

---

## VERIFIED ENVIRONMENT FACTS (2026-07-11)

| Fact | Evidence | Status |
| --- | --- | --- |
| Backend & Frontend are git submodules on `Feature/scale-up` | `.gitmodules`, `git submodule status` | VERIFIED |
| Backend modules (8): Identity, Entitlements, Compliance, Plugins, Marketplace, Communication, Integrations, Media | `SCRIPE-Backend/src/Modules/` listing | VERIFIED |
| Frontend modules include communication/integrations/media; `messaging` gone; `hotel` remnant present | `SCRIPE-Frontend/src/modules/` listing | VERIFIED |
| **No Flutter workspace exists anywhere** (no pubspec.yaml) | `find . -name pubspec.yaml` empty | VERIFIED — MAJOR RELEASE-1 GAP |
| Toolchain: .NET 10.0.301, Node v26.2.0, pnpm 11.9.0, scripe CLI installed+built | `dotnet --version`, `node`, `pnpm`, `tools/scripe-cli/dist` | VERIFIED |
| All 8 authoritative docs present on disk | root + `SCRIPE-Vertical/.../mvp/` listing | VERIFIED |

---

## STAGE LEDGER

| Stage | Description | Status | Evidence | Next action |
| --- | --- | --- | --- | --- |
| 0 | Context ingestion → Context Authority Map | IN PROGRESS | workflow wf_59a510bb-6c1 | Await doc readers |
| 1 | Deep repository discovery | IN PROGRESS | workflow wf_59a510bb-6c1 | Await repo readers |
| 2 | Verified build/test baseline artifact | IN PROGRESS | `scripe build backend` running (bg) | Collect exit codes |
| 3 | Phase 1 as-built audit → carryover backlog | PENDING | — | After Stage 2 |
| 4 | Close P0 carryovers | PENDING | — | After Stage 3 gate |
| 5 | Revised Phase 2 (2A→2E) | IN PROGRESS | **Wave 2A CLOSED + exit gate PASS + forensic remediation pass complete (2026-07-18)** | Begin Wave 2B (Facility/Booking) |
| 6 | Next-major-step plan + STOP | PENDING | — | After Phase 2 verified |

---

## CROSS-CUTTING UI/UX MODERNIZATION PROGRAM (2026-07-19)

| Item | Current evidence | Status | Next safe action |
| --- | --- | --- | --- |
| Approved direction | Direction A Operational Ledger foundation; Direction B inspector only for evidence-heavy review; Direction C comfortable density only for onboarding/configuration/reading | APPROVED | Preserve bounded hybrid contract |
| Approved language | docs/design/scripe-visual-workbench/agent-output/06-approved-design-language.md | VERIFIED ARTIFACT | Use as visual authority |
| Token/component plan | 07-token-and-component-plan.md; opt-in foundation before canonical promotion | VERIFIED ARTIFACT | Characterize shared contracts first |
| Page/state coverage | 08-page-migration-ledger.md contains 145 route rows across 8 waves | VERIFIED: 145/145 | Update each row with route-level evidence |
| Executable plan | docs/plans/2026-07-19-scripe-full-ui-ux-migration.md; TDD batches A through G | ACTIVE | Execute the eight approved Wave 1 route pilots |
| Post-approval gate | verify-postapproval-output.mjs: 3 approval artifacts, 145 rows, 0 failures | PASS | Keep separate from historical pre-approval gate |
| Prototype contracts | Fresh 2026-07-19 run: 21/21 passed | PASS: isolated prototypes only | Do not treat as production-route proof |
| Current frontend source | Isolated outer branch `codex/ui-ux-bounded-hybrid`; frontend worktree based on detached `4286c7e3`; owner `feature/scale-up` and backend untouched | VERIFIED ISOLATION | Keep workbench-only changes isolated until owner review |
| Current runtime | Deterministic agent-owned Next dev server on port 3100 during Playwright; no user-owned process interruption | E3 FIXTURE EVIDENCE | Add live-backend and route-specific evidence separately |
| Toolchain | Node v26.2.0 and pnpm 11.9.0 locally; CI Node 22 and latest pnpm usage remain drift risks | VERIFIED DEVIATION | Record before pinning; do not change silently |
| Current work package | Wave 0/shared foundation plus authenticated `/settings/ui-review` workbench | IMPLEMENTED AND GATED | Migrate and verify the eight approved Wave 1 routes |

The visual program is cross-cutting and does not redefine Phase 2 product/domain completion. Frontend source has now changed only in the approved isolated worktree. No API contract, permission, tenant rule, state machine, module boundary, or backend behavior was changed. The review utility is unlinked and `noindex,nofollow`, but it has no dedicated permission: current `/settings` `SYSTEM_PAGES` semantics make it available to any authenticated admin, while embedded routes retain their own guards.

---

## WAVE 2A — FOUNDATION CLOSURE & OPERATING MODEL

| WP | Title | Status | Commit | Evidence |
| --- | --- | --- | --- | --- |
| 2A-02 | Identity Context Extensions (TenantMembership, ScopeGrant, DeviceRegistration) | DONE | f0b7bc45 | Committed |
| 2A-03 | Organization Core (LegalEntity, BusinessUnit, Branch, Site, Department, Team) | DONE (backend) | 75a9b703 (+ registration fix 59c9abfa) | Migrations all 3 providers; **registration gap fixed in 2A-04 commit** |
| 2A-04 | Party & Relationship Kernel (Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship, ContactPoint, MergeCandidate) | DONE (backend+frontend) | BE 59c9abfa, FE 13a6965c, root a1564ad | Full solution build 0/0; **77/77 tests pass**; migrations 3 providers w/ TenantId indexes; permissions (7 res × CRUD, EN/AR) + menu parity; frontend tsc/eslint 0, 8 routes, EN/AR/RTL. |
| 2A-05 | HRMS Core (StaffMember, EmploymentRecord, StaffAssignment, StaffCompetency, Qualification, Certification, StaffAvailability) | DONE (backend+frontend) | BE 0857bbff, FE 26b63443, root 9887a74 | **P0 tenant-isolation fixed** (generator produced 0 tenant-aware entities); nullable optional dates; meaningful search specs; removed Hrm placeholder CRUD; **77/77 tests pass**; migrations 3 providers (7 tables, 7 TenantId indexes, 0 cross-module FK); permissions (7 res × CRUD, EN/AR) + menu parity; frontend tsc/eslint 0, 8 routes, EN/AR. |
| 2A-06 | Entitlements Packs (Venue / Academy / Football Intelligence) | DONE (backend) | BE 2e4c28be | Committed |
| 2A-07 | Compliance Extensions (Sports Operations consent purposes) | DONE (backend) | BE d1bd5cf6 | Committed |
| 2A-08 | Reference & Entity-Type Registry (canonical `{module}.{entity}` keys) | DONE (backend) | BE afc15103, root 178dcec | Committed; IEntityTypeRegistry consumed by CustomFields 2A-09 |
| 2A-09 | CustomFields Minimum Slice (CustomField definition, tenant-scoped, registry-validated entity keys) | **DONE (backend+frontend+docs)** | BE f817e7a6, FE bd6b858d, root 5c721a2 | Build 0/0; tests **19/19** (incl 3 ownership-guard); migrations 3 providers (TenantId index + unique (TenantId,EntityTypeKey,Key), 0 cross-module FK); **AFD301 seed-crash root-caused + fixed**; **8/8 adversarial-review findings fixed** (2×P1 ownership, P1 soft-delete recreate, P2 pagination clamp, 4×P3 dead-using); arch-check CustomFields **91/100, 0 critical**; seed verified ✅; FE tsc/eslint 0, EN/AR parity, route + Docs Portal page. |
| 2A-10 | WorkManagement Minimum Slice (generic tenant-scoped WorkItem/task; polymorphic OwnerEntityTypeKey+OwnerEntityId, no cross-module FK; assignee actor-id ref) | **DONE (backend+frontend+docs)** | BE 38470c10 (host wiring+menu) over 8851fbb7 (module), FE 05813c7e, root 417286e | Build 0/0; tests **19/19** (tenant-stamp, ownership guards vs system-level rows, registry-key validation, terminal-status CompletedAt); migrations 3 providers (TenantId index + composite (OwnerEntityTypeKey,OwnerEntityId), maxlengths, query filter, 0 cross-module FK); **CO-04 P1 fixed: WM was never registered in host** (`ModuleRegistration.cs` had a stray `using` in doc-comment, no `AddWorkManagementModule` block → DbContext/providers/perms/menu/migrations dead at runtime); **boot-verified** `scripe db seed` → `Module registered: WorkManagement v1.0 at /api/v1/work-items`, 0 diagnostics errors; **CO-02 FE dup-registration + placeholder-label defects fixed**; FE tsc/eslint/build 0, `/work-items` compiled, EN/AR parity, Docs Portal page+nav. |
| 2A-11 | Analytics Event Foundation (append-only tenant-scoped AnalyticsEvent metric-event contract + AnalyticsDailyMetric operational projection + internal IAnalyticsRecorder in-process contract; read-only operator surface) | **DONE (backend+docs)** | BE a4b3e19c, FE d996a0d5 (docs only), root 8cf6909 | Build 0/0; tests **9/9** (append+tenant-stamp, registry-key validation, tenant-scoped idempotency return-existing, projection fold new-bucket+increment, from>to + name/source validation); migrations 3 providers (2 tables AnalyticsEvents+AnalyticsDailyMetrics, TenantId + composite (TenantId,EventName,OccurredAt)/(TenantId,EventName,BucketDateUtc) + tenant-scoped (TenantId,IdempotencyKey) + polymorphic (SubjectEntityTypeKey,SubjectEntityId), **0 cross-module FK**); recorder appends event + folds daily projection in ONE UnitOfWork transaction; **internal kernel — no fake CRUD UI** (single `analytics-events.view` permission, read-only AnalyticsMetricsController, mapping rule auto-discovered MappingRules 27→28); **boot-verified** `Module registered: Analytics v1.0 at /api/v1/analytics`, 0 diagnostics errors; **CO-04 host-reg + CO-05 dangling cleanup-job ref fixed** (generator emitted `using` into doc-comment + referenced skipped `AnalyticsSoftDeleteCleanupJob`); full backend suite 0 failed; Docs Portal overview + nav + EN/AR. |

### WAVE 2A EXIT GATE — PASS (2026-07-14)

All 2A work packages (2A-02 → 2A-11) AUDITED, VERIFIED, and documented in the definitive hands-on manual testing guide (2026-07-15). Mandatory carryovers closed (CO-01 RESOLVED; CO-03/CO-04/CO-05 RESOLVED; CO-02 remains an OPEN P2 tooling-debt item mitigated by manual checks — not 2A-blocking). Three independent read-only audits run at the gate:

- **Architecture boundaries — CLEAN.** 0 cross-module violations across all 9 scope modules. No cross-module EF navigation, no cross-module DB FK, no foreign DbContext/repo/UoW injection, no cross-module raw SQL. Both new modules (WorkManagement, Analytics) reference other entities polymorphically by registry entity-type key + loose Guid id only; Entity-Type Registry correctly lives in Core and is consumed via `IEntityTypeRegistry`.
- **Permission/page/seeder parity — PASS.** WorkManagement: backend `work-items.{view,create,update,delete}` ↔ controller `[PermissionRequired]` ↔ menu resource ↔ FE constants ↔ `/work-items` route, 1:1 no drift. Analytics: single `analytics-events.view`, read-only controller (2 GET endpoints, no write), matching menu, no FE CRUD module (internal kernel — correct), Docs Portal page registered.
- **Tenant isolation — PASS.** Zero `IgnoreQueryFilters` in WorkManagement/Analytics source. All reads run under the global tenant filter. Recorder always stamps `_currentUser.TenantId` (a tenant principal cannot author a null-tenant row); Analytics has no mutation API; idempotency read-back + projection fold both run under the filter; controller guarded `[Authorize][AdminOnly][PermissionRequired][EnableRateLimiting]`. WorkManagement Update/Delete keep their ownership guards against system-level (null-tenant) rows.

**Verdict: no P0, no 2A-blocking P1. Wave 2A COMPLETE AND VERIFIED.** Pre-existing Hrms CS8604/CS0108 nullable warnings (2A-05 debt) remain non-blocking. L-01 (no Flutter app) deferred to 2D per authority.

### 2A-09 root-cause fix — AFD301 duplicate mapping (systematic-debugging)
- **Symptom:** `scripe db seed -e development` crashed (prior session's blocker; opaque Node `status: 3762504530`).
- **Root cause:** AstraFlow `AddAstraFlowMapper` auto-discovers `IObjectMappingRule` via assembly scanning. The 4 generator-scaffolded modules (OrganizationCore, PartyKernel, Hrms, CustomFields) ALSO manually `AddScoped<IObjectMappingRule>` in their Application DI → each mapping pair declared twice → **AFD301** at startup diagnostics with `ThrowOnErrors=true`. **The API has been unable to start since 2A-03.** Identity module documents the correct auto-discovery-only pattern.
- **Fix:** removed manual `AddScoped<IObjectMappingRule>` from all 4 Application `DependencyInjection.cs` (mirror Identity). Verified: full host boots, all seeders complete ✅.
- **Impact:** standalone **P1** — affects 3 already-shipped modules (OrgCore 2A-03, PartyKernel 2A-04, Hrms 2A-05) + CustomFields.

### 2A-04 root-cause fixes (systematic-debugging, not blind patching)
- **Search specs**: module generator emitted `e.Name.Contains(search)` for PartyRole/PartyRelationship/MergeCandidate — link/status entities with no `Name`. Fixed with correct per-entity semantics (enum-name match for RoleType/RelationshipType; `Reason` text for MergeCandidate). Abstraction itself is correct (OrgCore uses it fine).
- **Application GlobalUsings**: scaffold omitted it → all domain-enum references failed. Added matching mature-module convention.
- **21 scaffold test files**: assumed generic CRUD (Name/Description/IsActive/NameExistsAsync, wrong ctor arity). Rewrote against real signatures. 77/77 pass.
- **Module registration gap (also affects committed 2A-03)**: neither OrganizationCore nor PartyKernel was called in `RegisterModules` — only `using` directives. Handlers/DbContexts would not have loaded at runtime. Both now registered.
- **TenantId indexes**: both new 2A modules omitted the per-entity `HasIndex(e => e.TenantId)` that all 7 mature modules use. Added to PartyKernel (7 configs). *OrgCore still missing — carryover CO-01.*

---

## CARRYOVER BACKLOG (populated after audit)

| ID | Area | Finding | Priority | Evidence Level | Placement | Status |
| --- | --- | --- | --- | --- | --- | --- |
| CO-01 | OrganizationCore persistence | 6 entity configs missing `HasIndex(e => e.TenantId)`; global tenant filter runs per read → table scans. Migration also predates any index. **Verified CLOSED at 2A exit gate:** all 6 configs (Branch/BusinessUnit/Department/LegalEntity/Site/Team) now carry `HasIndex(e => e.TenantId)`; dedicated migration `AddOrganizationCoreTenantIndexes` present in all 3 providers (SqlServer 20260712180746 / Oracle 20260712180759 / PostgreSql 20260712180811), committed BE d3ca5371. | P2 | E2 (config + 3-provider migration inspected) | RESOLVED | RESOLVED |
| CO-02 | scripe-cli new-module/new-feature generator | Backend: emits `e.Name` search spec for every entity (breaks Name-less entities) and picks the first property (often an FK GUID) as the search field; omits Application GlobalUsings; omits module registration in RegisterModules; omits TenantId index; **does NOT make entities tenant-aware (no TenantId/ITenantAwareEntity) and does NOT stamp tenant in Create handlers — P0 cross-tenant risk when the module owns tenant data**; generates optional dates as non-nullable; scaffold tests assume generic CRUD; generates a singular placeholder entity + full CRUD + DB table; **emits manual `AddScoped<IObjectMappingRule>` in Application DI that collides with AstraFlow auto-discovery → AFD301 duplicate-pair startup crash (blocked app boot since 2A-03)**. Frontend: module-registry locale spread appended without ensuring prior entry has trailing comma; permission-constants only module-level (route map references per-entity keys); omits per-entity locale folders. | P2 (tooling debt; P0/P1 impact if unreviewed) | E3 (reproduced across OrgCore, PartyKernel, HRMS, CustomFields) | Fix generator before next new-module scaffold; until then every scaffolded module MUST be hand-audited for tenant scoping AND mapping-rule registration | OPEN |
| CO-03 | AstraFlow mapping-rule double-registration (AFD301) | 4 modules manually registered `IObjectMappingRule` on top of auto-discovery → AFD301 startup crash; API could not start since 2A-03. Manual registrations removed from OrganizationCore/PartyKernel/Hrms/CustomFields Application DI (mirror Identity auto-discovery). | P1 | E4 (seed boots full host after fix) | Committed in BE f817e7a6 | RESOLVED |
| CO-05 | Generator `--no-cleaner-bg-service` still wires cleanup job (Analytics 2A-11) | `scripe new-module Analytics --with-no-entity --no-cleaner-bg-service` skipped generating `AnalyticsSoftDeleteCleanupJob` but STILL emitted its `using ...BackgroundJobs;` import and both `AddScoped<AnalyticsSoftDeleteCleanupJob>()` + `AddScoped<IAutoRegisteredJob>(...)` registrations in Infrastructure DI → dangling type reference / compile break on a fresh module. Removed the dead references (append-only event store needs no soft-delete cleanup). Generator flag must also suppress the DI registrations, not just the file. | P2 (tooling) | E4 (fresh generate reproduced) | Fixed in BE a4b3e19c; generator fix folded into CO-02 | RESOLVED |
| CO-04 | Host module-registration gap (WorkManagement 2A-10) | WorkManagement built + passed 19/19 tests while NEVER wired into `src/Host/API/Extensions/ModuleRegistration.cs` — only a stray `using WorkManagement.Infrastructure;` sitting INSIDE the doc-comment block, no `AddWorkManagementModule` conditional. DbContext, permission/menu providers, migrations, and endpoints were all dead at runtime. Added registration block + moved the using to imports; boot-verified `Module registered: WorkManagement v1.0`. Same failure mode as the 2A-03/2A-04 OrgCore/PartyKernel registration gap → **recurring CO-02 generator defect**: new-module emits the `using` into the doc-comment and skips the registration block. **Reproduced LIVE again on 2A-11 Analytics generate** (`using Analytics.Infrastructure;` wedged in doc-comment, no `AddAnalyticsModule` block) — confirmed systematic, not one-off; fixed same way + boot-verified `Module registered: Analytics v1.0`. | P1 | E4 (grep host + `scripe db seed` before/after, twice) | Fixed in BE 38470c10 (WM) + a4b3e19c (Analytics); generator fix folded into CO-02 | RESOLVED |

---

## COMMAND EVIDENCE LOG

| Timestamp | Command | Exit | Interpretation |
| --- | --- | --- | --- |
| 2026-07-19 | node --version | 0 | v26.2.0; differs from CI Node 22 |
| 2026-07-19 | pnpm --version | 0 | 11.9.0; repository does not pin a concrete package manager |
| 2026-07-19 | verify-postapproval-output.mjs | 0 | 3 approval artifacts, 145 route rows, 0 failures |
| 2026-07-19 | verify-discovery-output.mjs | 0 | 13 required discovery files, 0 failures |
| 2026-07-19 | verify-prototype-contract.mjs | 0 | 21/21 isolated workflow contracts passed |
| 2026-07-20 | focused Nexus/review Vitest | 0 | 13/13 responsive-shell and workbench regression tests passed |
| 2026-07-20 | full frontend Vitest | 0 | 36 files, 209/209 tests passed |
| 2026-07-20 | TypeScript + scoped ESLint + Prettier | 0 | TypeScript clean; lint 0 errors/9 pre-existing warnings; formatting clean |
| 2026-07-20 | Playwright UI matrix | 0 | 12/12 public-login and authenticated-workbench cases passed at 1440, 390, and 320 |
| 2026-07-20 | `scripe build frontend` | 0 | Next 16.2.9 production build; 124 static pages; `/settings/ui-review` included |
| 2026-07-20 | `scripe validate-locales` | 1 | EN/AR parity 0 missing; 30 undefined Edition Comparison keys and 5,926 dead keys remain |
| 2026-07-11 | `dotnet --version` | 0 | 10.0.301 |
| 2026-07-11 | `node --version` | 0 | v26.2.0 |
| 2026-07-11 | `pnpm --version` | 0 | 11.9.0 |
| 2026-07-11 | `scripe build backend` | (running) | baseline pending |

---

## RISK REGISTER (live)

| ID | Risk | Severity | Mitigation | Status |
| --- | --- | --- | --- | --- |
| L-04 | UI verification lacked an isolated production-route server and authenticated fixtures | High | Isolated port/config and deterministic authenticated fixtures now pass 12/12; live-backend and per-route visual evidence remain required | PARTIALLY MITIGATED |
| L-05 | Local Node v26.2.0 and unpinned pnpm differ from CI Node 22/latest pnpm installation | Medium | Record drift; propose a separate verified pinning change rather than silently changing toolchains | OPEN |
| L-01 | No Flutter app exists — Release 1 mandates offline-first coach app | Critical (scope) | Surface to user; Flutter is a whole workstream, not a carryover | OPEN |
| L-02 | Historical plans (Enterprise Foundation, 11-phase) conflict with authoritative Sports-Ops-OS direction | High | Authority hierarchy: authoritative docs win; historical are non-binding | MANAGED |
| L-03 | Submodule commits must be updated in parent repo when backend/frontend change | Medium | Commit submodule pointer bumps deliberately | OPEN |

---

## DECISIONS LOG

| ID | Decision | Rationale | Date |
| --- | --- | --- | --- |
| D-02 | Approve bounded-hybrid product design language | Operational Ledger is the universal foundation; inspectors and comfortable density are limited to evidence-backed use cases | 2026-07-19 |
| D-03 | Start the UI migration opt-in, not with global primitive default changes | Button/Card/GenericCrudView fan-out is too broad for an unproven default flip; representative evidence must pass first | 2026-07-19 |
| D-01 | Fan out doc reading + repo discovery to subagents | Authoritative docs ~38k+ lines; protect main context for implementation | 2026-07-11 |
