# 02 — Figma MCP Screen, Component, Interaction & Token Audit (`R2 Reconciled`)

> **Provenance**: `VERIFIED_BY_ARGON_MCP` (verified live on `2026-10-27` via Figma MCP `get_figma_data` across all 7 pages, frames, and component sets of file `Rs52a0iYvSDRIXwFFxb8ug`) + `VERIFIED_BY_CODEX` (independently verified on `2026-10-27` via Figma MCP `get_metadata` for file `Rs52a0iYvSDRIXwFFxb8ug`, top-level pages, and nodes `4:2` / `8:2`), cross-checked against [`FIGMA_TO_IMPLEMENTATION.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/05_DESIGN/FIGMA_TO_IMPLEMENTATION.md) and [`CRM_P0_DECISION_PACKAGE_RC2.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md).  
> **Revision**: **`R2 Final Reconciliation Pass (2026-10-27)`** — Eliminated all route, DTO, and permission naming drift (`B3` in Codex review) so every screen, Kanban interaction, and dialog maps to **one singular proposed C1 contract** (`POST /api/v1/crm/opportunities/{id}/stage`, `crm.opportunities.stage`, `crm.opportunities.stage.override`, and `.read` permission suffixes), and reinforced that Figma's 6-column board (`#8:2`) is a visual prototype divergence subordinated to RC2's 5 active stages + terminal outcomes.

---

## 1. Live Figma File Structure & In-File Governance Notes (`VERIFIED_BY_ARGON_MCP` + `VERIFIED_BY_CODEX`)

- **Figma File Key**: `Rs52a0iYvSDRIXwFFxb8ug`
- **File Name**: `SCRIPE CRM — Editable UI Design System & Screens`
- **Live Canvases (Pages) Inspected**:
  1. `4:2` — `01 — CRM • Production Visual Screens` (29 top-level frames: 12 editable production masters `#5:2`–`#13:2`, 13 P0 prototype/state clones `#58:560`–`#60:698`, prototype launcher `#62:559`, and 3 Kanban Interaction Lab frames `#76:559`, `#76:878`, `#76:1196`).
  2. `4:3` — `02 — UI Library • Components` (8 color swatches `#4:65`–`#4:88`, 11 `COMPONENT_SET`s `#27:22`–`#46:451` totaling 54 variants, plus governance frames `#48:421` `README / CRM Design Handoff` and `#67:559` `CRM PROTOTYPE / QA AND HANDOFF GATES`).
  3. `17:2` — `03 — CRM • Forms, Dialogs & Critical States` (5 frames: `#17:3`, `#17:339`, `#17:723`, `#17:987`, `#54:536`).
  4. `18:2` — `04 — CRM • Responsive Mobile Key Flows` (16 mobile `390×844` frames: 8 English `#18:3`–`#63:908` and 8 Arabic RTL `#56:471`, `#63:703`, `#63:770`, `#65:757`–`#66:877`).
  5. `46:452` — `05 — CRM • Empty, Loading, Error & Access States` (4 state frames `#46:453`, `#46:466`, `#46:479`, `#46:492`, `880×650`).
  6. `36:489` — `98 — Legacy Design Components (Not For Use)` (10 deprecated v1 components `#4:40`–`#4:60` — must **not** be used).
  7. `0:1` — `99 — Previous wireframe draft (archived)` (12 archived `1440×900` wireframes `#1:2`–`#1:1482` — historical reference only).

> [!WARNING]
> **Live In-File Governance Gate (`#48:421` & `#67:559` — `VERIFIED_BY_ARGON_MCP`)**:  
> Node `#48:431` inside the Figma file itself explicitly states:  
> *"DESIGN STATUS — Not a final development handoff. CRM P0 RC2 is pending owner signoff. Four pipelines, Closed Won as a regular Kanban column, advanced forecasts and runtime custom-field editing remain concepts—not approved P0 behavior. Proposed P0 is one editable default pipeline with Won/Lost as terminal outcomes. Party identity matching requires confirmation; CRM Won never auto-provisions a tenant."*  
> **Governance Rule**: Visual Figma frames never override [`CRM_P0_DECISION_PACKAGE_RC2.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md) or grant product approval.

---

## 2. Complete Screen-by-Screen Audit (`4:2`, `17:2`, `18:2`, `46:452`) — Unified with C1 Contract (`PROPOSED`)

### 2.1 Desktop Production Screens (`4:2`, `1672×941`)

| Node ID | Live Figma Frame Name | Target Frontend Sub-Module & Route (`PROPOSED`) | Proposed C1 Permissions (PBAC) | Proposed Backend / Cross-Module Dependencies | P0 Scope vs. Visual Prototype Divergence |
|---|---|---|---|---|---|
| `5:2` | `01 • Sales Command Center — EDITABLE MASTER` | `crm/overview` (`/crm`) | `crm.reports.read` | `GET /api/v1/crm/reports/overview` (`SCRIPE-745`), `WorkManagement` follow-up tasks (`SCRIPE-739`) | **P0 Scoped**: KPI cards (Open Pipeline grouped by `CurrencyCode`, Qualified Leads, Win Rate), stage funnel, at-risk deals, and My Follow-Ups. **Defer** AI Forecast Confidence & Quota Attainment ring unless signed. |
| `6:2` | `02 — Leads Inbox — HIGH FIDELITY EDITABLE` | `crm/leads` (`/crm/leads`) | `crm.leads.read`, `crm.leads.create`, `crm.records.assign` | `GET/POST /api/v1/crm/leads`, `PUT /api/v1/crm/leads/{id}/owner` (`SCRIPE-733`) | **P0**: Server-paginated table (`pageSize <= 100`), debounced search, status/source/owner scope (`D4`) filters, owner assignment, New Lead dialog (`#17:3`). |
| `6:302` | `03 — ABC Group — Enterprise CRM Inquiry — HIGH FIDELITY EDITABLE` | `crm/leads` (`/crm/leads/[id]`) | `crm.leads.read`, `crm.leads.qualify` | `GET /api/v1/crm/leads/{id}`, `POST /api/v1/crm/leads/{id}/qualify`, `POST /api/v1/crm/leads/{id}/link-party`, `PartyKernel` candidate search (`SCRIPE-732`, `734`) | **P0**: Lead 360 header, qualification decision/reason, Party candidate match banner (`#17:987`), append-only `CrmSalesActivity` timeline (`SCRIPE-739`), manual send (`SCRIPE-740`), `expectedRowVersion` concurrency guard. |
| `6:490` | `04 — Accounts — HIGH FIDELITY EDITABLE` | `crm/accounts` (`/crm/accounts`) | `crm.accounts.read` (+ PartyKernel read/FLS via `ICrmPartyReadService`) | `GET /api/v1/crm/accounts` + `PartyKernel` (`SCRIPE-735`) | **P0**: Commercial Account directory backed by `PartyKernel` (`Organization` / `Person` per signed `D1`), enforcing `IRestrictedFieldsResolver` FLS masking. |
| `6:767` | `05 — Acme Corp — HIGH FIDELITY EDITABLE` | `crm/accounts` (`/crm/accounts/[id]`) | `crm.accounts.read`, `crm.opportunities.read` | `GET /api/v1/crm/accounts/{id}` (`SCRIPE-735`), `PartyKernel` relationships (`SCRIPE-732`) | **P0 Scoped**: Party-backed summary (zero copied master fields), temporal `PartyRelationship` contacts, linked Opportunities, and timeline. **Divergence**: HQ subscription/tenant badge is shown **only** in HQ-authorized context (`SCRIPE-743`). |
| `7:2` | `06 — Contacts • Complete editable directory & detail panel` | `crm/contacts` (`/crm/contacts`) | `crm.contacts.read` (+ PartyKernel read/FLS via `ICrmPartyReadService`) | `GET /api/v1/crm/contacts` + `PartyKernel` (`SCRIPE-736`) | **P0**: Split directory + detail drawer backed by `PartyKernel` Person + `ContactPoint` + `PartyRelationship` context, AR/EN normalized search, FLS masking on email/phone. |
| `8:2` | `07 — Opportunities • Six-stage Kanban — HIGH FIDELITY` | `crm/opportunities` (`/crm/opportunities`) | `crm.opportunities.read`, `crm.opportunities.stage`, `crm.opportunities.stage.override`, `crm.opportunities.close` | `GET /api/v1/crm/opportunities`, `POST /api/v1/crm/opportunities/{id}/stage`, `POST /api/v1/crm/opportunities/{id}/close` (`SCRIPE-737`, `738`) | **Visual Prototype Divergence (`B2` / `B3`)**: Frame `#8:2` visually depicts 6 columns (`Discovery`/`Qualified`/`Proposal`/`Negotiation`/`Verbal Commit` or `Commit`/`Closed Won`). Per `RC2:74-78`, `#48:431`, and owner-approved `PD-2` (`2026-10-27`), P0 renders **5 active stages** (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) and treats **Won / Lost strictly as terminal outcomes** via `/close`, with keyboard Move Stage menu + rollback on `409`/`422`/`403`. |
| `9:2` | `08 — Opportunity Workspace • Deal Cockpit High Fidelity` | `crm/opportunities` (`/crm/opportunities/[id]`) | `crm.opportunities.read`, `crm.opportunities.update`, `crm.opportunities.stage`, `crm.opportunities.close` | `GET/PUT /api/v1/crm/opportunities/{id}`, `CrmOpportunityPartyRole`, `CrmSalesActivity`, `WorkManagement`, `Communication`, `SCRIPE-743` | **P0**: Deal 360 workspace, 5-stage progression bar, buying-group roles, append-only timeline, follow-up tasks (`SCRIPE-739`), manual comms (`SCRIPE-740`), Won/Lost close modal, and HQ-only fulfillment handoff card (`SCRIPE-743`, hidden from customer tenants). |
| `10:2` | `09 — Pipeline Studio • Editable Multi Pipeline System` | `crm/pipeline-settings` (`/crm/settings/pipeline`) | `crm.pipelines.read`, `crm.pipelines.manage` | `GET/PUT /api/v1/crm/pipelines/default` (`SCRIPE-746`) | **Visual Prototype Divergence**: Frame `#10:2` shows 4 pipeline tabs (`Enterprise B2B`, `PLG Self-Serve`, `Partner Channel`, `Renewal`) and automation toggles. Proposed `D3` restricts P0 to **1 editable default pipeline per tenant** (editable localized labels, order, and allowed required exit fields; immutable `StageKey`s). |
| `11:2` | `10 — My Activities • Daily Sales Execution Desk` | `crm/activities` (`/crm/activities`) | `crm.activities.read`, `crm.activities.followup` | `GET /api/v1/crm/activities`, `WorkManagement` (`SCRIPE-739`) | **P0**: Sales execution desk combining overdue/today/upcoming `WorkManagement` follow-up tasks linked to CRM entities with append-only `CrmSalesActivity` history. |
| `12:2` | `11 — Reports & Analytics • Editable Sales Intelligence` | `crm/reports` (`/crm/reports`) | `crm.reports.read` (`crm.reports.export` for bounded export) | `GET /api/v1/crm/reports/pipeline` (`SCRIPE-745`) | **P0 Scoped**: Tenant + `D4` ACL applied **before** SQL aggregation; pipeline by active stage grouped by ISO `CurrencyCode` (`PD-5`), labeled *Pipeline Estimate* (never Finance revenue/cash), conversion funnel, and win/loss reasons. |
| `13:2` | `12 — CRM Settings • Enterprise Administration` | `crm/pipeline-settings` (`/crm/settings`) | `crm.settings.manage` | `GET/PUT /api/v1/crm/settings` (`SCRIPE-746`) | **P0 Scoped**: Controlled win/loss/disqualification reason dictionaries and lead sources. **Defer** runtime custom field builder and automated routing rules to P1+. |

### 2.2 Kanban Drag Interaction Lab (`4:2` — Nodes `76:559`, `76:878`, `76:1196`)
- **`76:559` (`INTERACTION LAB / 01 — Qualified → Proposal • Drag`)**: Shows card lifted with drag overlay, source placeholder slot, and target column highlight.
- **`76:878` (`INTERACTION LAB / 02 — Stage change accepted`)**: Shows updated column count/total and confirmation toast after server `200 OK` commit.
- **`76:1196` (`INTERACTION LAB / 03 — Invalid transition guard`)**: Shows amber warning banner (`"Stage move blocked — Proposal requires Solution Fit checklist, Primary Contact, and Expected Close Date"`), card restored to its original column, and action CTA to open the Deal Workspace.
- **Unified C1 Engineering Implementation Plan (`SCRIPE-738` — `PROPOSED`)**:
  1. Pointer drag (`@dnd-kit/core`) **AND** keyboard-accessible `"Move to stage..."` action menu on every card (WCAG 2.1 AA).
  2. Optimistic card move holds a snapshot of `{ previousStageKey, previousOrder, expectedRowVersion }`.
  3. Calls **`POST /api/v1/crm/opportunities/{encryptedOpportunityId}/stage`** (`[PermissionRequired("crm.opportunities.stage")]`, plus `"crm.opportunities.stage.override"` when skipping/moving backward) with body `{ targetStageKey, expectedRowVersion, reason }` and header `Idempotency-Key`. *(Retires legacy `/move-stage` and `crm.opportunities.move_stage` names.)*
  4. On `422 Unprocessable Entity` (missing signed gate facts or invalid transition), `409 Conflict` (stale `expectedRowVersion` or idempotency mismatch), or `403 Forbidden` (override permission missing), immediately revert the card to `{ previousStageKey, previousOrder }`, announce the rejection via `aria-live="assertive"`, and render the structured server error banner (`#76:1196`).

### 2.3 Forms, Dialogs & Validation States (`17:2` & `4:2` Clones)
| Dialog Node (`17:2`) | Prototype Clone (`4:2`) | Purpose & Proposed C1 Engineering Behavior |
|---|---|---|
| `17:3` (`01 • New Lead intake`) | `58:560`, `58:2210`, `59:502` | Validated via Zod + React Hook Form; sends `POST /api/v1/crm/leads` with `Idempotency-Key`; surfaces bounded FLS-masked Party/Lead candidate hints without silently merging. |
| `54:536` (`05 • New Lead / Validation & Recoverable Errors`) | `58:1731` | Field-level inline validation errors + recoverable `409`/`422`/`429` alert banner preserving user form input. |
| `17:339` (`02 • Create Opportunity`) | `58:881` | Sends `POST /api/v1/crm/opportunities` (`crm.opportunities.create`). Per `RC2:107` and owner-approved `PD-1` (`2026-10-27`), `AccountId`/`PartyId` are optional at creation and become mandatory before `default.proposal`, `Won`, or customer-bound HQ fulfillment; direct creation without `LeadId` requires `DirectCreateSource` and `DirectCreateRationale` per approved `D2/B`. |
| `17:723` (`03 • Pipeline stage editor`) | `58:1251` | Edits localized stage display labels (EN/AR), sort order, optional metadata, and allowed required exit fields (`SCRIPE-746`) without mutating immutable `StageKey`. |
| `17:987` (`04 • Party identity matching`) | `58:1511` | Displays bounded FLS-masked candidate `PartyKernel` Person/Organization matches (`SCRIPE-732`, `734`); requires explicit operator confirmation to link existing `PartyId` or create a new Party via `POST /api/v1/crm/leads/{id}/link-party`. |
| *(Required P0 Dialog — Not Drawn in `17:2`)* | — | **`CloseOpportunityDialog`** (`SCRIPE-737`): Explicit terminal `Won` / `Lost` dialog calling `POST /api/v1/crm/opportunities/{id}/close` (`crm.opportunities.close`) with `{ outcome: "Won" | "Lost", outcomeKind?, lossReasonCode?, closeNotes?, approvalEvidenceRef?, expectedRowVersion }`. |

### 2.4 Mobile (`18:2`, 16 Frames `390×844`) & Empty/Loading/Error/Access States (`46:452`)
- **Mobile English (`18:3`, `18:55`, `18:112`, `60:713`, `60:794`, `61:667`, `61:741`, `63:908`)** & **Mobile Arabic RTL (`56:471`, `63:703`, `63:770`, `65:757`, `65:825`, `65:898`, `66:811`, `66:877`)**:
  - Uses `MobileBottomNavItem` (`#42:461`) for mobile navigation (`Overview`, `Leads`, `Deals`, `Accounts`, `More`).
  - Mobile Kanban (`#60:713`, `#65:825`) uses single-column stage switcher pills + explicit `"Advance Stage"` sheet (`#61:741`, `#66:877`) calling `POST /api/v1/crm/opportunities/{id}/stage`.
- **4 Mandatory Data States (`46:452`)**:
  - `46:453` (`01 — Leads Inbox / No Results` / clone `58:2054`)
  - `46:466` (`02 — Account 360 / Loading` / clone `58:2060`)
  - `46:479` (`03 — Opportunities / Network Failure` / clone `58:2066`)
  - `46:492` (`04 — CRM Data / Permission Denied` / clone `58:2072` & `60:698`)

---

## 3. Component Library (`4:3`) & Semantic Token Translation Matrix

### 3.1 Live `COMPONENT_SET` Mapping (`4:3` — Use V2 Library Only; Ignore Page `36:489`)
| Figma Node ID | Component Set Name | Variants | Mapped `@core/ui/*` Primitive / Shared CRM Component |
|---|---|---|---|
| `27:22` | `ActionButton` | 12 | `<Button>` from `@core/ui/button` (`default`, `secondary`, `outline`, `ghost`, `destructive`) |
| `27:35` | `StatusBadge` | 6 | `<Badge>` from `@core/ui/badge` with semantic status classes (`bg-success/10 text-success`, etc.) |
| `27:44` | `TextField` | 4 | `<Input>` from `@core/ui/input` + `<Label>` from `@core/ui/label` |
| `27:69` | `MetricCard` | 6 | `<Card>` from `@core/ui/card` adhering to Nexus Metric Card anatomy (`border-nx-line bg-nx-surface`) |
| `27:79` | `NavigationItem` | 3 | App sidebar navigation config (`src/core/navigation/`) |
| `36:406` | `CRMTab` | 3 | `<Tabs>`, `<TabsList>`, `<TabsTrigger>` from `@core/ui/tabs` |
| `36:413` | `CRMAvatar` | 3 | `<Avatar>`, `<AvatarFallback>` from `@core/ui/avatar` |
| `36:432` | `CRMTableRow` | 3 | `<Table>` / `@core/crud` DataTable row |
| `36:438` | `CRMSectionHeader` | 2 | Reusable `CrmSectionHeader` using `text-nx-ink` and `text-nx-ink-3` |
| `42:461` | `MobileBottomNavItem` | 8 | Responsive mobile bottom nav bar (`sm:hidden`) |
| `46:451` | `DataState` | 4 | Shared `CrmDataState` wrapper (`loading`, `empty`, `error`, `forbidden`) |

### 3.2 Figma Swatch (`#4:65`–`#4:88`) → SCRIPE Nexus Semantic Token Mapping
> **Rule (`ui-components.md`)**: Never copy Figma's dark-only graphite hex codes (`#090D12`, `#12191E`, `#131A20`, `#192127`, `#2B343C`, `#C4F70F`) as hardcoded Tailwind hex classes. Always map to `--nx-*` semantic tokens so Light and Dark themes maintain WCAG AAA parity:

| Figma Swatch Node | Figma Label & Hex | Mandatory SCRIPE Token Class (`ui-components.md`) | Dark Theme Value (`globals.css`) | Light Theme Value (`globals.css`) |
|---|---|---|---|---|
| `#4:65`–`#4:67` | `Canvas` (`#090D12`) | `bg-nx-ground` | `#050506` | `#f7f8f5` |
| `#4:68`–`#4:70` | `Surface` (`#12191E` / `#131A20`) | `bg-nx-surface` | `#0d0d0e` | `#ffffff` |
| `#4:71`–`#4:73` | `Raised` (`#192127` / `#192229`) | `bg-nx-raised` | `#151719` | `#eef0eb` |
| `#4:86`–`#4:88` | `Border` (`#2B343C` / `#29333B`) | `border-nx-line` (`hover:border-nx-line-hi`) | `#2c3033` (`#3f4347`) | `#d5d9d3` (`#aeb4ad`) |
| `#4:74`–`#4:76` | `Lime` (`#C4F70F`) | `bg-primary text-nx-on-fill` (or `text-primary`) | `#c6ff00` fill / `#0d0d0e` ink | `#c6ff00` fill / `#0d0d0e` ink |
| `#4:77`–`#4:79` | `Success` (`#56DA96`) | `text-success`, `bg-success/10`, `border-success/20` | Semantic success | Semantic success |
| `#4:80`–`#4:82` | `Danger` (`#FC5868`) | `text-destructive`, `bg-destructive/10`, `border-destructive/20` | Semantic destructive | Semantic destructive |
| `#4:83`–`#4:85` | `Info` (`#68B9EE`) | `text-info`, `bg-info/10`, `border-info/20` | Semantic info | Semantic info |
