# 06 — Live Jira Execution Setup, Bounded Changes & 60-Edge DAG Evidence (`Goal 03`)

- **Document ID:** `SCRIPE-CRM-GOAL03-JIRA-EVIDENCE-2026-10-27`
- **Verification Provenance:** **`VERIFIED_BY_ARGON_MCP`** on `2026-10-27` (`Africa/Cairo`) via Atlassian MCP (`getAccessibleAtlassianResources`, `atlassianUserInfo`, `searchJiraIssuesUsingJql`, `getJiraIssue`, `addOrEditJiraIssueComment`, `createJiraIssue`, `executeWrite` for `issueLink`, and post-write re-read verification).
- **Connected Atlassian Cloud Site:** **`https://scripe.atlassian.net`** (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`) — **never** `mmc-dev-team.atlassian.net`.
- **Target Jira Project:** `SCRIPE` (`projectId: 10099`, `projectTypeKey: software`, `style: classic`, Project Lead: `Seif Moustafa` `712020:8e812bef-b6a5-49b8-b53f-08728d2ef393`).
- **Historical Pre-Goal-03 Snapshot Preserved:** Read-only `25`-issue baseline (`SCRIPE-723`–`SCRIPE-747`, untouched prior to `2026-10-27T23:14+03:00`) remains preserved in [`05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/11_GOAL_01_ARGON_DISCOVERY/05_JIRA_LIVE_VS_R3_AND_SPRINT_READINESS.md) (§1–§3).

---

## 1. Site, Workflow, Release & Board Pre-Flight Verification

| Dimension | Verified Live Value (`https://scripe.atlassian.net`) | Goal 03 Action & Governance Outcome |
|---|---|---|
| **Cloud Site & Project** | `https://scripe.atlassian.net` (`74a16902-07a7-43df-89a6-23a9ecf27432`), Project `SCRIPE` (`10099`) | Verified before any write; zero writes outside `SCRIPE` CRM scope. |
| **Issue Types (`SCRIPE`)** | `Epic` (`10000`), `Story` (`10008`), `Sub-task` (`10080`), `Bug` (`10081`), `Task` (`10082`), `Design` (`10115`) | Used `Task` (`10082`) under Epic `SCRIPE-723` (`11225`) for `SCRIPE-748`. |
| **Issue Link Types** | `Blocks` (`10000`: outward `"blocks"`, inward `"is blocked by"`), `Cloners` (`10001`), `Duplicate` (`10002`), `Relates` (`10003`) | Used `Blocks` (`10000`) exclusively for all 18 added dependency edges. |
| **Workflow & `SCRIPE-730` Status** | 9-status workflow: `Backlog` (`10108`) → `Ready for Sprint` → `To Do` → `In Progress` → `Code Review` → `Ready for QA` → `In QA` → `Ready for Release` → `Done`. From `Backlog`, only transition `id: "2"` (`Mark Ready for Sprint`, `isAvailable: true`) and `id: "16"` (`Mark Ready for Sprint - Sub-task`, `isAvailable: false`) exist. | **Preserved `SCRIPE-730` in `Backlog` (`10108`)**. Direct `Backlog -> Done` does not exist in workflow, and chat confirmation is recorded accurately as comment `10548` rather than falsifying formal ticket completion. |
| **FixVersion** | `id: "10080"`, `name: "CRM P0 — Planned (Gated)"`, `released: false`, `archived: false`, `startDate: null`, `releaseDate: null` | **Kept unreleased (`released: false`)** with zero dates; attached `id: "10080"` to `SCRIPE-748` so all 19 non-Epic CRM issues share the gated P0 version. |
| **Scrum Board Sharing (`Board 100`)** | `boardId: 100` (`SCRIPE Dev`, `type: scrum`), Filter `10132` (`Filter for SCRIPE board`: `project = SCRIPE AND (labels is EMPTY OR labels != governance-smoke-test) ORDER BY Rank ASC`), Estimation `customfield_10040`, Rank `10019`, `sprints: 0` (`total: 0`). *(Only other board on site is `67` `FORA board` in project `FORA` `10066`.)* | **Created `0` sprints and `0` dates.** Because Board `100` spans **all modules in project `SCRIPE`**, creating CRM sprints on Board `100` would pollute global project sprint views. Safe dedicated CRM board alternative documented in §5 below and [`08_SPRINT_AND_DELIVERY_WAVE_PLAN.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/08_SPRINT_AND_DELIVERY_WAVE_PLAN.md). |

---

## 2. Exact Bounded Jira Mutations Executed in Goal 03 (`2026-10-27`)

### 2.1 Mutation 1 — Owner Conversation Decision Evidence Comment on `SCRIPE-730`
- **Target Issue:** `SCRIPE-730` (`id: 11232` — *`CRM P0 | Sign off six RC2 product decisions`*)
- **Comment ID:** **`10548`** (`created: 2026-10-27T23:14:44.072+0300`)
- **Recorded Content Summary:**
  - Exact provenance status: `APPROVED BY OWNER IN CONVERSATION ON 2026-10-27; CANONICAL DOC/JIRA EVIDENCE SYNCED IN GOAL 03` (`Record ID: CRM-P0-OWNER-DECISIONS-2026-10-27`, citing [`01_FOUNDER_DECISION_RECORD.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/01_FOUNDER_DECISION_RECORD.md) and [`RC2_SIX_DECISIONS_SIGNOFF.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md)).
  - Explicit disclosure that approval was given by the owner in chat (`2026-10-27`, `Africa/Cairo`), **not** via cryptographic/electronic signature.
  - Full `D1`–`D6` (`B / B / B / B / B / C`) and `PD-1`–`PD-6` decision summary.
  - Explicit note keeping `SCRIPE-730` in `Backlog` until formal release/governance attachment or owner workflow transition (`Backlog -> Ready for Sprint -> ... -> Done`) is requested.

### 2.2 Mutation 2 — Created Dedicated Backend Foundation Task `SCRIPE-748`
Prior JQL search across `project = SCRIPE` confirmed zero existing backend CRM foundation issues (`SCRIPE-744` is strictly `antigravity-frontend` under `SCRIPE-729`, and `SCRIPE-733` is Lead intake/list/detail). Exactly **one** issue was created and allocated key **`SCRIPE-748`** by Jira:
- **Allocated Key & ID:** **`SCRIPE-748`** (`id: "11718"`, `created: 2026-10-27T23:14:46.405+0300`)
- **Issue Type:** `Task` (`10082`)
- **Parent Epic:** `SCRIPE-723` (`11225` — *`CRM P0 | Governance, baseline and contracts`*)
- **Summary:** `CRM Backend Foundation | Domain/Application/Infrastructure, CrmDbContext, DI, Permissions, Provider Migrations`
- **Priority:** `Highest`
- **Workflow Status:** `Backlog` (`10108`) — unassigned, zero sprint, zero dates
- **FixVersion:** `CRM P0 — Planned (Gated)` (`10080`, `released: false`)
- **Labels:** `["codex-backend", "contract-gate", "crm-p0", "execution-hardening", "local-first", "needs-contract", "slice-backend-foundation"]`
- **Scope Boundary:** Owns `CRM.Domain`, `CRM.Application`, `CRM.Infrastructure`, `tests/CRM.{Domain,Application}.Tests`, `CrmDbContext` (`Schema = "crm"`, `IncludeOutboxInMigrations => true` per ADR-011, `ApplyTenantFilters`), `ICrmRecordVisibilityPolicy` (`D4/B`), `CrmIdempotencyReceipt`, `CrmPermissionProvider` (`[PermissionRequired]` + `PlatformOnly` `provider.sales.fulfillment.request` + `ENG-OPEN-01` compatibility), `IEntityTypeRegistry`/`IEntityExistenceRegistry`, Host fail-fast DI registration, and `scripe db` migrations (`PostgreSql`, `SqlServer`, `Oracle`). **`SCRIPE-744` remains 100% frontend-only (`antigravity-frontend`).**

### 2.3 Mutation 3 — Added 18 `Blocks` Dependency Links (`10777`–`10794`)
14 links wired `SCRIPE-748` cleanly between Global Gate 0 (`SCRIPE-730`, `SCRIPE-731`) and all downstream CRM backend stories + release gate (`SCRIPE-747`), and 4 links closed missing live-Jira gate/UI hygiene gaps discovered during full-graph inspection:

| Link ID | Outward (`blocks`) | Inward (`is blocked by`) | Rationale |
|---|---|---|---|
| `10777` | `SCRIPE-730` | `SCRIPE-748` | Backend foundation requires settled owner product baseline (`SCRIPE-730`). |
| `10778` | `SCRIPE-731` | `SCRIPE-748` | Backend foundation requires frozen `C1` contract (`SCRIPE-731`). |
| `10779` | `SCRIPE-748` | `SCRIPE-733` | Lead intake/list/detail requires `CRM` projects, `CrmDbContext`, permissions, and receipts. |
| `10780` | `SCRIPE-748` | `SCRIPE-734` | Lead qualification/conversion requires `CrmDbContext` + `CrmPartyOperationCorrelation`. |
| `10781` | `SCRIPE-748` | `SCRIPE-735` | Account 360 requires `CrmAccountPartyRef` persistence and permissions. |
| `10782` | `SCRIPE-748` | `SCRIPE-736` | Contacts directory requires `CRM` module host/DI & ACL infrastructure. |
| `10783` | `SCRIPE-748` | `SCRIPE-737` | Opportunities lifecycle requires `CrmOpportunity`, `CrmPipeline`, and `CrmDbContext`. |
| `10784` | `SCRIPE-748` | `SCRIPE-739` | Immutable `CrmSalesActivity` timeline requires `CrmDbContext` & polymorphic entity registration. |
| `10785` | `SCRIPE-748` | `SCRIPE-740` | Manual CRM communications require `CRM` activity/receipt persistence & permissions. |
| `10786` | `SCRIPE-748` | `SCRIPE-742` | HQ Sales cutover/backfill requires `CrmLegacyOrigin` & `CrmDbContext`. |
| `10787` | `SCRIPE-748` | `SCRIPE-743` | HQ fulfillment requests require `CrmFulfillmentRequest` & `PlatformOnly` permission seeding. |
| `10788` | `SCRIPE-748` | `SCRIPE-745` | Pipeline reporting/export requires `CrmDbContext` & `ICrmRecordVisibilityPolicy`. |
| `10789` | `SCRIPE-748` | `SCRIPE-746` | Pipeline administration requires `CrmPipeline`/`CrmPipelineStage` schema & permissions. |
| `10790` | `SCRIPE-748` | `SCRIPE-747` | Final P0 release gate (`SCRIPE-747`) requires Backend Foundation acceptance. |
| `10791` | `SCRIPE-730` | `SCRIPE-744` | Frontend foundation (`SCRIPE-744`) had `731→744` (`10714`) but lacked `730→744` decision gate link. |
| `10792` | `SCRIPE-731` | `SCRIPE-736` | Contacts (`SCRIPE-736`) had `732→736` (`10719`) but lacked `731→736` C1 contract freeze gate link. |
| `10793` | `SCRIPE-731` | `SCRIPE-743` | HQ fulfillment (`SCRIPE-743`) had `730→743` (`10707`) but lacked `731→743` C1 contract freeze gate link. |
| `10794` | `SCRIPE-744` | `SCRIPE-738` | Kanban UI (`SCRIPE-738`) depends on Frontend UI Shell Foundation (`SCRIPE-744`) — noted in R3 CSV but previously missing in live Jira. |

---

## 3. Complete Post-Goal-03 26-Issue Catalog (`SCRIPE-723` – `SCRIPE-748`)

All 26 issues remain in status **`Backlog` (`10108`)**, unassigned (`assignee: null`), with **`0` active or planned sprints**.

| Key | ID | Type | Parent | Priority | FixVersion | Owner Track Labels | Summary |
|---|---|---|---|---|---|---|---|
| `SCRIPE-723` | `11225` | Epic | — | Highest | — | `crm-p0` | `CRM P0 \| Governance, baseline and contracts` |
| `SCRIPE-724` | `11226` | Epic | — | High | — | `crm-p0` | `CRM P0 \| Party-backed Leads and Qualification` |
| `SCRIPE-725` | `11227` | Epic | — | Medium | — | `crm-p0` | `CRM P0 \| Accounts, Contacts and Relationships` |
| `SCRIPE-726` | `11228` | Epic | — | High | — | `crm-p0` | `CRM P0 \| Opportunities and Stage Lifecycle` |
| `SCRIPE-727` | `11229` | Epic | — | Medium | — | `crm-p0` | `CRM P0 \| Activities, Follow-ups and Communications` |
| `SCRIPE-728` | `11230` | Epic | — | High | — | `crm-p0` | `CRM P0 \| HQ Fulfillment and Platform Sales Migration` |
| `SCRIPE-729` | `11231` | Epic | — | High | — | `crm-p0` | `CRM P0 \| Reports, Frontend, Accessibility and QA` |
| `SCRIPE-730` | `11232` | Task | `723` | Highest | `10080` | `decision-gate, founder-signoff, gate-g0` | `CRM P0 \| Sign off six RC2 product decisions` *(Comment `10548` added)* |
| `SCRIPE-731` | `11233` | Task | `723` | Highest | `10080` | `antigravity-frontend, codex-backend, contract-freeze, gate-g0` | `CRM P0 \| Local as-built baseline + source pack and contract freeze` |
| `SCRIPE-732` | `11234` | Task | `724` | Highest | `10080` | `codex-backend, party-kernel, slice-party` | `Party P1 \| Verify CRM-facing atomic create/search/summary contracts` |
| `SCRIPE-733` | `11235` | Story | `724` | High | `10080` | `antigravity-frontend, codex-backend, slice-lead` | `CRM Lead \| Secure intake, ownership, list/detail and idempotency` |
| `SCRIPE-734` | `11236` | Story | `724` | High | `10080` | `antigravity-frontend, codex-backend, party-kernel, slice-lead` | `CRM Lead \| Qualification, duplicate candidates and conversion intent` |
| `SCRIPE-735` | `11237` | Story | `725` | Medium | `10080` | `antigravity-frontend, codex-backend, party-kernel, slice-account` | `CRM Account 360 \| Party-backed summary and relationships` |
| `SCRIPE-736` | `11238` | Story | `725` | Medium | `10080` | `antigravity-frontend, codex-backend, party-kernel, slice-account` | `CRM Contacts \| Search and relation context` |
| `SCRIPE-737` | `11239` | Story | `726` | High | `10080` | `antigravity-frontend, codex-backend, slice-deal` | `CRM Opportunities \| Create, qualify, pipeline and close` |
| `SCRIPE-738` | `11240` | Story | `726` | High | `10080` | `accessibility, antigravity-frontend, codex-backend, figma-mcp, slice-deal` | `CRM Kanban \| Keyboard-accessible drag/drop and authoritative stage errors` |
| `SCRIPE-739` | `11241` | Story | `727` | Medium | `10080` | `antigravity-frontend, codex-backend, slice-activity, work-management` | `CRM Activity \| Immutable timeline and WorkManagement follow-ups` |
| `SCRIPE-740` | `11242` | Story | `727` | Medium | `10080` | `antigravity-frontend, codex-backend, communication, slice-activity` | `CRM Communications \| Manual send with canonical delivery status` |
| `SCRIPE-741` | `11243` | Task | `728` | High | `10080` | `codex-backend, entitlements, gate-g0, migration-preflight, read-only` | `Legacy Platform Sales \| Full read-only inventory and reconciliation preflight` |
| `SCRIPE-742` | `11244` | Story | `728` | Medium | `10080` | `antigravity-frontend, codex-backend, entitlements, migration-cutover` | `HQ Sales cutover \| Safe CRM ingestion, backfill and single-writer rollout` |
| `SCRIPE-743` | `11245` | Story | `728` | Medium | `10080` | `codex-backend, control-plane, entitlements, slice-hq` | `HQ fulfillment \| Typed idempotent Control Plane/delivery handoffs` |
| `SCRIPE-744` | `11246` | Story | `729` | High | `10080` | `antigravity-frontend, figma-mcp, ui-foundations` *(Frontend-Only)* | `CRM frontend \| Figma MCP implementation with real APIs and responsive RTL` |
| `SCRIPE-745` | `11247` | Story | `729` | Medium | `10080` | `antigravity-frontend, codex-backend, slice-reporting` | `CRM reporting \| Scope-filtered pipeline and sales metrics` |
| `SCRIPE-746` | `11248` | Story | `726` | High | `10080` | `antigravity-frontend, codex-backend, figma-mcp, slice-deal` | `CRM Pipeline Administration \| Tenant default stages, safe editing and history` |
| `SCRIPE-747` | `11249` | Task | `729` | High | `10080` | `accessibility, antigravity-frontend, codex-backend, e2e, release-gate, security` | `CRM P0 \| Cross-module security, accessibility and E2E release acceptance` |
| **`SCRIPE-748`** | **`11718`** | **Task** | **`723`** | **Highest** | **`10080`** | **`codex-backend, contract-gate, slice-backend-foundation`** *(Backend-Only)* | **`CRM Backend Foundation \| Domain/Application/Infrastructure, CrmDbContext, DI, Permissions, Provider Migrations`** |

---

## 4. Complete 60-Edge `Blocks` Link Inventory & Topological DAG Proof

### 4.1 All 42 Pre-Existing `Blocks` Links (`10703`–`10744`, Preserved Intact)
- **Feature & Gate Links (`25` links, `10703`–`10727`)**:
  `10703: 732→733`, `10704: 730→733`, `10705: 730→737`, `10706: 730→739`, `10707: 730→743`, `10708: 730→746`, `10709: 731→733`, `10710: 731→735`, `10711: 731→737`, `10712: 731→739`, `10713: 731→740`, `10714: 731→744`, `10715: 731→745`, `10716: 731→746`, `10717: 732→734`, `10718: 732→735`, `10719: 732→736`, `10720: 733→734`, `10721: 737→738`, `10722: 737→743`, `10723: 737→745`, `10724: 737→746`, `10725: 741→742`, `10726: 743→742`, `10727: 731→742`.
- **Release Gate `SCRIPE-747` Links (`17` links, `10728`–`10744`)**:
  `10728: 730→747`, `10729: 731→747`, `10730: 732→747`, `10731: 733→747`, `10732: 734→747`, `10733: 735→747`, `10734: 736→747`, `10735: 737→747`, `10736: 738→747`, `10737: 739→747`, `10738: 740→747`, `10739: 741→747`, `10740: 742→747`, `10741: 743→747`, `10742: 744→747`, `10743: 745→747`, `10744: 746→747`.

> [!NOTE]
> **Live Jira vs. Historical Oct 9 R3 CSV Reconciliation**: Live inspection of all `issuelinks` arrays on `SCRIPE-730`–`SCRIPE-747` confirmed two important facts:
> 1. **`SCRIPE-741` (`Legacy Platform Sales preflight`) ONLY blocks `SCRIPE-742` (`10725`) and `SCRIPE-747` (`10739`)** in live Jira—it has **zero** `Blocks` links to `SCRIPE-732`, `733`, `737`, `744`, or `748`. Thus live Jira already matches the Goal 03 Gate Split (`SCRIPE-741` gates HQ cutover & final release only, never tenant CRM foundations).
> 2. Earlier R3 markdown summaries had informally listed `734→737`, `735→737`, `733→739`, `737→739`, and `735→736` (which were never created as live Jira links; notably under `D2/B` + `PD-1`, direct Opportunity create in `737` does not hard-depend on Lead conversion `734`), while `730→744`, `731→736`, `731→743`, and `744→738` were missing in live Jira and have now been added (`10791`–`10794`).

### 4.2 Strict 6-Layer Topological Ordering (Acyclic DAG Proof)
Across all `19` non-Epic work items (`SCRIPE-730`–`SCRIPE-748`) and all `60` directed edges `(u → v)`:
- **`Layer 0` (In-degree `0`, `4` items)**: `SCRIPE-730`, `SCRIPE-731`, `SCRIPE-732`, `SCRIPE-741`
- **`Layer 1` (`2` items)**: `SCRIPE-748` (preds: `730, 731`), `SCRIPE-744` (preds: `730, 731`)
- **`Layer 2` (`6` items)**: `SCRIPE-733` (`730, 731, 732, 748`), `SCRIPE-735` (`731, 732, 748`), `SCRIPE-736` (`731, 732, 748`), `SCRIPE-737` (`730, 731, 748`), `SCRIPE-739` (`730, 731, 748`), `SCRIPE-740` (`731, 748`)
- **`Layer 3` (`5` items)**: `SCRIPE-734` (`732, 733, 748`), `SCRIPE-738` (`737, 744`), `SCRIPE-743` (`730, 731, 737, 748`), `SCRIPE-745` (`731, 737, 748`), `SCRIPE-746` (`730, 731, 737, 748`)
- **`Layer 4` (`1` item)**: `SCRIPE-742` (`731, 741, 743, 748`)
- **`Layer 5` (`1` item)**: `SCRIPE-747` (all `18` predecessors `730`..`746` + `748`)

Every single one of the `60` edges satisfies `Layer(outward) < Layer(inward)` (`0` cycles, `0` self-loops, `0` duplicate `(u, v)` edges).

---

## 5. Safe Dedicated CRM Board Alternative (Why `0` Sprints Were Created on Board `100`)

1. **Why Board `100` Was Left Untouched**: `SCRIPE Dev` (`boardId: 100`) is backed by project-wide Filter `10132` (`project = SCRIPE AND (labels is EMPTY OR labels != governance-smoke-test)`). Creating `CRM S0`–`S5` sprint containers on Board `100` would expose CRM sprint buckets across every non-CRM Epic/Issue in project `SCRIPE`.
2. **Safe Alternative When Owner Wants Uncommitted Jira Sprint Containers**:
   - Create saved JQL filter `SCRIPE CRM P0`: `project = SCRIPE AND labels = crm-p0 ORDER BY Rank ASC`.
   - Create a dedicated Scrum board `SCRIPE CRM` bound solely to that filter (`location: projectKeyOrId = SCRIPE`), then create **unstarted, undated** planned sprint containers (`CRM Wave S0`–`S5`) mapped in [`08_SPRINT_AND_DELIVERY_WAVE_PLAN.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/08_SPRINT_AND_DELIVERY_WAVE_PLAN.md) **after** `SCRIPE-731` C1 Freeze is approved.
