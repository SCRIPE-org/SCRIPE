# SCRIPE All-Context Audit And Atlassian Pack

Generated: 2026-07-06  
Branch observed: `development`  
Scope: root strategy docs, existing audit reports, backend/frontend module shape, docs portal content shape, and Football Academy OS vertical docs/showcase references.

## Executive Summary

SCRIPE is directionally coherent: the locked product line is a horizontal enterprise business foundation with Football Academy OS as the first vertical wedge. The strongest current reality is the platform/control-plane foundation: identity, entitlements, compliance, plugins, marketplace, frontend docs portal, SCRIPE CLI/Studio, and a substantial body of planning/audit material.

The main gap is also clear: the Football OS Release 1 asks for academy operations plus coach intelligence, but the horizontal modules it depends on are not all implemented as first-class backend modules yet. Existing reports already frame this honestly: SCRIPE is a strong modular monolith and platform control plane, not yet a complete horizontal B2B operations suite.

Rovo execution status: Atlassian Rovo was requested, but the plugin returned `403` with "app is not installed on this instance." No Jira or Confluence changes were made. This report includes paste-ready Confluence and Jira content so the work can be retried after Atlassian app access is fixed.

## Evidence Snapshot

Local docs and reports reviewed by structure/content:

- `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`
- `SCRIPE_AI_CONTEXT_MASTER.md`
- `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md`
- `AGENTS.md`, `CODEX.md`, `CLAUDE.md`, `PRODUCT.md`, `README.md`
- `COMPREHENSIVE-AUDIT-REPORT-2026-06-15.md`
- `ORIGINAL_REQUEST.md`
- `.antigravity-plan.md`
- `reports/SCRIPE_Backend_Business_Reality_Audit.md`
- `reports/SCRIPE_Backend_PostFix_Delta_Audit.md`
- `reports/SCRIPE_Phase0_Runtime_Tests_And_Architecture_Stabilization.md`
- `reports/SCRIPE_Frontend_Docs_Portal_Truth_Sync.md`
- `reports/SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md`

Vertical docs reviewed by structure/content:

- `SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`
- `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`
- `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack.md`
- `SCRIPE-Vertical/football-academy-os/showcase/SCRIPE_Football_Academy_OS_Super_Showcase_README.md`

Current implementation shape:

- Backend actual modules observed under `SCRIPE-Backend/src/Modules`: `Compliance`, `Entitlements`, `Hotel`, `Identity`, `Marketplace`, `Plugins`.
- Frontend module folders observed under `SCRIPE-Frontend/src/modules`: `auth`, `compliance`, `customization`, `docs`, `ecosystem`, `entitlements`, `home`, `hotel`, `identity`, `marketplace`, `messaging`, `monitoring`, `plugins`, `profile`, `_template`.
- Frontend docs portal content is real TypeScript content under `SCRIPE-Frontend/src/modules/docs/src/data/content`, with commercial, technical, module, API, infrastructure, frontend, security, and tutorial pages.
- Earlier inventory observed the AI context and Football continuation guide as root context files. The continuation guide has since been moved to `SCRIPE-Vertical/football-academy-os/` during the SFAOCR1-12 organization pass.

## Current Truth

### What Is Solid

- SCRIPE has a strong modular platform core: identity, permissions, tenancy, entitlements, platform billing, compliance/privacy, plugins/marketplace records, webhooks, localization, docs portal, and CLI/Studio tooling.
- The planning corpus is unusually rich. The platform blueprint, AI context, Football continuation guide, MVP execution blueprint, market research, validation pack, and existing backend audits are mutually reinforcing on the big direction.
- The docs portal is the right home for durable product/technical docs. The old `docs/` markdown tree should remain legacy/reference unless explicitly migrated through the portal content system.
- The Football wedge is well-defined: academy-side operations plus coach evidence/intelligence, not generic sports management and not a Pitchmark clone.

### What Is Not Yet True Enough To Claim

- SCRIPE is not yet a full horizontal enterprise business foundation in executable code. Organization, CRM, HRMS, Finance, Documents, Workflow, Service Management, Work Management, Scheduling/Booking, Catalog, and Inventory are still target foundations or partial surfaces rather than first-class backend modules.
- Football Academy OS is not yet implemented as backend modules/mobile app. It exists mostly as strategy, MVP blueprint, validation plan, and showcase assets.
- Marketplace/plugins should not be treated as the immediate product wedge for Football OS. Existing audits recommend postponing expansion there until core business modules are real.
- True production microservices readiness should remain carefully worded. Current reports classify the platform as modular monolith/server-role ready with partial future microservices readiness.

## Football OS Fit-Gap

| Football R1 Need | Current SCRIPE Support | Gap |
|---|---|---|
| Academy tenant setup | Identity/tenant/entitlements foundation exists | Need academy onboarding flow and Sports tenant configuration |
| Branches | Tenant hierarchy and frontend tenant surfaces exist | Need Organization/Branch module semantics for academies |
| Staff/coaches | Identity/admin/user roles exist | Need HRMS StaffMember and CoachSportProfile separation |
| Players | No first-class sports player module observed | Need Sports Core Player aggregate; player is not User |
| Guardians | CRM/contact concept planned | Need CRM/contact foundation with guardian relationships |
| Squads/age groups/seasons | Not observed as backend modules | Need Sports Core |
| Training sessions/attendance | Not observed as sports modules | Need Sports Core sessions and attendance |
| Football positions/formations/pitch zones | Present in vertical specs only | Need Football Pack |
| Position Trial / fixed-position development | Present in specs/showcase only | Need Football Pack scoring/evidence engine |
| Coach Flutter app/offline sync | Specified in MVP blueprint | Need mobile API plus offline envelope contract |
| Manual finance activation | Entitlements/platform billing exists | Need tenant business finance boundary; do not reuse SCRIPE platform invoices blindly |
| Analytics/reports | Docs and some platform analytics exist | Need Sports analytics pack and report templates |
| Documents | Core file upload exists | Need document vault/versioning/checklists/permissions |
| Workflow/work management | Planned in platform blueprint | Need reusable horizontal modules consumed by sports |

## Priority Roadmap

### Phase 0: Truth And Access Stabilization

Goal: prevent planning and docs from over-claiming while unlocking Atlassian execution.

Deliverables:

- Fix Atlassian Rovo app installation/access so search/create/update work in Jira and Confluence.
- Decide canonical Jira project key and Confluence space/page parent for SCRIPE platform + Football OS.
- Mark current context docs as tracked or intentionally local/untracked.
- Reconcile conflicting microservices docs/report language into one current-reality note in the docs portal.
- Keep generated/localized docs in sync with code truth; avoid new root/docs markdown as durable documentation.

### Phase 1: Horizontal Foundation Slice For Football

Goal: build the minimum real horizontal substrate Football OS must consume.

Recommended order:

1. Organization/Branch foundation.
2. HRMS Core StaffMember and staff role/profile split.
3. CRM Lite contacts/guardian/follow-up pipeline.
4. Documents/File foundation upgrade to document vault semantics.
5. Work Management basic tasks/development tasks.
6. Finance Lite manual activation and tenant business billing boundary.
7. Analytics foundation/report definitions.

### Phase 2: Sports Core

Goal: create generic sports domain without football-only coupling.

Core epics:

- Sport registry.
- Seasons/programs/age groups.
- Squads.
- Players.
- Guardian relationships.
- Coach sport profiles.
- Training sessions.
- Attendance.
- Evaluation templates and metric definitions.
- Development plans and tasks.
- Offline sync envelope/API contracts.

### Phase 3: Football Pack

Goal: implement the differentiating intelligence layer.

Core epics:

- Football position hierarchy.
- Role styles.
- Formations.
- Pitch zones.
- Football metric pack.
- Position weighting profiles.
- Position Trial state machine.
- Position fit/confidence scoring.
- Fixed-position baselines.
- Football-specific reports.

### Phase 4: Academy Web Portal

Goal: make academy management feel buyable, not decorative.

Core surfaces:

- Academy command center.
- Branch management.
- Coach/staff management.
- Player registry.
- Squad builder.
- Session planner.
- Position trial board.
- Player profile.
- Evaluation template studio.
- Reports center.
- Manual finance activation.
- Settings/governance.

### Phase 5: Flutter Coach App And Mobile API

Goal: capture field evidence where it actually happens.

Core surfaces:

- Login + tenant/context selection.
- Today screen.
- Squad roster.
- Attendance capture.
- Pitch builder.
- Quick evaluation.
- Detailed evaluation.
- Position Trial mode.
- Scrimmage/match mode.
- Physical/gym and mental/behavioral restricted modes.
- Offline queue and sync conflict handling.

### Phase 6: Pilot Validation And Scope Lock

Goal: validate before widening.

Deliverables:

- Interview owners, directors/head coaches, daily coaches, ops/admin/finance, and specialist roles.
- Run pilot qualification scoring.
- Validate manual finance, attendance, coach evaluation speed, trial evidence, reports, and Arabic/RTL expectations.
- Kill or revise features that fail field validation.

## Risks

| Risk | Severity | Mitigation |
|---|---:|---|
| Docs overstate implemented platform breadth | High | Add current-reality banners and use code-backed status labels |
| Football vertical duplicates missing horizontal modules | High | Build reusable horizontal modules first; forbid SportsCRM/FootballFinance style shortcuts |
| Entitlements remains overloaded | High | Fence platform billing; do not model tenant business finance on SCRIPE platform invoices without explicit abstraction |
| Coach app delayed behind web-only implementation | High | Treat Flutter/offline sync as Release 1, not later polish |
| Product expands into booking, parents, players, marketplace, AI, video too early | Medium/High | Keep out-of-scope list active in Jira and Confluence |
| Atlassian execution blocked | Medium | Fix app install/access; use this report as import-ready backlog |
| Untracked golden context docs get lost | Medium | Decide whether to track them or generate them from canonical sources |

## Confluence Page Draft

Title: `SCRIPE Platform + Football Academy OS: Current Reality, Roadmap, And Execution Pack`

Body:

```markdown
# SCRIPE Platform + Football Academy OS: Current Reality, Roadmap, And Execution Pack

Generated: 2026-07-06

## Decision

SCRIPE is the reusable horizontal enterprise platform. Football Academy OS is the first vertical wedge.

Release 1 should ship Academy Web Portal, Flutter Coach App, SCRIPE horizontal foundation, Sports Core, and Football Intelligence Engine together. Do not reduce it to "coach app now, academy portal later."

## Current Reality

SCRIPE has strong platform/control-plane foundations: Identity, Entitlements, Compliance, Plugins, Marketplace, frontend docs portal, CLI, and Studio.

The horizontal business foundation required by Football OS is not fully implemented yet. Organization, CRM, HRMS, Documents, Work Management, Workflow, Catalog, Finance, Inventory, Analytics, and Scheduling/Booking must be built or truthfully scoped before Football OS can be production-ready.

## Football OS Release 1

In scope:

- Academy Web Portal
- Flutter Coach App
- Sports Core
- Football Pack
- Position Trial Engine
- Fixed Position Development
- Offline-first coach workflow
- Manual payment activation
- Internal reports and analytics
- Arabic/RTL-ready workflows

Out of scope:

- Parent/player portals
- Public booking
- Marketplace
- Autonomous AI decisions
- Video and wearables
- Hotels/travel/equipment marketplace

## Execution Roadmap

1. Phase 0: Truth/access stabilization
2. Phase 1: Horizontal foundation slice
3. Phase 2: Sports Core
4. Phase 3: Football Pack
5. Phase 4: Academy Web Portal
6. Phase 5: Flutter Coach App and mobile API
7. Phase 6: Pilot validation

## Key Risks

- Avoid claiming modules that code does not prove.
- Avoid duplicating horizontal modules inside the football vertical.
- Keep Entitlements scoped to SCRIPE platform billing/feature gating.
- Keep Flutter/offline coach workflow in Release 1.
- Fix Atlassian Rovo app access before automated Jira/Confluence updates.
```

## Jira Seed Backlog

Suggested project: `SCRIPE` or `SCR`  
Suggested issue type mapping: Initiative/Epic if available; otherwise Task/Story.

### Initiative: Stabilize Platform Truth And Atlassian Execution

Summary: `Stabilize SCRIPE source-of-truth, docs truth, and Atlassian execution`

Description:

```markdown
Goal: align implemented SCRIPE reality, source-of-truth docs, and Atlassian project tracking before new platform/Football OS build work.

Acceptance criteria:
- Atlassian Rovo app access works for search/create/update.
- Canonical Jira project and Confluence space/page parent are documented.
- `SCRIPE_AI_CONTEXT_MASTER.md` remains root platform context and `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md` is the Football vertical continuation guide.
- Docs portal contains current-reality language for modular monolith/server roles vs true microservices.
- No durable technical docs are added to root/docs markdown trees outside the docs portal workflow.
```

Seed tasks:

- `Fix Atlassian Rovo app installation/access`
- `Define Jira project key and Confluence page hierarchy for SCRIPE/Football OS`
- `Decide tracking policy for golden AI context docs`
- `Reconcile microservices readiness wording across docs portal and reports`
- `Create docs portal current-reality page for Platform vs Football wedge`

### Initiative: Build Horizontal Foundation Slice For Football OS

Summary: `Build reusable horizontal business foundation required by Football OS R1`

Description:

```markdown
Goal: implement the minimum horizontal modules Football OS must consume without creating vertical duplicates.

Acceptance criteria:
- Organization/Branch supports academy branch semantics.
- HRMS Core separates StaffMember from Admin/User identity.
- CRM Lite supports guardian/contact/follow-up pipeline.
- Documents foundation supports document vault semantics beyond file upload.
- Work Management supports development tasks.
- Finance Lite supports manual payment activation without conflating tenant finance with SCRIPE platform billing.
- Analytics foundation supports Sports dashboards/report definitions.
```

Seed epics:

- `Organization and Branch Foundation`
- `HRMS Core StaffMember Foundation`
- `CRM Lite Contacts, Guardians, and Follow-ups`
- `Documents Vault Foundation`
- `Work Management Basic Tasks`
- `Finance Lite Manual Activation`
- `Analytics Foundation and Report Definitions`

### Initiative: Sports Core

Summary: `Implement Sports Core generic domain foundation`

Description:

```markdown
Goal: create the reusable sports layer used by Football first and future sports later.

Acceptance criteria:
- Sports Core owns sport, season, program, age group, squad, player, guardian relationship, coach sport profile, sessions, attendance, generic evaluation, metrics, development plan, and offline sync envelope contracts.
- Football-specific entities stay out of Sports Core unless they are generic enough.
- All tenant-scoped tables include TenantId and required indexes.
- Player is not modeled as User.
- Guardian is contact-linked data in R1, not parent portal identity.
```

Seed epics:

- `Sports Registry`
- `Seasons, Programs, and Age Groups`
- `Squads`
- `Players`
- `Guardian Relationships`
- `Coach Sport Profiles`
- `Training Sessions`
- `Attendance`
- `Evaluation Templates and Metric Definitions`
- `Development Plans`
- `Offline Sync Envelope Contracts`

### Initiative: Football Pack And Intelligence Engine

Summary: `Implement Football Pack position, pitch, and evidence engine`

Description:

```markdown
Goal: implement the differentiating Football Academy OS intelligence layer.

Acceptance criteria:
- Football Pack owns positions, role styles, formations, pitch zones, football metric pack, position weighting, Position Trial, fit/confidence scoring, fixed-position baselines, and football reports.
- Coach-reviewed evidence is preserved; Release 1 does not make autonomous AI decisions.
- Position Trial state machine supports open, evidence gathering, ready for review, fixed, extended, rejected, and archived flows.
```

Seed epics:

- `Football Position Hierarchy`
- `Role Styles`
- `Formations`
- `Pitch Zones`
- `Football Metric Pack`
- `Position Weighting Profiles`
- `Position Trial State Machine`
- `Position Fit and Confidence Scoring`
- `Fixed Position Baselines`
- `Football Reports`

### Initiative: Academy Web Portal

Summary: `Build Academy Web Portal for Football OS R1`

Description:

```markdown
Goal: build the academy-side operating portal that owners, directors, head coaches, admins, and specialists can use from day one.

Acceptance criteria:
- Portal includes command center, branches, staff/coaches, player registry, squad builder, session planner, position trial board, player profile, template studio, reports, manual finance activation, and settings/governance.
- Uses SCRIPE frontend module architecture and DI/viewmodel/repository/service layering.
- Uses shared UI components and localized EN/AR keys.
```

Seed epics:

- `Academy Command Center`
- `Branch Management`
- `Staff and Coach Management`
- `Player Registry`
- `Squad Builder`
- `Session Planner`
- `Position Trial Board`
- `Player Profile`
- `Evaluation Template Studio`
- `Reports Center`
- `Manual Finance Activation`
- `Settings and Governance`

### Initiative: Flutter Coach App And Mobile API

Summary: `Build offline-first Flutter Coach App and mobile API`

Description:

```markdown
Goal: capture training evidence during real field sessions with reliable offline-first behavior.

Acceptance criteria:
- Coach can log in, select context, view today's sessions, mark attendance, open pitch builder, submit quick/detailed evaluations, run position trial mode, manage offline queue, and sync safely.
- Mobile API validates tenant, branch, coach assignment, idempotency, sequence, conflict state, and audit events.
- Offline duplicate submissions are handled by idempotency keys.
```

Seed epics:

- `Mobile Authentication and Tenant Context`
- `Today Screen`
- `Squad Roster`
- `Attendance Capture`
- `Pitch Builder`
- `Quick Evaluation`
- `Detailed Evaluation`
- `Position Trial Mode`
- `Scrimmage and Match Mode`
- `Physical and Mental Restricted Modes`
- `Offline Queue and Conflict Resolution`

### Initiative: Pilot Validation

Summary: `Validate Football OS with academy owners, coaches, and operators`

Description:

```markdown
Goal: validate the Football Academy OS wedge before expanding scope.

Acceptance criteria:
- Interview owner/director/head coach/daily coach/admin/specialist personas.
- Record evidence using the validation pack.
- Score pilot readiness and kill criteria.
- Confirm Arabic/RTL expectations, coach workflow speed, manual finance acceptance, and position-trial value.
```

Seed tasks:

- `Run owner/director discovery interviews`
- `Run head coach and daily coach discovery interviews`
- `Run operations/admin/finance discovery interviews`
- `Run specialist role interviews`
- `Create pilot qualification scorecard in workspace`
- `Decide pilot scope and kill criteria`

## Verification Notes

No code changes were made. This is a planning/audit artifact only. Rovo write operations were blocked by Atlassian app access (`403`). A full `scripe check` was not run because no application code or docs portal source files were changed.
