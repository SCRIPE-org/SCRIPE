# 05 — Live Jira (`scripe.atlassian.net`) vs. R3 Audit & Sprint Readiness (`R2 Reconciled`)

> **Provenance**:
> - **`VERIFIED_BY_ARGON_MCP`**: Verified live on `2026-10-27` by Argon via connected Atlassian MCP (`getAccessibleAtlassianResources`, `searchJiraIssuesUsingJql`, `getJiraIssue`, `listJiraBoards`, `listJiraBoardSprints`, `getJiraProjectVersions`) against **`https://scripe.atlassian.net`** (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`). **Zero Jira modifications were made; all 25 issues (`SCRIPE-723`–`SCRIPE-747`) remain untouched.**
> - **`NOT_VERIFIED` (in Codex Goal 02 Session)**: During Goal 02, Codex's Atlassian MCP session only exposed `https://mmc-dev-team.atlassian.net` (`cloudId: 583d14a9-a719-4104-b58a-a7a0781337e9`), so Codex could not independently re-query `scripe.atlassian.net` ([`06_JIRA_FIGMA_ROADMAP_AND_NEXT_ACTION.md:7-16`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/12_GOAL_02_CODEX_INDEPENDENT_REVIEW/06_JIRA_FIGMA_ROADMAP_AND_NEXT_ACTION.md#L7-L16)). Per governance rules, Codex's session routing limitation is recorded transparently without invalidating Argon's live `2026-10-27` `scripe.atlassian.net` evidence.  
> **Revision**: **`R2 Final Reconciliation Pass (2026-10-27)`** — Preserves verified `SCRIPE-723`–`SCRIPE-747` live MCP evidence, keeps `SCRIPE-744` strictly frontend-only, recommends one properly scoped Backend CRM Foundation Jira issue **without inventing a Jira key**, and separates Backend (`codex-backend`) vs. Frontend (`antigravity-frontend`) responsibilities.

---

## 1. Live Jira Workspace, Project, Board, Release & Sprint Verification

| Jira Dimension | R3 Pack Snapshot (`2026-10-09`, `VERIFIED_LOCAL_SOURCE`) | Argon Live MCP (`2026-10-27`, `VERIFIED_BY_ARGON_MCP`) | Codex Goal 02 (`2026-10-27`) | Reconciliation Verdict |
|---|---|---|---|---|
| **Connected Site** | Previously blocked when wrong site was attached | **`https://scripe.atlassian.net`** (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`) | `NOT_VERIFIED` (`mmc-dev-team.atlassian.net` attached in Codex session) | **`VERIFIED_BY_ARGON_MCP`** — Read-only live query succeeded against `scripe.atlassian.net`. |
| **Project** | `SCRIPE` | `SCRIPE` (`projectId: 10099`, `projectTypeKey: software`) | `NOT_VERIFIED` live; R3 files `VERIFIED_BY_CODEX` | **MATCHES** |
| **CRM Issue Range** | `SCRIPE-723` through `SCRIPE-747` (**25 issues**) | `SCRIPE-723` through `SCRIPE-747` (**25 issues total**; `project = SCRIPE AND key > SCRIPE-747` returned `0` issues) | R3 CSV/MD `SCRIPE-723`–`SCRIPE-747` `VERIFIED_BY_CODEX` | **100% MATCH** — Canonical range is **`SCRIPE-723`–`SCRIPE-747` (25 issues)**; zero issues created or edited. |
| **Issue Statuses & Assignees** | All 25 in `Backlog`, unassigned | All **25 issues in `Backlog`** (`statusCategory: To Do`), `assignee: null`, `reporter: Seif Moustafa`, updated `2026-10-09T06:00`–`06:02+0300` | `NOT_VERIFIED` live | **100% MATCH** — No ticket has been started or modified since Oct 9. |
| **Release / FixVersion** | `CRM P0 — Planned (Gated)` (unreleased) | Version `id: "10080"`, `name: "CRM P0 — Planned (Gated)"`, `released: false`, `archived: false` | `NOT_VERIFIED` live | **100% MATCH** |
| **Scrum Board** | Not verified in R3 | **`boardId: 100` (`SCRIPE Dev`, `type: scrum`)** | `NOT_VERIFIED` live | **`VERIFIED_BY_ARGON_MCP`** |
| **Scrum Sprints** | Proposed waves `S0`–`S5` in [`SPRINT_PLAN_PROPOSED.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md) | `listJiraBoardSprints(boardId: 100, state: "all")` returned **`total: 0, values: []`** | [`SPRINT_PLAN_PROPOSED.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md) `VERIFIED_BY_CODEX` as planning-only | **CONFIRMED**: Live Jira has **`0` sprints** (`VERIFIED_BY_ARGON_MCP`). `SPRINT_PLAN_PROPOSED.md` is planning guidance only. |

---

## 2. Complete Live 25-Issue Catalog (`SCRIPE-723` – `SCRIPE-747`, Untouched — `VERIFIED_BY_ARGON_MCP`)

| Key | Type | Parent Epic | Priority | Live Status | Live Labels | Summary | Live `Blocks` Links |
|---|---|---|---|---|---|---|---|
| `SCRIPE-723` | Epic | — | Highest | `Backlog` | `crm-p0` | `CRM P0 \| Governance, baseline and contracts` | Parent of `730`, `731` |
| `SCRIPE-724` | Epic | — | High | `Backlog` | `crm-p0` | `CRM P0 \| Party-backed Leads and Qualification` | Parent of `732`, `733`, `734` |
| `SCRIPE-725` | Epic | — | Medium | `Backlog` | `crm-p0` | `CRM P0 \| Accounts, Contacts and Relationships` | Parent of `735`, `736` |
| `SCRIPE-726` | Epic | — | High | `Backlog` | `crm-p0` | `CRM P0 \| Opportunities and Stage Lifecycle` | Parent of `737`, `738`, `746` |
| `SCRIPE-727` | Epic | — | Medium | `Backlog` | `crm-p0` | `CRM P0 \| Activities, Follow-ups and Communications` | Parent of `739`, `740` |
| `SCRIPE-728` | Epic | — | High | `Backlog` | `crm-p0` | `CRM P0 \| HQ Fulfillment and Platform Sales Migration` | Parent of `741`, `742`, `743` |
| `SCRIPE-729` | Epic | — | High | `Backlog` | `crm-p0` | `CRM P0 \| Reports, Frontend, Accessibility and QA` | Parent of `744`, `745`, `747` |
| `SCRIPE-730` | Task | `SCRIPE-723` | Highest | `Backlog` | `crm-p0,decision-gate,founder-signoff,gate-g0` | `CRM P0 \| Sign off six RC2 product decisions` | Blocks `733`, `737`, `739`, `743`, `746`, `747` |
| `SCRIPE-731` | Task | `SCRIPE-723` | Highest | `Backlog` | `antigravity-frontend,codex-backend,contract-freeze,crm-p0,execution-hardening,gate-g0,local-first,needs-contract` | `CRM P0 \| Local as-built baseline + source pack and contract freeze` | Blocks `733`, `735`, `737`, `739`, `740`, `742`, `744`, `745`, `746`, `747` |
| `SCRIPE-732` | Task | `SCRIPE-724` | Highest | `Backlog` | `codex-backend,crm-p0,execution-hardening,local-first,needs-contract,party-kernel,slice-party` | `Party P1 \| Verify CRM-facing atomic create/search/summary contracts` | Blocks `733`, `734`, `735`, `736`, `747` |
| `SCRIPE-733` | Story | `SCRIPE-724` | High | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,slice-lead` | `CRM Lead \| Secure intake, ownership, list/detail and idempotency` | Blocked by `730`, `731`, `732`; Blocks `734`, `747` |
| `SCRIPE-734` | Story | `SCRIPE-724` | High | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,party-kernel,slice-lead` | `CRM Lead \| Qualification, duplicate candidates and conversion intent` | Blocked by `732`, `733`; Blocks `737`, `747` |
| `SCRIPE-735` | Story | `SCRIPE-725` | Medium | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,party-kernel,slice-account` | `CRM Account 360 \| Party-backed summary and relationships` | Blocked by `731`, `732`; Blocks `736`, `737`, `747` |
| `SCRIPE-736` | Story | `SCRIPE-725` | Medium | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,party-kernel,slice-account` | `CRM Contacts \| Search and relation context` | Blocked by `732`, `735`; Blocks `747` |
| `SCRIPE-737` | Story | `SCRIPE-726` | High | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,slice-deal` | `CRM Opportunities \| Create, qualify, pipeline and close` | Blocked by `730`, `731`, `734`, `735`; Blocks `738`, `743`, `745`, `746`, `747` |
| `SCRIPE-738` | Story | `SCRIPE-726` | High | `Backlog` | `accessibility,antigravity-frontend,codex-backend,crm-p0,execution-hardening,figma-mcp,local-first,needs-contract,slice-deal` | `CRM Kanban \| Keyboard-accessible drag/drop and authoritative stage errors` | Blocked by `737`, `744`; Blocks `747` |
| `SCRIPE-739` | Story | `SCRIPE-727` | Medium | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,slice-activity,work-management` | `CRM Activity \| Immutable timeline and WorkManagement follow-ups` | Blocked by `730`, `731`, `733`, `737`; Blocks `740`, `745`, `747` |
| `SCRIPE-740` | Story | `SCRIPE-727` | Medium | `Backlog` | `antigravity-frontend,codex-backend,communication,crm-p0,execution-hardening,local-first,needs-contract,slice-activity` | `CRM Communications \| Manual send with canonical delivery status` | Blocked by `731`, `739`; Blocks `747` |
| `SCRIPE-741` | Task | `SCRIPE-728` | High | `Backlog` | `codex-backend,crm-p0,entitlements,execution-hardening,gate-g0,local-first,migration-preflight,read-only` | `Legacy Platform Sales \| Full read-only inventory and reconciliation preflight` | Blocks `742`, `747` |
| `SCRIPE-742` | Story | `SCRIPE-728` | Medium | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,entitlements,execution-hardening,local-first,migration-cutover,needs-contract` | `HQ Sales cutover \| Safe CRM ingestion, backfill and single-writer rollout` | Blocked by `731`, `741`, `743`; Blocks `747` |
| `SCRIPE-743` | Story | `SCRIPE-728` | Medium | `Backlog` | `codex-backend,control-plane,crm-p0,entitlements,execution-hardening,local-first,needs-contract,slice-hq` | `HQ fulfillment \| Typed idempotent Control Plane/delivery handoffs` | Blocked by `730`, `737`; Blocks `742`, `747` |
| `SCRIPE-744` | Story | `SCRIPE-729` | High | `Backlog` | `antigravity-frontend,crm-p0,execution-hardening,figma-mcp,local-first,needs-contract,ui-foundations` | `CRM frontend \| Figma MCP implementation with real APIs and responsive RTL` | Blocked by `731`; Blocks `738`, `747` |
| `SCRIPE-745` | Story | `SCRIPE-729` | Medium | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,local-first,needs-contract,slice-reporting` | `CRM reporting \| Scope-filtered pipeline and sales metrics` | Blocked by `731`, `737`, `739`; Blocks `747` |
| `SCRIPE-746` | Story | `SCRIPE-726` | High | `Backlog` | `antigravity-frontend,codex-backend,crm-p0,execution-hardening,figma-mcp,local-first,needs-contract,slice-deal` | `CRM Pipeline Administration \| Tenant default stages, safe editing and history` | Blocked by `730`, `731`, `737`; Blocks `747` |
| `SCRIPE-747` | Task | `SCRIPE-729` | High | `Backlog` | `accessibility,antigravity-frontend,codex-backend,crm-p0,e2e,execution-hardening,local-first,release-gate,security` | `CRM P0 \| Cross-module security, accessibility and E2E release acceptance` | Blocked by all `730`–`746` (17 inward `Blocks` links) |

---

## 3. Final Implementation Ownership & Recommended Backend Foundation Issue (`PROPOSED`)

### 3.1 Keep `SCRIPE-744` Frontend-Only (`VERIFIED_BY_ARGON_MCP` + `VERIFIED_BY_CODEX`)
- In both live Jira (`https://scripe.atlassian.net`) and the R3 Jira CSV/markdown snapshots (`HARDENED_TICKETS_SUMMARY.md:107-115`), **`SCRIPE-744` (`CRM frontend | Figma MCP implementation with real APIs and responsive RTL`)** carries labels `antigravity-frontend, crm-p0, execution-hardening, figma-mcp, local-first, needs-contract, ui-foundations` under Epic `SCRIPE-729` (**`codex-backend` is absent**).
- `SCRIPE-744` remains **strictly Frontend UI Foundation**: `SCRIPE-Frontend/src/modules/crm/di.ts`, `index.ts`, sub-module shells, EN/AR locale parity in `module-registry.ts`, shared `CrmDataState` (`#46:451`–`#46:492`), Nexus token/RTL primitives, and typed frontend repository/service contracts. It owns **zero** backend C# projects, `CrmDbContext`, or EF Core migrations.

### 3.2 Recommended Backend Foundation Jira Issue (No Invented Jira Key)
- Because `CRM_P0_DECISION_PACKAGE_RC2.md:213` (§E row 1) bundled backend CRM scaffolding with Lead intake while Jira `SCRIPE-733` focuses on Lead domain/API/UI acceptance criteria, there is currently **no dedicated backend module foundation ticket** in `SCRIPE-723`–`SCRIPE-747`.
- **Recommendation (`PROPOSED` — Do NOT Invent a Jira Key)**:
  - Upon Gate 0 completion, create **one dedicated Backend CRM Foundation Task** in project `SCRIPE` on `https://scripe.atlassian.net` (**Jira will allocate the actual issue key upon creation; no synthetic placeholder key is assigned in planning docs**):
    - **Recommended Summary**: `CRM Backend Foundation | Scaffold CRM.{Domain,Application,Infrastructure}, CrmDbContext (crm schema + Outbox/Inbox), DI, permissions & initial migration`
    - **Recommended Parent Epic**: `SCRIPE-723` (`CRM P0 | Governance, baseline and contracts`) or `SCRIPE-724`
    - **Recommended Owner / Labels**: `codex-backend, crm-p0, backend-foundation, local-first, needs-contract`
    - **Recommended Inward `is blocked by` Links**: `SCRIPE-730`, `SCRIPE-731`
    - **Recommended Outward `blocks` Links**: `SCRIPE-733`, `SCRIPE-735`, `SCRIPE-737`, `SCRIPE-739`, `SCRIPE-743`, `SCRIPE-745`, `SCRIPE-746`, `SCRIPE-747`
    - **Bounded Scope**: `CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, `CrmDbContext` (`ModuleName => "CRM"`, `IncludeOutboxInMigrations => true` per ADR-011, `ApplyTenantFilters(modelBuilder)`), `CrmIdempotencyReceipt`, `CrmPermissionProvider`, `IEntityTypeRegistry` / `IEntityExistenceRegistry` registrations, Host DI wiring in `ModuleRegistration.cs`, initial `scripe db add-migration InitialCrm -m CRM` (`PostgreSql`, `SqlServer`, `Oracle`), and disposable PostgreSQL schema/tenancy/outbox integration tests.
  - **Zero-New-Ticket Fallback**: If the owner prefers to keep the exact 25 existing issues (`SCRIPE-723`–`SCRIPE-747`), execute this exact backend foundation scope as an explicit **Prerequisite Part A (`codex-backend`) inside `SCRIPE-733`** before `SCRIPE-733` Part B (Lead CRUD + Lead UI).

### 3.3 Recommended Dependency Link Tightening & Backend vs. Frontend Track Separation
1. **Frontend Shell Dependency Alignment (`PROPOSED`)**:
   - Currently `SCRIPE-744` only has outward `Blocks` links to `SCRIPE-738` and `SCRIPE-747`. Once `SCRIPE-744` serves as the shared CRM frontend shell/DI/locale foundation, add outward `Blocks` links from `SCRIPE-744` (or enforce as a DoR gate on the frontend sub-track) to the UI portions of `SCRIPE-733`, `SCRIPE-735`, `SCRIPE-737`, `SCRIPE-739`, `SCRIPE-745`, and `SCRIPE-746`.
2. **Track Separation with Preserved Vertical-Slice Integration Gates**:
   - On every multi-layer story (`SCRIPE-733` through `SCRIPE-746`), **Backend (`codex-backend`)** owns domain aggregates, AstraFlow handlers, EF persistence/migrations, PBAC/ACL/FLS enforcement, and PostgreSQL integration tests; **Frontend (`antigravity-frontend`)** owns `src/modules/crm/<sub-module>` MVVM layers, `@core/ui/*` views, Nexus tokens, EN/AR locales, and keyboard/RTL UX.
   - **Integration Gate**: Neither track marks the vertical slice complete until real Frontend-to-Backend HTTP integration (zero mock APIs in acceptance) passes all positive and negative C1 contract assertions (`403`, `404`, `409`, `422`).
3. **Preserve `SCRIPE-732` → `SCRIPE-733` Blocker & `0` Live Sprints**:
   - `SCRIPE-732` remains an upstream blocker of `SCRIPE-733`.
   - Live Jira board `100` (`SCRIPE Dev`) has **`0` sprints**; [`SPRINT_PLAN_PROPOSED.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md) remains a planning-only reference.

---

## 4. Goal 03 Live Jira Execution Setup Addendum (`2026-10-27` — `VERIFIED_BY_ARGON_MCP`)

> *Note: Sections 1–3 above preserve the read-only Goal 01 (`R2`) snapshot prior to Goal 03. Full Goal 03 Jira evidence, exact link IDs (`10703`–`10744` + `10777`–`10794`), and DAG verification live in [`06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md).*

1. **Owner Decision Confirmation Linked on `SCRIPE-730` (`id: 11232`)**:
   - Added structured audit comment **`commentId: 10548`** (`2026-10-27T23:14:44+03:00`) on `https://scripe.atlassian.net` recording `CRM-P0-OWNER-DECISIONS-2026-10-27` (`D1`–`D6` = `B/B/B/B/B/C` and `PD-1`–`PD-6`), keeping `SCRIPE-730` status in `Backlog` (`10108`).
2. **Allocated Backend Foundation Jira Issue — `SCRIPE-748` (`id: 11718`)**:
   - Created **`SCRIPE-748`** (`Task` `10082`, Parent Epic `SCRIPE-723`, Priority `Highest`, FixVersion `CRM P0 — Planned (Gated)` `10080`, Status `Backlog` `10108`, Labels `codex-backend, contract-gate, crm-p0, execution-hardening, local-first, needs-contract, slice-backend-foundation`): *`CRM Backend Foundation | Domain/Application/Infrastructure, CrmDbContext, DI, Permissions, Provider Migrations`*.
   - Kept **`SCRIPE-744`** strictly frontend-only (`antigravity-frontend`).
3. **Verified 60-Edge `Blocks` DAG (`0` Cycles, `0` Duplicates, `0` Sprints Created)**:
   - Live `getJiraIssue` inspection confirmed 42 pre-existing `Blocks` links (`10703`–`10744`; note that R3 CSV secondary hints `734→737`, `735→737`, `733→739`, `737→739` were not present as live Jira links, whereas `730→744`, `731→736`, `731→743`, `744→738` were missing in live Jira) and wired 18 new `Blocks` links (`10777`–`10794`) connecting `SCRIPE-748` (`730/731 → 748 → 733,734,735,736,737,739,740,742,743,745,746,747`) plus hygiene links (`10791: 730→744`, `10792: 731→736`, `10793: 731→743`, `10794: 744→738`).
   - Verified Scrum Board `100` (`SCRIPE Dev`) uses shared Filter `10132` (`project = SCRIPE AND (labels is EMPTY OR labels != governance-smoke-test) ORDER BY Rank ASC`); created **`0` sprints** and kept FixVersion `10080` unreleased.
