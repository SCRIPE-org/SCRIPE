# SCRIPE Contacts — Core Closure and CRM Readiness

**Decision date:** 2026-10-10  
**Status:** Owner-approved continuation of Party/Contacts work, **not** evidence of completion.

## Fixed decisions

- **Customer-facing product:** `Contacts` / `جهات الاتصال`; `All Contacts`, `People`, `Organizations`, `Contact Methods`, `Representatives` as appropriate.
- **Internal identity/domain:** retain `PartyKernel`, `Party`, `PartyId`, `ContactPoint`, existing module IDs, permission/feature/quota keys and API contracts. This is a **display-name and localization change only**. No global technical rename.
- Existing app route(s) must keep working. New `/contacts` route is optional and only after collision/compatibility audit; do not invent it upfront.
- Tenant-owned canonical PartyId; one typed Person **or** Organization per new root; immutable Party type; atomic creation; Unicode `FullName` unchanged; `LegalName` distinct from `DisplayName`; optional structured names; progressive enrichment; no universal phone/email/ID requirement, no global phone uniqueness, no automatic merge.
- Separation: Identity User != Party Person != HR Staff != Athlete != CRM Lead. No modifications to Venue, CRM, HRMS or other consumers in this cycle.
- Back-end .NET architecture, frontend module-owned architecture, existing design-system primitives, permissions/entitlements/FLS, EN/AR/RTL preserved. Active app's semantic tokens govern implementation. Handoff dark graphite/lime concept references are design direction, not a license to override current global theme or hardcode colors.
- Shared Enterprise Foundations works separately on generic idempotency/search/normalization. Party owns Party-specific contracts, searchable data, domain rules and projections. Do not duplicate broad generic framework in Party.

## Known from uploaded reports — verify in local repository

- Backend agent-reported: 310 Party tests + 6 HTTP tests passed, earlier migration set previously applied according to owner. Legacy generic `POST /api/v1/Parties` can still create untyped root; Organization durable idempotency absent; legacy Person-detail FLS HTTP proof missing; subtype delete/purge governance unresolved; real DB/provider verification missing.
- Frontend agent-reported: Contacts/Party Directory, Person/Org creation, 360 profiles, 22 Vitest and 10 mocked Playwright tests. Reported screenshots are **not uploaded**; visual fidelity and real API E2E not independently proven. Generic Party create caller may still use legacy route; fake Verified/completeness semantics may exist.
- Neither report is equivalent to current code or full runtime acceptance.

## Delivery priority

**Close now for CRM dependency:** canonical Person+Organization create/read/update, legal/full name integrity, permission-safe contact methods, find/select existing vs create typed new Party, basic Person↔Organization representatives, functional Directory/Profile UX, cross-tenant/FLS/feature/quota safety, errors and retries, real API verification, consistent user-facing Contacts label.

**Next only if necessary for essential workflow and schema approvals available:** multi-purpose structured addresses, Party-specific exact/normalized name-phone-email search, safe duplicate suggestions (NO merge), required audit provenance, Organization durable idempotency.

**Explicitly later:** automated or cross-module merge/redirect, advanced dedup stewardship, automatic national/tax registry verification, broad import/export, chatter/activity streams, full analytics scoring, extensive tags/notes, arbitrary global fuzzy search infrastructure, all Odoo feature parity.

## No-regret order

1. Backend and frontend agents first inventory current dirty worktrees, rules, contracts and shared file ownership; preserve all current user changes.
2. Immediately fix independent P1 security/legacy caller and product-copy work on each respective repo; work in parallel only across distinct files/repositories.
3. Implement essential Party-owned capabilities and typed CRM-consumable lookup. Coordinate Shared Foundations contracts without blocking unrelated closure.
4. Validate with actual frontend↔backend↔isolated DB journeys and screenshot inspection, not just mocks.
5. Declare **CRM dependency ready** only against the evidence checklist in `03_CRM_START_GATE_AND_HANDOFF.md`.

## Non-negotiable execution constraints

- No remote Git operations (`fetch`, `pull`, `push`, `PR`, remote reads), no commit, no branch checkout/switch, no cleaning/stashing/discarding, no overlapping edits to another active worktree, no destructive commands.
- No DB writes, `migrate`, `seed`, schema application, production/shared DB connection, or test run that changes an existing DB without **separate explicit owner approval**. Migration scripts/diffs and isolated-DB test proposal may be prepared; implementation that inherently requires a new schema is a gated task, not assumed permission. Existing migration applications are **not** to be repeated.
- No API, permission, feature, quota, provider, seeder, or data migration breaking changes without compatibility plan and approval.
- No CRM/Venue/HRMS file edits in this cycle; read-only caller inventory is allowed.
