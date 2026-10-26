# Figma MCP → Production UX Handoff

**File URL:** https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug  
**Design source status:** live Figma file is not an exported editable `.fig` here; its historic node IDs must be inspected by the agent's Figma MCP at execution time. If access is denied, STOP design implementation rather than invent designs from screenshots.

**Historical design pages:** `4:2` 12 desktop visual screens; UI library `4:3`, dialogs `17:2`, mobile EN `18:2`, data states `46:452`. Original screen IDs: Overview `5:2`; Leads `6:2`; Qualification `6:302`; Accounts `6:490`; Account360 `6:767`; Contacts `7:2`; Opportunities Board `8:2`; Deal Cockpit `9:2`; Pipelines `10:2`; Activities `11:2`; Reports `12:2`; Settings `13:2`.

**Historical later prototype nodes (Oct 8–9 conversation):** launcher `62:559`, drag before `76:559`, drag accepted `76:878`, denied `76:1196`, mobile EN overview `18:3`, mobile RTL overview `65:757`, E2E/QA guide `67:559`. The prototype displayed 25 desktop frames/150 links and 16 mobile frames/77 links at one historical check, but **these counts do not prove feature completeness, accessibility or live product usability**. Figma `ON_DRAG` showcased only a predefined stage move, not native dynamic drop target business rules.

**Design DNA:** start from project `SCRIPE_Design_Tokens_Reference_2026-07-18.json` and `logo.jpg` supplied with references. Reuse existing Next.js design tokens, theme components, layout/sidebar/dialog patterns, proper component abstraction. Dark / lime visual identity follows real design system, not invented colors. No hardcoded one-off mock pages, no arbitrary API calls in UI components. Protect English/Arabic RTL typography, bidirectional icons and date/currency formats, 390px/touch/tablet/desktop, focus and keyboard.

**Each screen needs explicit screen/action mapping:** route; module boundary/permission; data API+DTO and query cache; success/loading/empty/error/not-found/403/409/422/partial, disabled and pending; form validation and undo; keyboard/ARIA and RTL; cross-route deep links, no dead ends; screenshot regression and responsive acceptance.

| UX | Important behaviors | Jira |
|---|---|---|
| Overview | scoped KPIs → permitted detail, date/team filters | 745/744 |
| Lead Inbox | create/edit/assign/search/filter/page, bulk privilege | 733/744 |
| Qualification | Party suggestions, no blind merge, source audit, conversion | 734/732 |
| Accounts & Contacts | Party-backed overview/links/privacy/history | 735/736 |
| Opportunities | true pointer/touch/keyboard Drag & Drop; server stages; drop feedback, optimistic revert, valid/invalid, 403/409/422; Won/Lost dialog distinct | 737/738 |
| Pipeline Studio | permitted tenant admin stage edit, immutable key/protected retirement/transition graph | 746 |
| Deal Cockpit | real stage/owner/activities/tasks and closure | 737/739 |
| Activities | WorkManagement truth, not duplicated scheduler | 739 |
| Reports | scoped server aggregates; no invented forecasts | 745 |
| Settings | capabilities/entitlements/permissions on actual platform contracts | 744/746 |

**Critical mismatch:** original high-fidelity Kanban depicts `CLOSED WON` as a normal column and multiple pipelines. RC2 recommends terminal outcomes and a single tenant-editable P0 pipeline, **not signed**. Implement approved business truth first, adapt Figma to it with documented design review, not vice versa.

**Interaction contract:** API server returns permitted transition targets or domain errors; UI uses backend as authority. On move: drag preview → target validity → confirm if needed → mutation with expectedVersion + idempotency → authoritative response/rollback → updated board totals/timeline/toast; tests concurrency, 403, 409, 422, service fail/offline, accessibility.
