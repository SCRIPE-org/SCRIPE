# 02 — Figma MCP Screen, Component, Interaction & Token Audit

> **Evidence Classification**: `E3_LIVE_MCP` (verified live on `2026-10-27` via Figma MCP `get_figma_data` against file key `Rs52a0iYvSDRIXwFFxb8ug`: *SCRIPE CRM — Editable UI Design System & Screens*, cross-checked against [`FIGMA_TO_IMPLEMENTATION.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/R3_READ_FIRST/05_DESIGN/FIGMA_TO_IMPLEMENTATION.md) and [`FIGMA_INVENTORY.json`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/LEGACY_ORIGINAL/SCRIPE_CRM_CHAT_HANDOFF_2026-10-08/02_FIGMA_DESIGN/FIGMA_INVENTORY.json)).

---

## 1. Live Figma File Structure & In-File Governance Notes

- **Figma File Key**: `Rs52a0iYvSDRIXwFFxb8ug`
- **File Name**: `SCRIPE CRM — Editable UI Design System & Screens`
- **Live Canvases (Pages) Verified via MCP**:
  1. `4:2` — `01 — CRM • Production Visual Screens` (29 top-level frames: 12 editable production masters `#5:2`–`#13:2`, 13 P0 prototype/state clones `#58:560`–`#60:698`, prototype launcher `#62:559`, and 3 Kanban Interaction Lab frames `#76:559`, `#76:878`, `#76:1196`).
  2. `4:3` — `02 — UI Library • Components` (8 color swatches `#4:65`–`#4:88`, 11 `COMPONENT_SET`s `#27:22`–`#46:451` totaling 54 variants, plus governance frames `#48:421` `README / CRM Design Handoff` and `#67:559` `CRM PROTOTYPE / QA AND HANDOFF GATES`).
  3. `17:2` — `03 — CRM • Forms, Dialogs & Critical States` (5 frames: `#17:3`, `#17:339`, `#17:723`, `#17:987`, `#54:536`).
  4. `18:2` — `04 — CRM • Responsive Mobile Key Flows` (16 mobile `390×844` frames: 8 English `#18:3`–`#63:908` and 8 Arabic RTL `#56:471`, `#63:703`, `#63:770`, `#65:757`–`#66:877`).
  5. `46:452` — `05 — CRM • Empty, Loading, Error & Access States` (4 state frames `#46:453`, `#46:466`, `#46:479`, `#46:492`, `880×650`).
  6. `36:489` — `98 — Legacy Design Components (Not For Use)` (10 deprecated v1 components `#4:40`–`#4:60` — must **not** be used).
  7. `0:1` — `99 — Previous wireframe draft (archived)` (12 archived `1440×900` wireframes `#1:2`–`#1:1482` — historical reference only).

> [!WARNING]
> **Live In-File Governance Gate (`#48:421` & `#67:559`)**:  
> Node `#48:431` inside the Figma file itself explicitly states:  
> *"DESIGN STATUS — Not a final development handoff. CRM P0 RC2 is pending owner signoff. Four pipelines, Closed Won as a regular Kanban column, advanced forecasts and runtime custom-field editing remain concepts—not approved P0 behavior. Proposed P0 is one editable default pipeline with Won/Lost as terminal outcomes. Party identity matching requires confirmation; CRM Won never auto-provisions a tenant."*

---

## 2. Complete Screen-by-Screen Audit (`4:2`, `17:2`, `18:2`, `46:452`)

### 2.1 Desktop Production Screens (`4:2`, `1672×941`)

| Node ID | Live Figma Frame Name | Target Frontend Sub-Module & Route | Required Permissions (PBAC) | Backend / Cross-Module Dependencies | P0 Scope vs. Concept Diff & Acceptance Criteria |
|---|---|---|---|---|---|
| `5:2` | `01 • Sales Command Center — EDITABLE MASTER` | `crm/overview` (`/crm`) | `crm.overview.view` | `GET /api/v1/crm/reports/overview` (`SCRIPE-745`), `WorkManagement` follow-up tasks (`SCRIPE-739`) | **P0 Scoped**: Render KPI cards (Open Pipeline, Weighted Value, Qualified Leads, Win Rate), stage funnel, at-risk deals, and My Follow-Ups. **Defer** AI Forecast Confidence & Quota Attainment ring unless signed in `SCRIPE-730`. |
| `6:2` | `02 — Leads Inbox — HIGH FIDELITY EDITABLE` | `crm/leads` (`/crm/leads`) | `crm.leads.view`, `crm.leads.create`, `crm.leads.assign` | `GET/POST /api/v1/crm/leads` (`SCRIPE-733`) | **P0**: Server-paginated table, debounced search, status/source/owner scope (`Own`/`Team`/`All`) filters, bulk owner assignment, New Lead dialog trigger (`#17:3`). |
| `6:302` | `03 — ABC Group — Enterprise CRM Inquiry — HIGH FIDELITY EDITABLE` | `crm/leads` (`/crm/leads/[id]`) | `crm.leads.view`, `crm.leads.qualify`, `crm.leads.convert` | `GET/PUT /api/v1/crm/leads/{id}`, `POST /qualify`, `POST /disqualify`, `POST /convert`, `PartyKernel` duplicate candidates (`SCRIPE-732`, `734`) | **P0**: Lead 360 header, qualification criteria, Party candidate match banner (`#17:987`), immutable `ActivityEntry` timeline (`SCRIPE-739`), manual send (`SCRIPE-740`), `RowVersion` concurrency guard. |
| `6:490` | `04 — Accounts — HIGH FIDELITY EDITABLE` | `crm/accounts` (`/crm/accounts`) | `crm.accounts.view`, `parties.view`, `party-organizations.view` | `GET /api/v1/crm/accounts` + `PartyKernel` (`SCRIPE-735`) | **P0**: Directory of commercial Accounts backed by `PartyKernel` (`OrganizationPartyId` / `PersonPartyId` per `RC2-D1`), respecting FLS masking (`IRestrictedFieldsResolver`). |
| `6:767` | `05 — Acme Corp — HIGH FIDELITY EDITABLE` | `crm/accounts` (`/crm/accounts/[id]`) | `crm.accounts.view`, `crm.opportunities.view` | `GET /api/v1/crm/accounts/{id}/360` (`SCRIPE-735`), `PartyKernel` relationships, `Entitlements` read-only summary (HQ only) | **P0 Scoped**: Party-backed summary, temporal `PartyRelationship` contacts (`SCRIPE-732`), linked Deals, and timeline. **Concept Diff**: HQ subscription/tenant badge is shown **only** in HQ mode via read-only contract (`SCRIPE-743`). |
| `7:2` | `06 — Contacts • Complete editable directory & detail panel` | `crm/contacts` (`/crm/contacts`) | `crm.contacts.view`, `parties.view`, `party-people.view` | `GET /api/v1/crm/contacts` + `PartyKernel` (`SCRIPE-736`) | **P0**: Split directory + detail drawer backed by `PartyKernel` Person + `ContactPoint` + `PartyRelationship` context, AR/EN normalized search, FLS masking on email/phone. |
| `8:2` | `07 — Opportunities • Six-stage Kanban — HIGH FIDELITY` | `crm/opportunities` (`/crm/opportunities`) | `crm.opportunities.view`, `crm.opportunities.move_stage`, `crm.opportunities.close` | `GET /api/v1/crm/opportunities/board`, `POST /api/v1/crm/opportunities/{id}/move-stage`, `POST /close` (`SCRIPE-737`, `738`) | **P0 Concept Diff**: Frame `#8:2` displays 6 columns (`Qualification`, `Discovery`, `Proposal`, `Negotiation`, `Commit`, `Closed Won`). Under proposed `RC2-D3`, P0 renders **5 active draggable stages** (`Discovery`, `Qualification`, `Solution Fit`, `Proposal`, `Negotiation`) and treats **Won / Lost as terminal close outcomes** via a dedicated Close Dialog, with full keyboard Move Stage menu + optimistic rollback on `409`/`422`. |
| `9:2` | `08 — Opportunity Workspace • Deal Cockpit High Fidelity` | `crm/opportunities` (`/crm/opportunities/[id]`) | `crm.opportunities.view`, `crm.opportunities.update`, `crm.opportunities.close` | `GET/PUT /api/v1/crm/opportunities/{id}`, `OpportunityContactRole`, `ActivityEntry`, `WorkManagement`, `Communication`, `SCRIPE-743` | **P0**: Deal 360 workspace, stage progression bar, stakeholder roles, immutable timeline, follow-up tasks (`SCRIPE-739`), manual comms (`SCRIPE-740`), Won/Lost close modal, and HQ fulfillment handoff card (`SCRIPE-743`). |
| `10:2` | `09 — Pipeline Studio • Editable Multi Pipeline System` | `crm/pipeline-settings` (`/crm/settings/pipeline`) | `crm.pipelines.manage` | `GET/PUT /api/v1/crm/pipelines/default` (`SCRIPE-746`) | **P0 Concept Diff**: Frame `#10:2` shows 4 pipeline tabs (`Enterprise B2B`, `PLG Self-Serve`, `Partner Channel`, `Renewal`) and automation toggles. Proposed `RC2-D3` restricts P0 to **1 editable default pipeline per tenant** (editable labels, order, probability, required exit fields, protected stage retirement) with stable `StageKey`s. |
| `11:2` | `10 — My Activities • Daily Sales Execution Desk` | `crm/activities` (`/crm/activities`) | `crm.activities.view`, `work-items.view` | `GET /api/v1/crm/activities/my-desk`, `WorkManagement` (`SCRIPE-739`) | **P0**: Sales execution desk combining overdue/today/upcoming `WorkManagement` follow-up tasks linked to CRM entities with immutable `ActivityEntry` history. |
| `12:2` | `11 — Reports & Analytics • Editable Sales Intelligence` | `crm/reports` (`/crm/reports`) | `crm.reports.view` | `GET /api/v1/crm/reports/*` (`SCRIPE-745`) | **P0 Scoped**: ACL-filtered (`Own`/`Team`/`All` applied **before** SQL aggregation) pipeline by stage, unweighted vs weighted value (explicitly labeled *Pipeline Estimate*, never Finance revenue), conversion funnel, win/loss reasons, and owner velocity. |
| `13:2` | `12 — CRM Settings • Enterprise Administration` | `crm/pipeline-settings` (`/crm/settings`) | `crm.settings.manage` | `GET/PUT /api/v1/crm/settings` (`SCRIPE-746`) | **P0 Scoped**: Loss/disqualification reason dictionaries, lead sources, default pipeline rules. **Defer** custom field builder and automated routing rules to P1+. |

### 2.2 Kanban Drag Interaction Lab (`4:2` — Nodes `76:559`, `76:878`, `76:1196`)
- **`76:559` (`INTERACTION LAB / 01 — Qualified → Proposal • Drag`)**: Shows card lifted with drag overlay, source placeholder slot, and target column highlight.
- **`76:878` (`INTERACTION LAB / 02 — Stage change accepted`)**: Shows updated column count/total and toast confirmation after server `200 OK` commit.
- **`76:1196` (`INTERACTION LAB / 03 — Invalid transition guard`)**: Verified via MCP — shows **amber warning banner** (`"Stage move blocked — Proposal requires Solution Fit checklist, Primary Contact, and Expected Close Date"`), card restored to its original column, and action CTA to open the Deal Workspace to complete required fields.
- **Mandatory Engineering Implementation Plan (`SCRIPE-738`)**:
  1. Pointer drag (`@dnd-kit/core`) AND keyboard-accessible `"Move to stage..."` dropdown menu on every card (WCAG 2.1 AA).
  2. Optimistic card move holds a snapshot of `{ previousStageId, previousOrder, rowVersion }`.
  3. `POST /api/v1/crm/opportunities/{id}/move-stage` sends `{ targetStageId, rowVersion, overrideReason? }` + `Idempotency-Key`.
  4. On `422 Unprocessable Entity` (missing exit fields or disallowed skip), `409 Conflict` (stale `RowVersion`), or `403 Forbidden`, immediately revert the card to `{ previousStageId, previousOrder }`, announce the rejection via `aria-live="assertive"`, and render the structured server error banner from `76:1196`.

### 2.3 Forms, Dialogs & Validation States (`17:2` & `4:2` Clones)
| Dialog Node (`17:2`) | Prototype Clone (`4:2`) | Purpose & Required Engineering Behavior |
|---|---|---|
| `17:3` (`01 • New Lead intake`) | `58:560`, `58:2210`, `59:502` | Validated via Zod + React Hook Form; sends `Idempotency-Key`; surfaces non-blocking duplicate Party/Lead hints without silently merging. |
| `54:536` (`05 • New Lead / Validation & Recoverable Errors`) | `58:1731` | Field-level inline validation errors + recoverable `409`/`422`/`429` alert banner preserving user form input. |
| `17:339` (`02 • Create Opportunity`) | `58:881` | Links Opportunity to Account/Party, primary Contact, default Pipeline Stage, Amount, Currency, and Expected Close Date. |
| `17:723` (`03 • Pipeline stage editor`) | `58:1251` | Edits stage display label (EN/AR), order, default probability (`0–100`), and required exit fields (`SCRIPE-746`) without mutating immutable `StageKey`. |
| `17:987` (`04 • Party identity matching`) | `58:1511` | Displays candidate `PartyKernel` Person/Organization matches (`SCRIPE-732`, `734`) with confidence signal and masked fields; requires explicit user confirmation to link existing `PartyId` or create new Party. |
| *(Missing from `17:2` — Required in P0)* | — | **`CloseOpportunityDialog`** (`SCRIPE-737`): Explicit terminal `Won` / `Lost` dialog capturing `ActualCloseDate`, `WonSummary` or mandatory `LossReasonCode` + `CompetitorName?`, and `RowVersion`. |

### 2.4 Mobile (`18:2`, 16 Frames `390×844`) & Empty/Loading/Error/Access States (`46:452`)
- **Mobile English (`18:3`, `18:55`, `18:112`, `60:713`, `60:794`, `61:667`, `61:741`, `63:908`)** & **Mobile Arabic RTL (`56:471`, `63:703`, `63:770`, `65:757`, `65:825`, `65:898`, `66:811`, `66:877`)**:
  - Uses `MobileBottomNavItem` (`#42:461`) for mobile navigation (`Overview`, `Leads`, `Deals`, `Accounts`, `More`).
  - Mobile Kanban (`#60:713`, `#65:825`) uses single-column stage switcher pills + explicit `"Advance Stage"` sheet (`#61:741`, `#66:877`) rather than cramped multi-column horizontal drag.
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
> **Rule**: Never copy Figma's dark-only blue-tinted graphite hex codes (`#090D12`, `#12191E`, `#131A20`, `#192127`, `#2B343C`, `#C4F70F`) as hardcoded Tailwind hex classes. Always map to `--nx-*` / `--scripe-*` semantic tokens so Light and Dark themes both work:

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
