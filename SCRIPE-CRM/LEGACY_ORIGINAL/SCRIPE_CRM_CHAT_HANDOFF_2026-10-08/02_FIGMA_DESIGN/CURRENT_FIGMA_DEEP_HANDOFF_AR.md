# CURRENT LIVE FIGMA DEEP HANDOFF — SCRIPE CRM

**Verified current on Figma connector:** 2026-10-08, late session.  
**File:** https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug  
**File key:** `Rs52a0iYvSDRIXwFFxb8ug`  
**Editing intent:** Native editable Figma design, not screenshot pasted as a design. Mockups are NOT product implementation and no source `.fig` file is contained in this archive.

## 1. Figma page organization

| Order | Page name | Role |
|---|---|---|
| 01 | `01 — CRM • Production Visual Screens` | All 12 high-fidelity desktop CRM screens |
| 02 | `02 — UI Library • Components` | 11 live component sets, variations, styles, tokens, handoff notes |
| 03 | `03 — CRM • Forms, Dialogs & Critical States` | 4 overlay interaction screens |
| 04 | `04 — CRM • Responsive Mobile Key Flows` | 3 mobile 390×844 screen concepts |
| 05 | `05 — CRM • Empty, Loading, Error & Access States` | 4 data-state concept screens |
| 98 | `98 — Legacy Design Components (Not For Use)` | 10 superseded static primitive components, archived not erased |
| 99 | `99 — Previous wireframe draft (archived)` | Older draft; do not mistake for current production design |

## 2. 12 Desktop screen inventory (1672 × 941 canvas per frame)

### 01 / Sales Command Center — `node-id=5-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=5-2

Overall sales overview. Dark shell with left nav, global search/date/filter, KPI six cards: New Leads, Qualified Leads, Open Opportunities, Weighted Pipeline, Win Rate, Overdue Follow-ups. Below: Pipeline Performance horizontal bars; My Opportunities (compact 4-stage visual snapshot, not canonical all-stage policy); Leads Inbox table; Today's Activities; Customer 360 Highlights; Pipeline Value Trend vector sparkline; Leads by Source; Win Rate by Rep. Fixes: consistent component instances for KPIs, replaced broken sparkline fragments with editable vector, normalized sidebar, grouped panels. **Need:** ensure conceptual pipeline summaries/metrics match approved P0 semantics; actual analytics server-side data not represented.

### 02 / Leads Inbox — `node-id=6-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=6-2

Six KPI cards; lead search/status/owner/source/priority/date filters; lead table with person/company/source/owner/status/qualification/next action/last activity; bottom three summaries (Sources, Qualification Progress, Follow-up SLA). Top CTA New Lead. Fixes: shared KPI/search/action instances, panel grouping, nav auto-layout, typography token. **Need:** filter chip states, sorting/bulk actions, pagination/long names, keyboard & row access, normalized duplicate candidates, create source rules.

### 03 / Lead Qualification / ABC Group — `node-id=6-302`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=6-302

Lead 360: header, status, priority, contact/email/phone, owner, source, guided qualification cards (need/fit, budget, timing, decision maker, constraints, next action), timeline, related opportunities, collaboration, quick action sidebar and identity match review. Lead ≠ Party. Quick actions Qualify, Create Opportunity, Link existing, Schedule follow-up, Send Email, Log Call, Nurture, Disqualify. Fixes: stale lead header overlap cleared, panel grouping, topbar components, active Leads nav. **Need:** reveal sensitive data permission and workflow status, record assignment, actual field validation, show matching provenance.

### 04 / Accounts — `node-id=6-490`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=6-490

KPI total, active customers, prospects, at-risk, expansion potential; account searchable/filterable directory table with account/industry/owner/relationship health/open deals/next renewal/status; growth chart, account mix and recent changes. **Important:** CRM Account UI reflects commercial relationship, while canonical legal name/contact facts belong Party. **Need:** direct vs Party-linked accounts, Person buyer fallback, account scope and actual health metric definition.

### 05 / Account 360 / Acme Corp — `node-id=6-767`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=6-767

Account summary header, five KPI cards: account value, open opportunities, health score, subscriptions, renewal; tabs Overview, Opportunities, Contacts, Activities, Subscriptions, Notes, Related Leads. Relationship Map with four stakeholders around central account; native vector connectors added. Other panels: Open Opportunities, Account Health/Insights, Recent Activities, Products & Subscriptions, Quick Actions. **Need:** relationship graph semantics/keyboard/mobile and real source ownership of subscriptions; subscription display read-only from Entitlements, never duplicated CRM truth.

### 06 / Contacts — `node-id=7-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=7-2

Five KPI cards (Active, Decision Makers, Champions, At-Risk Relationships, New); contact directory with account/title/buying role/relationship strength/last touch, and a 360 Contact Profile Preview sidebar (phone/email/location, influence, active opportunities, activity actions). **Need:** person/relationship role mapping Party vs CRM, organization membership time validity, masking/consent policies and contact point verification.

### 07 / Opportunities Kanban — `node-id=8-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=8-2

Four top metrics: total pipeline, weighted forecast, commit this month, slipping deals. Six visual columns `Discovery`, `Qualified`, `Proposal`, `Negotiation`, `Verbal Commit`, `Closed Won`; pipeline/owner/date/forecast filters, board/list/export; three mock cards per column (**18 cards**). Cards now grouped with varied names/deal products/amounts/owners/dates. Stage sums update per visual. Bottom risk, conversion, forecast summaries. **CRITICAL:** this is richer VISION MOCKUP, conflicts with pending P0 decision one editable pipeline / won-lost terminal outcomes. Do not mistake six columns for approved backend entity/state semantics.

### 08 / Opportunity Workspace / Deal Cockpit — `node-id=9-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=9-2

Large deal header, Account and Pipeline identity, status/priority, buying group and owner, five KPI/metadata cards: Deal Value, Stage, Probability, Close Date, Forecast. Tabs Overview, Activity, Stakeholders, Scope & Products, Forecast, Files (now CRMTab instances). Panels: Deal Summary, Next Steps, Stakeholders/Buying Group, Commercial Scope/Products; right Quick Actions (Advance Stage, Forecast, Schedule, Proposal, Log Activity, Mark Won, Mark Lost) and risk gauges. **Need:** distinguish sales estimated value from actual Finance; buyer role data, signoff/approval semantics, no provisioning implied by Won, permissioned actions.

### 09 / Pipeline Studio — `node-id=10-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=10-2

Sidebar of four sales motions (`SaaS Sales`, `Professional Services`, `Partnerships`, `Renewals`), six stage cards and native directional arrows, stage expected probability/entry/exit criteria, pipeline performance metrics, configurable rules, governance/lifecycle. This is future-looking multi-pipeline concept, NOT approved P0. Stage Edit dialog separately exists. Need decide v1 governance, idempotent stage updates and history, versioning, permission scopes, transitions and restricted stage schema.

### 10 / My Activities — `node-id=11-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=11-2

Six KPI cards Today/Overdue/Week/Meetings/Calls/Completed. Tabbed tasks/team/calendar/completed, grouped overdue/today/upcoming follow-up lists, Today's Agenda, Workload, Reminders, Team Activity. Tabs now CRMTab instances. WorkManagement should own task execution truth, Communication message delivery; CRM reflects associated activity/reference; no duplicate lifecycle source.

### 11 / Reports & Analytics — `node-id=12-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=12-2

Five metric cards (Pipeline, Weighted Forecast, Win Rate, Lead Conversion, Average Cycle), revenue *forecast* bar visualization, lead qualification funnel, win/loss by motion, sources/attribution, top performers. Metric cards componentized. **Need:** properly label estimated forecast and phase scope, data access and normalized role-based aggregations, period consistency, authorized row-level scope, realistic loading/empty states.

### 12 / CRM Settings — `node-id=13-2`
https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=13-2

Left CRM config categories (General, Pipeline & Stages, Lead Qualification, Teams & Ownership, Sharing, Custom Fields, Integrations, Audit/Retention); panels: General Preferences, Teams & Security, Custom Fields & Layouts, Integrations, Retention/Audit. **Need:** separate product-administrator rights from platform admin, no unaudited tenant-wide overrides, optional custom field metadata release gate, secure integrations. Do not claim a runtime custom field designer already exists.

## 3. Four critical dialogs — full-screen overlay references

| Form/Flow | Node link ID | Content | Component instances |
|---|---|---|---|
| New Lead Quick Capture | `17:3` | captured contact/person/company, phone/email, source, interest, owner/priority, reason; notice: no auto Party | 8 TextField + 2 ActionButton |
| Create Opportunity | `17:339` | opportunity name, account, pipeline, stage, amount/currency, close date, owner/source; no auto provisioning | 8 fields + 2 actions |
| Pipeline Stage Settings | `17:723` | stable stage config, probability/type/exit-entry controls, audit/permission governance | 6 fields + 2 actions |
| Party Identity Matching | `17:987` | captured org and email, three candidate matches (high/review/low), confirm/link/create, no auto merge | 2 fields + 3 actions |

Links: `https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug?node-id=17-3` etc.

**Important historical QA issue fixed:** converting static fields initially captured text from dimmed background UI in input values. All 24 field values/Placeholders re-specified correctly; 4 dialog screenshots reviewed. Future agents must not reintroduce this while further componentizing form controls.

## 4. Mobile 390 × 844 key screens

- `18:3` — Sales Overview: KPI stack/grid, pipeline progress and next-best-action, active Overview tab.
- `18:55` — Leads Inbox: search/filter, 5 example lead cards, active Leads tab.
- `18:112` — Lead Qualification: Lead summary, guided qualification, activity, CTA full-width above bottom navigation, active Leads tab. Previously incorrectly selected Deals and CTA overlapped activity; **corrected live**.

Each has actual SCRIPE mobile logo vector and four bottom-navigation component instances (Overview, Leads, Deals, Account). Mobile coverage is NOT complete for 12 desktop modules.

## 5. Cross-cutting UX state screens

New page `05 — CRM • Empty, Loading, Error & Access States`:

- `46:453` — Leads / Empty (no records) — Clear filters action.
- `46:466` — Account 360 / Loading — wait safely.
- `46:479` — Opportunities / Network Error — retry without losing form context.
- `46:492` — CRM / No Access — role restrictions, no data leakage.

Each uses `DataState` reusable component set `46:451`. Additional needed: validation error, success, duplicate found, optimistic concurrency/archived state, mobile error & tablet flows.

## 6. UI Library / reusable component inventory

The library is at `02 — UI Library • Components`, Figma page id `4:3`.

| Family | Node id | Variants | Semantics |
|---|---|---|---|
| `ActionButton` | `27:22` | 12 | Primary, Secondary, Ghost, Danger × Default/Hover/Disabled |
| `StatusBadge` | `27:35` | 6 | Neutral, Success, Warning, Danger, Info, Brand |
| `TextField` | `27:44` | 4 | Default, Focus, Error, Disabled; editable placeholder |
| `MetricCard` | `27:69` | 6 | Lime, Green, Blue, Purple, Amber, Red; label/value/change; native sparkline and icon |
| `NavigationItem` | `27:79` | 3 | Default, Selected, Hover |
| `CRMTab` | `36:406` | 3 | Selected, Default, Disabled |
| `CRMAvatar` | `36:413` | 3 | Small, Medium, Large |
| `CRMTableRow` | `36:432` | 3 | Default, Hover, Selected |
| `CRMSectionHeader` | `36:438` | 2 | With Action, Title Only |
| `MobileBottomNavItem` | `42:461` | 8 | Four tabs × Default/Selected |
| `DataState` | `46:451` | 4 | Empty, Loading, Error, No Access |

**54 variants total**, across **11 component families**. All are variants with non-NONE Auto Layout. Some components are ready but not systematically instanced throughout the screens; e.g. `CRMTableRow`, Avatar, StatusBadge need broad use in real sections. Only nav/KPI/buttons/search/tabs/mobile states have broad actual instances currently. Do not conflate library existence with full adoption.

### Design tokens

Figma has 21 COLOR variables (reference names discovered): Canvas, Sidebar, Topbar, Panel, Panel Raised, Inset, Border, Border Highlight, Primary Text, Secondary Text, Subtle Text, Brand Lime, Brand Lime Hover, Brand Lime Subtle, Success, Danger, Warning, Info, Purple, Teal, Orange. Also 7 spacing floats and 3 radius floats. Figma has 8 registered text styles: `Title / Page`, `Title / Section`, `Body / Regular`, `Label / UI`, `Caption / UI`, `Metric / Value`, `Controls / Button`, `Caption / Emphasis`.

Observed dark visual values in Figma: background canvas `#090D12`, dark card `#131A20`, raised `#192229`, inset `#10161C`, outline `#29333B`, primary white `#F4F8FA`, secondary gray `#9BA9B3`, subtle updated to `#8697A1`, action lime `#C4F70F`, success green `#58DA9C`, info blue `#70BEF4`, purple `#B180FF`, warning amber `#FFBA4C`, danger red `#FC6472`. These live Figma values are a **new active concept palette** and may differ from 2026-07-18 JSON tokens (which have an earlier violet-heavy canonical/reference scheme). Do not overwrite blindly — confirm with current app's real design tokens, SCRIPE logo, and user's preference.

### Current header/side navigation

Each 1672×941 desktop screen shows dark left rail and topbar + action, standard sidebar: Overview, Leads, Accounts, Contacts, Opportunities, Pipelines, Activities, Reports, Settings. All 12 have exactly 9 `Navigation / X` Auto Layout rows after refactor. Correct icon and text are active only for current module; bug from previous cloned screens was fixed via semantic token binding.

## 7. Concrete QA achieved / not achieved

**Confirmed from last Figma programmatic checks:**

- 12 Desktop frames, 86 true component instances, 9 Auto Layout nav rows/frame.
- 4 dialog frames; field values no longer show polluted background text.
- 3 mobile frames, real logo, selected tabs correct.
- 4 DataState frames.
- 11 library families/54 variants, 8 Text Styles, 21 Color Variables.
- 0 clipped text and 0 stale duplicate headings in the inspected desktop parent/child geometry query.
- Screenshots manually reviewed for: Overview, Leads, Lead 360, Accounts, Account 360, Contacts, Kanban, Deal Cockpit, Pipeline Studio, Activities, Reports, Settings, 4 dialog screens, 3 mobile screens and State example; visual reference comparison still incomplete.

**Not proven:** Fully responsive Auto Layout body across all screens (only 9 nav rows each have Auto Layout; complex panels still use absolute dimensions), tablet or 12-screen mobile parity, perfect alignment at other frame widths, keyboard/focus WCAG 2.2, Arabic RTL, live interactions, code connections, accessibility contrast measured for all text, realistic populated/empty/error states for each table, production API mappings, source-derived pipeline rule compliance. No native `.fig` export was produced here; Figma live URL is canonical.

## 8. Visual issues that need further honest scrutiny

- Some texts in screenshot are extremely compact; improve minimum readable sizes for dense tables, labels and breadcrumbs; verify actual accessibility at desktop 100% scale.
- Reusable row cards and badges exist in library but most table rows still hand-drawn; continue safe component adoption where it improves editing without introducing complexity.
- Complex diagrams/graphs are static concepts; need responsive behavior, edge labels and accessible alternative tables.
- Current dark lime-driven design may deviate from company's older token reference. Honor latest project product branding and avoid purples as dominant visual theme.
- No explicit Arabic RTL screens yet.
- No end-to-end interactive Figma flow tested.
- Product semantic mismatch: multi-pipeline and 6-stage Kanban is concept only; P0 likely smaller.
- Check section titles/CTA semantics: Settings topbar `+ Save` concept perhaps should be context-bound, and visual global `+` actions on reports may need rethinking.

## 9. Reference images and logo

See `04_REFERENCE_ASSETS/CRM_IMAGES` for image-gen mockups the user liked, `04_REFERENCE_ASSETS/BRAND/logo.jpg` and editable/reference variant PNG. Check contact sheet for side-by-side fidelity. The user's screenshot of current Admin UI guided chrome/dark background, but its exact source may only be in conversation; don't silently invent pixel sizes from it.
