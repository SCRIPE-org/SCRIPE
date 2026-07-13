# SCRIPE — Execution Progress Ledger

> **Role:** Durable progress ledger for the full engagement (Phase 1 carryover closure → revised Phase 2 → next-step plan).
> **Owner:** AI Technical Lead (accountable owner mode).
> **Started:** 2026-07-11
> **Authority order:** Ultimate Master Blueprint → Sports Ops OS Release 1 → specialized MVP blueprints → Phase 1 As-Built/Carryover → Revised Phase 2 → Ultimate Implementation Master Plan → repository evidence → historical plans.

---

## GLOBAL GOAL

Bring SCRIPE from its current eight-module as-built state through:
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
| 5 | Revised Phase 2 (2A→2E) | IN PROGRESS | Wave 2A underway — see Wave 2A table below | Continue 2A-05 |
| 6 | Next-major-step plan + STOP | PENDING | — | After Phase 2 verified |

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
| 2A-09 | CustomFields Minimum Slice (CustomField definition, tenant-scoped, registry-validated entity keys) | **DONE (backend+frontend+docs)** | BE f817e7a6, FE bd6b858d, root (pending pointer commit) | Build 0/0; tests **19/19** (incl 3 ownership-guard); migrations 3 providers (TenantId index + unique (TenantId,EntityTypeKey,Key), 0 cross-module FK); **AFD301 seed-crash root-caused + fixed**; **8/8 adversarial-review findings fixed** (2×P1 ownership, P1 soft-delete recreate, P2 pagination clamp, 4×P3 dead-using); arch-check CustomFields **91/100, 0 critical**; seed verified ✅; FE tsc/eslint 0, EN/AR parity, route + Docs Portal page. |
| 2A-10 | WorkManagement Minimum Slice | IN PROGRESS | — | Current WP |
| 2A-11 | Analytics Event Foundation | PENDING | — | After 2A-10 |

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
| CO-01 | OrganizationCore persistence | 6 entity configs missing `HasIndex(e => e.TenantId)`; global tenant filter runs per read → table scans. Migration also predates any index. | P2 | E2 (config + migration inspected) | Before 2A exit gate | OPEN |
| CO-02 | scripe-cli new-module/new-feature generator | Backend: emits `e.Name` search spec for every entity (breaks Name-less entities) and picks the first property (often an FK GUID) as the search field; omits Application GlobalUsings; omits module registration in RegisterModules; omits TenantId index; **does NOT make entities tenant-aware (no TenantId/ITenantAwareEntity) and does NOT stamp tenant in Create handlers — P0 cross-tenant risk when the module owns tenant data**; generates optional dates as non-nullable; scaffold tests assume generic CRUD; generates a singular placeholder entity + full CRUD + DB table; **emits manual `AddScoped<IObjectMappingRule>` in Application DI that collides with AstraFlow auto-discovery → AFD301 duplicate-pair startup crash (blocked app boot since 2A-03)**. Frontend: module-registry locale spread appended without ensuring prior entry has trailing comma; permission-constants only module-level (route map references per-entity keys); omits per-entity locale folders. | P2 (tooling debt; P0/P1 impact if unreviewed) | E3 (reproduced across OrgCore, PartyKernel, HRMS, CustomFields) | Fix generator before next new-module scaffold; until then every scaffolded module MUST be hand-audited for tenant scoping AND mapping-rule registration | OPEN |
| CO-03 | AstraFlow mapping-rule double-registration (AFD301) | 4 modules manually registered `IObjectMappingRule` on top of auto-discovery → AFD301 startup crash; API could not start since 2A-03. Manual registrations removed from OrganizationCore/PartyKernel/Hrms/CustomFields Application DI (mirror Identity auto-discovery). | P1 | E4 (seed boots full host after fix) | Committed in BE f817e7a6 | RESOLVED |

---

## COMMAND EVIDENCE LOG

| Timestamp | Command | Exit | Interpretation |
| --- | --- | --- | --- |
| 2026-07-11 | `dotnet --version` | 0 | 10.0.301 |
| 2026-07-11 | `node --version` | 0 | v26.2.0 |
| 2026-07-11 | `pnpm --version` | 0 | 11.9.0 |
| 2026-07-11 | `scripe build backend` | (running) | baseline pending |

---

## RISK REGISTER (live)

| ID | Risk | Severity | Mitigation | Status |
| --- | --- | --- | --- | --- |
| L-01 | No Flutter app exists — Release 1 mandates offline-first coach app | Critical (scope) | Surface to user; Flutter is a whole workstream, not a carryover | OPEN |
| L-02 | Historical plans (Enterprise Foundation, 11-phase) conflict with authoritative Sports-Ops-OS direction | High | Authority hierarchy: authoritative docs win; historical are non-binding | MANAGED |
| L-03 | Submodule commits must be updated in parent repo when backend/frontend change | Medium | Commit submodule pointer bumps deliberately | OPEN |

---

## DECISIONS LOG

| ID | Decision | Rationale | Date |
| --- | --- | --- | --- |
| D-01 | Fan out doc reading + repo discovery to subagents | Authoritative docs ~38k+ lines; protect main context for implementation | 2026-07-11 |
