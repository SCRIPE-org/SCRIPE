# SCRIPE — Start Here / Execute Now — RC2

**State:** approved-to-start engineering instructions for **Party Backend Wave P1**; **CRM product design remains a proposed draft**. Date: 2026-10-08. This package retains RC1/Phase1 research and decisions, not a claim that the product is implemented.

## Do the work, not another broad audit

| Now | Agent | Action | Write access | Release gate |
|---|---|---|---|---|
| 1 — start immediately | Codex / Backend | Implement `11_AGENTS/CODEX_PARTY_BACKEND_P1_EXECUTE_NOW.md` | Only PartyKernel + essential Host/Core | Build; negative security tests; atomic rollback; safe migration; PR |
| 2 — start in parallel, no same-file writes | CRM product/domain agent | `11_AGENTS/CRM_PARALLEL_DISCOVERY_AND_DECISION_PACKAGE.md` | Documents only | One concise product decision memo, journey/ownership matrix, draft PRD; **no CRM code** |
| 3 — start read-only while Backend is working | Antigravity / Frontend | Study `11_AGENTS/ANTIGRAVITY_PARTY_FRONTEND_P1_AFTER_BACKEND.md`, audit UX and prepare solution | Frontend feature branch only when API contract frozen | Backend PR accepted/contract frozen before integration changes; UI tests and E2E |
| 4 — after Backend P1 acceptance | Codex / Backend | `11_AGENTS/CODEX_PARTY_BACKEND_P2_CONTACT_SEARCH.md` | PartyKernel only | Search/contact micro-ADR, bounded tenant-safe search, tests + performance |
| 5 — after Backend P1/P2 contracts ready | Antigravity / Frontend | Implement Party Directory, create/profile flows, reuse search picker and minimal Venue Quick Create bridge | Party frontend + necessary Venue picker only | AR/EN RTL, verified CRUD/search, permissions, no incomplete Party via migrated flow |
| 6 — when CRM micro-decisions signed | Codex / CRM | Begin new CRM bounded module following completed Party API | CRM only | PR per business slice; Entitlements cutover later |

**First actual message to send:** copy `11_AGENTS/CODEX_PARTY_BACKEND_P1_EXECUTE_NOW.md` to Codex with this ZIP attached or its contents made available. Start the CRM **read-only** agent now. Give Antigravity its file immediately for design work, but instruct it not to guess backend response types or change the Venue booking engine.

## Confirmed current GitHub baseline (refresh again before first edit)

- Parent SCRIPE main `69a2e336a1d25be147d008e0c97e90952ad5af7a`.
- Backend main `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`.
- Frontend main `a658e5ac5a3394a541262ead426c5531157b3354`.
- Frontend PR #57 MERGED. Its head was `1a93ef90666ea46108c01f87396ef45329fdeb57`. **Do not treat PR #57 as an outstanding workstream**.
- Parent monorepo gitlinks are an integration detail; prioritize the owning Backend/Frontend current working branch for these Party and CRM tasks as requested, and do not spend delivery effort on unrelated repo-pin/typecheck housekeeping.
- No proof of current backend/frontend builds being green was collected in this packaging activity. Real agent test outputs are required.

## Decision authority — closed vs open

**Approved by owner:** SCRIPE HQ dedicated first-class internal tenant, one reusable tenant CRM, separate platform control plane; atomic Person/Org creation; stable canonical PartyId and immutable Party.Type; preserve non-Western full names; progressive enrichment; context-specific data readiness; for Venue future reservations, a reachable phone (but deposit/booking flows are not in this mission). Party owns identity; HRMS, CRM, Finance and Venue own their respective business facts.

**Not automatically approved:** precise new database columns and unique indices, exact phone normalization and primary contact rules, country ID policy, fuzzy search algorithm, merge survivor/redirect, CRM pipeline default stages and opportunity model, Entitlements cutover mechanics. Agent may implement *safe independently approved invariants* and submit one compact ADR for each blocking choice; do not await final 10k-line encyclopedia.

## Technical as-built and urgent fixes

1. Party root creation `CreatePartyCommandHandler` inserts only `Party`. Child Person/Org creation uses separate endpoints and commits. Existing Venue picker still calls `POST /v1/Parties` with name/type. **Incomplete Party paths exist.**
2. `UpdatePartyCommandHandler` sets `entity.Type = request.Type`; `UpdatePartyPersonCommandHandler`/Organization permit moving `PartyId` to another same-type Party. **Cannot keep canonical identity stable.**
3. Party CRUD frontend has seven separate views; type is editable, subtype forms request raw PartyId; insufficient for nontechnical users.
4. Party search specs are case-insensitive `Contains`, not cross-field/name+phone+email Arabic/English resolution. MergeCandidate can change status but doesn't execute a referentially safe merge.
5. Legacy PlatformLead, LeadActivity and LeadCommunicationLog are still owned by Entitlements. Public Contact Sales rejects matching existing tenant names; ConvertLeadToTenant creates tenant before lead update, with an explicitly logged saga partial-failure state. This is CRM migration debt, **not permission to rewrite Entitlements now**.

## Freeze first Party acceptance criteria

- `POST` atomic Person and atomic Organization; one confirmed transaction each; no orphan root under failure; preserve original FullName/LegalName without invented name splitting.
- Enforced immutable Party.Type and PartyId identity; explicit negative tests; retain stable opaque/encrypted API identifiers and customer references.
- Tenant isolation/permissions enforced server-side; no `TenantId=null` for SCRIPE HQ; current callers remain operational during migration.
- PostgreSQL, SQL Server and Oracle provider migration **generation and tests** checked as applicable and truthfully reported; historical records protected.
- Frontend model is a unified Parties directory with Person/Org detail; manual GUID editing retired in new UX; phone visible/usable under permission and privacy guard after backend contact P2.
- CRM stays an independently reusable module in all tenants; HQ-specific fulfillment is a privileged adapter and never ordinary tenant permissions.

## Read order

1. This file.
2. `02_EVIDENCE/GITHUB_MAIN_REFRESH_RC2.md`.
3. `01_DECISIONS/ADR-2026-10-08-001...`, `...002...`, `...003...`.
4. `04_PARTY/PARTY_P0_CLOSURE_MATRIX_RC2.md`.
5. `11_AGENTS/CODEX_PARTY_BACKEND_P1_EXECUTE_NOW.md` or appropriate role prompt.
6. `12_RELEASE_GATES/QUALITY_SECURITY_AND_ACCEPTANCE.md`.
7. `05_CRM/CRM_FAST_PRODUCT_DECISION_BOARD_RC2.md`.

## What this pack does NOT pretend

This is the **release-candidate execution pack for Party + CRM readiness**, not a fully code-certified final Source of Truth across every module and every line. RC1 dossiers and large reference inventories remain included; other modules are largely source-inventoried, not runtime-certified. Complete the master encyclopedia incrementally without blocking Party implementation. Each PR changes the pack state via evidence, not aspirational checkboxes.
