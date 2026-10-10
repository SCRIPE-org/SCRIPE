# Prompt to send to ANTIGRAVITY — SCRIPE Contacts Workspace Frontend Core Closure

Continue the **existing local/uncommitted** SCRIPE Party frontend work (`feat/party-enterprise-directory` last reported; verify current worktree before doing anything). This is a functional Contacts product, NOT a screenshot-only redesign. Public UI names are now **Contacts / جهات الاتصال**; underlying `party-kernel`, `PartyId`, API routes, permission strings, feature/quota keys, stable deep links and domain models retain their current technical identities. Do not touch Venue, CRM, HRMS, backend, or Shared Foundations implementation files.

Read attached Contacts/Party handoff ZIP if available, especially `04_PRODUCT_UX`, `08_VISUAL_REFERENCES`, accepted decisions and Antigravity/Codex reports. Read current frontend `AGENTS.md`, architecture, module-owned routing/endpoints/viewmodels/mappers/service/repository contracts and actual design-system primitives/tokens. Do not assume your earlier reported 22 Vitest, 10 **mocked** Playwright, or `Full Match` represent current real E2E/visual proof.

## Mandatory safe execution

- No remote Git, fetch/pull/push/PR, commits, branch switch, stash, reset or clean. Keep dirty work preserved and changes uncommitted.
- No DB/schema/migration/seed writes. Never invent or fake an endpoint; check actual backend source/OpenAPI with Codex's confirmed contract. Use mocks only in explicitly labeled unit/UI tests, not to certify production functionality.
- Use existing SCRIPE component library, theme semantic tokens, app shell, dark graphite-based visual direction where supported by live implementation, restrained accent, AR/EN/RTL, accessibility. Don't hardcode neon lime or perform global theme migration because a concept image shows it. Do not rebuild the module architecture or duplicate shared components.

## Phase 1 — immediate correction and naming

1. Locate navigation/menu label, breadcrumb, title, tab, empty states, dialogs, locale keys and mobile labels exposing `Party`, `PartyKernel`, `Party Directory` to operators. Change user-facing copy to `Contacts / جهات الاتصال` (e.g. `All Contacts / كل جهات الاتصال`, `People / الأشخاص`, `Organizations / المؤسسات`, `Contact Methods / وسائل التواصل`). Preserve technical route and backward deep links; optional `/contacts` alias ONLY after route and collisions audit. Never rename `PartyId` in code or API. Avoid naming collision: a phone/email is a **Contact Method/ContactPoint**, not a second Contact record.
2. Fix all supported frontend Party creation callers to use typed Person/Organization endpoints only, NOT generic `POST /api/v1/Parties`: 
   - Person `POST /api/v1/Parties/people`: verbatim Unicode FullName, optional DisplayName/structured name; stable per-intent `Idempotency-Key` retained across retry/double-click/network uncertainty.
   - Org `POST /api/v1/Parties/organizations`: required LegalName independent of DisplayName. Backend durable Org idempotency is NOT proven; do not blind retry on timeouts and do not claim safe retries just because a header is sent. Add recovery/inspect-existing guidance; adopt key-based Org retry only AFTER Codex proves backend support.
   - Canonical read `GET /api/v1/Parties/{encryptedId}/profile`; never derive canonical identity from raw legacy `PartyId` GUID.
   - Gate all actions by actual auth/permissions, feature/quota and backend status machine codes (400/401/403/404/409/422) instead of message-string checks.
3. On create, if adding phone/email fails after Party succeeds, explicitly show `Contact saved; some contact methods need attention` with retry **against existing PartyId only**; never resubmit a second identity to repair contact point.
4. Remove unsupported `Verified` labels, arbitrary 100% completeness/readiness metrics, fabricated role/authority or activity entries. Missing verification means `Not verified`/`Unknown`; data presence != verification. Show real timestamps/audit metadata only.

## Phase 2 — ship CRM-ready Contacts UX (not all of Odoo)

A. **Directory:** useful high-density list/table as default, optional cards/Kanban-style layout, reliable type filters (All/People/Organizations), search/sort/pagination based on actual server truth, loading/empty/error, keyboard selection, quick preview. Search by exact/partial name and phone/email when safe backend capability exists; clearly degrade when unavailable. No client-only duplicate search advertised as global.

B. **Create/Edit:** fast Person and Organization forms with progressive enrichment, actual editable permitted fields, meaningful validation, explicit save results; protect uncommitted input from accidental closing, preserve state when recoverable.

C. **Person 360 and Organization 360:** overview with true identity and status, multiple Contact Methods, permission-scoped addresses if API delivered, relationships/business roles using real data, organization People & Representatives linked from **existing** Person records with typeahead/preview, no automatic new person creation, no fake tax/registry verification. Avoid exposing restricted DOB/national identifiers in previews or logs.

D. **Reusable Contacts selection UX for future CRM:** Find Existing → Inspect Safe Preview → Select `encrypted PartyId`, or Create New Person/Organization → return same selection shape. Implement Party-owned UI/service contract locally; **do not modify CRM/Venue/HRMS**. Distinguish no match vs no permission vs search unavailable. Keyboard and RTL functional. Do not invent cross-module integration completion.

E. **UX quality:** compare actual 08_VISUAL_REFERENCES images **and** real running SCRIPE shell/current components. Prior screenshots allegedly live at `reports/screenshots/` but absent from handoff. Supply actual output images in a zip; screenshot-based issues are not solved by claiming `Full Match`. Focus on hierarchy, density, spacing, forms, labels, table behavior, touch targets, focus trap, truncation, 390px mobile/tablet/desktop, reduced-motion/a11y, and AR RTL.

## Phase 3 — verification, scoped integration and final evidence

Run typecheck, lint, module tests and UI Playwright. Keep **mocked auth/API** tests separately labeled. Coordinate a live local backend+isolated test DB scenario (only with owner's DB/runtime permission) covering create Person, Org, edit contact, link existing representative, find/select, privileges/tenant, full quota, timeouts, partial success. No artificial fixtures masquerading as real server persistence.

Deliver in response:
- exact changed files and why;
- UI label mapping from before to Contacts/جهات الاتصال;
- endpoint/API calls validated from actual code;
- screenshots ZIP (directory, list/cards, forms, person360, org360, representatives, EN/AR RTL, 390 mobile, error/permission/partial failure);
- tests with actual commands and pass/fail counts, with **mocked vs real** clearly separated;
- UX defects fixed vs unsupported/backend-blocked features, and exact next integration contract needed;
- CRM-ready reusable Party lookup/selection API shape;
- confirmation you changed no backend, CRM, Venue, HRMS, Git remote, commits, or DB.

Prioritize end-to-end correctness and usability over broad visual decoration. Leave the workspace editable and uncommitted.
