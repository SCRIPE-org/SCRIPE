# Antigravity — Principal Frontend Architecture Compliance & Real Contacts Closure

## Goal / scope
Resume the **current local uncommitted** SCRIPE-Frontend Contacts/PartyKernel implementation. Work in parallel on frontend-only rule conformance; do NOT repeat Odoo discovery or cosmetic redesign. The most serious runtime issue is ContactPoint create's encrypted Party ID versus raw-Guid backend binding. Codex owns the backend fix and will send the verified public contract. Until then, do not hack around it by exposing raw GUIDs, copying backend logic, forging authentication, or marking recovery as a successful save.

Read and apply **`04_ID_SEMANTICS_AUDIT_PROTOCOL.md` and `05_RULES_CLI_EXECUTION_STANDARD.md`** in this pack before code edits; do not substitute them for the checked-out repository rules.

## A. Mandatory local source rules, tools, and current contract
1. Read the checked-out root, frontend and nested `AGENTS.md`, actual architecture/rules and design system instructions, all applicable security, REST endpoints, API service, state, UI, accessibility, i18n/RTL, component, testing and frontend-specific instructions. Search local rule/skill folders that actually exist (e.g., `.github`, `.cursor`, `.gemini`) and list exact paths. Old generated reports do not outrank current source rules.
2. Discover the current SCRIPE CLI from installed local tooling and use documented `scripe` commands for relevant frontend build/test/lint/workflows when supported (`--help` first, never guess syntax). Previous wrappers may fail despite a valid direct `pnpm` command; capture CLI failure and use documented direct `pnpm`/Next.js/Vitest/Playwright fallback with explicit evidence. Do not silently replace sanctioned commands.
3. Read `CONTACTS_BACKEND_CANONICAL_CONTRACTS.md` and latest Codex handoff. Confirm root repo, submodule and active local branch/worktree statuses. Preserve uncommitted work, no Git remote, commits, branch switching, reset, stash or unrelated module changes.

## A2. Identifier classification — never guess from property names
Map all Party/ContactPoint/Relationship/Role/Profile/Picker request and response IDs against actual backend types: internal entity Guid, internal Party foreign key, canonical encrypted Party API string, subtype lookup ID, and any separate `string` business code. **Do not automatically encrypt a normal unique string identifier merely named `PartyId`, and do not expose/decrypt a Guid as a workaround.** Follow the actual sanctioned DTO mapper and server contract. Verify that cache keys, route parameters, form state and cross-module selection results do not mistake a subtype ID for a canonical root ID. Record concrete source evidence and any unsupported assumption for Codex; no browser cryptography.

## B. Frontend architecture review (fix scoped P0/P1 now)
Trace every user-visible Contacts operation via **the approved actual repository-specific architecture** (expected from prior handoffs: `View -> ViewModel -> Repository -> Service -> IApiService`). Verify the local rules instead of blindly imposing names. Inspect directory, profiles, CRUD dialogs, PartyPicker, ContactPoints, roles, relationships, breadcrumbs, endpoint registry, query caching, locale, error handling and test helpers.

Find and fix: direct HTTP/API calls in Views/Components; View importing API services or infrastructure; business logic, decryption, auth decisions or persistence inside presentation; per-component duplicated fetch/transform logic; bypassing repositories, endpoint registries and query keys; mocked/default customer data leaking to production; raw GUID stored/displayed by the browser; unchecked response DTO mapping and error codes; privacy leaks in lookups; unsafe stale caching across tenant changes; unsafe request retries/idempotency key rotation; missing loading/error states; inaccessible dialog/combobox keyboard flows; RTL/mobility regressions; inconsistent `Contacts` user copy; new raw HTML controls where design system primitives exist. Respect domain/module ownership, shared components and current design tokens; prefer smallest compliant patch.

Do a **read-only** scan of adjacent consumers (notably Venue customer-picker and potential CRM integration touchpoints) for contract mismatches and record owner follow-up; do not edit unrelated modules. Don't add `Representative`, phone/email search or other unsupported backend behavior. `PartyPicker` must keep canonical encrypted Party IDs and only permitted safe name projections.

## C. Correct ContactPoint integration **only after verified backend handoff**
Consume Codex's approved public HTTP contract for adding and reading ContactPoints. Public request passes the encrypted Party ID; **frontend never decrypts IDs** or tries to send raw GUIDs. Keep secondary ContactPoint save explicitly separate from typed identity creation. Handle success with correct final UI, query invalidation and read-after-refresh; handle validation (`400/422`), permissions (`401/403`), foreign identity (`404`), ambiguous network timeouts, duplicates/409 according to actual contract. Keep pending phone/email data and stable canonical Party ID in a recoverable state; retry must not silently duplicate already-persisted contact values. If backend does not prove safe retries, present an explicit ambiguous-result verification path rather than blindly resubmitting.

## D. REAL browser + API + PostgreSQL acceptance
Reuse only Codex's guarded RUN2 backend handoff (`SCRIPE_PARTY_E2E_20261011_RUN2`, active loopback API, protected current-user fixture). Check actual runtime health and verify the target before tests. Do not copy secrets into reports; no plaintext credentials, bearer JWTs, cookies, DB URLs or external API keys in artifacts. No `page.route` mocks of Auth, Party, ContactPoint or related APIs in the real suite. Keep mocked UI tests separate and labeled.

Test with real login and two tenant roles: typed Person/Organization create, profile, typed selector lookup, phone + email ContactPoint create and later GET/reload persistence, partial-save induced failure + real recovery, authorization (403), cross-tenant negative lookup/read, quota (422), same-intent idempotency, Arabic RTL and 390px mobile. Record actual browser network request method, path, status, sanitized body evidence; never label a screenshot of loading as tenant-proof. Verify test code asserts **actual expected response** and persisted state; 11/11 visually passing tests are insufficient if a request returned HTTP 400.

## E. Deliverables
Write into `reports/Contacts_Architecture_Closure/` (or repo-standard location):
1. `FRONTEND_RULE_COMPLIANCE_MATRIX.md` — exact rule citations/paths, affected layers, found violations, fixed/deferred scope.
2. `CONTACTPOINT_FRONTEND_CONTRACT_IMPLEMENTATION.md` — transport and mapping, unknown-outcome recovery, no cryptography in browser.
3. `CONTACTS_REAL_BROWSER_ACCEPTANCE.md` — verified HTTP statuses, assertions, successful persisted Phone and Email, tenant denial/quota, screenshot and trace index, no sensitive data.
4. `CONTACTS_CRM_GATE_FINAL.md` — CT-01..CT-09 as PASS/FAIL/BLOCKED with real supporting evidence, distinguishing Core V1 from deferred advanced scope.

Report exact CLI commands + outcomes, direct fallback commands, test counts, changed files and Git state. **No “100% enterprise compliant” or CRM GO unless every mandatory gate including ContactPoint persistence is evidenced.** No frontend bypass of Backend defects, no other modules touched, no remote Git operations.
