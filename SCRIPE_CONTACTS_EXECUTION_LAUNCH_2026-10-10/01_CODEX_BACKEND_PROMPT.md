# CODEX — SCRIPE PartyKernel Backend P1 Closure + Contacts CRM Dependency Contract

You are continuing the **existing locally checked-out SCRIPE backend PartyKernel work**, including uncommitted changes. **DO NOT start from scratch. DO NOT work in CRM/Venue/HRMS/Shared Foundations.** The owner has already decided that the **user-facing** module will be `Contacts / جهات الاتصال`, but internal domain remains `PartyKernel`, `Party`, `PartyId`, `ContactPoint`, existing public routes, DB schema naming, permission/feature/quota keys and module IDs.

## Inputs: read before any edit

1. Attached `SCRIPE_CONTACTS_EXECUTION_LAUNCH_2026-10-10.zip`: `00_START_HERE_AR.md`, `03_SCOPE_AND_PRIORITY_MATRIX.md`, `05_CRM_DEPENDENCY_READINESS_GATE.md`, `06_CROSS_AGENT_HANDOFF_TEMPLATES.md`, `07_EVIDENCE_AND_BOUNDARIES.md`.
2. The **original comprehensive handoff inside the attached ZIP** (`99_ORIGINAL_HANDOFF/...zip`): `00_START/`, `01_HISTORY/`, `02_CONTACTS_RENAME/`, `05_BACKEND_FRONTEND_AND_ROADMAP/`, `06_EVIDENCE/CODEX_REPORTS/`, accepted ADR (`06_EVIDENCE/ADRS_AND_HANDOFFS/ADR-PARTY-PERSON-FULL-NAME-STORAGE.md`). Historical frontend reports are evidence to challenge, not authoritative code.
3. Current local repository `AGENTS.md`, architecture rules, actual branch/worktree status, controllers/handlers/repos/providers/seeders/tests/migration setup. Do not assume last reported branch/HEAD is unchanged.

## Absolute boundaries

- No Git remote/commit/fetch/pull/push/PR, no branch checkout/switch, stash/clean/reset/discard or overwriting uncommitted user/agent work. If file ownership collides, STOP ONLY that file and report exact conflict. Stay in the checked-out local worktree.
- No application of migrations, existing DB write/seed/cleanup/reconciliation, shared/production DB connections, or tests that could change existing DB **without separate owner approval**. The owner reported old migrations already applied; do not re-apply. New schema: provide reviewable proposal and per-provider migration plan, then wait for separate approval. Run safe no-existing-DB tests only when verified isolated, otherwise flag blocked.
- Do not modify CRM, Venue, HRMS, frontend, or Shared Enterprise Foundations code. Read-only inventory of their Party callers permitted. Do not create a parallel generic idempotency/search framework; generic primitives are owned by the separate track.
- Do not change technical name/route/ID semantics for a UI label request. No breaking API/DB/event/permission/feature/quota changes without explicit impact analysis + approval.
- Never invent endpoints. Verify controller routes, DTOs, model fields and response shape directly in local code.

## Work order — READ QUICKLY, then FIX, do not return an audit-only report

### Stage 0 — Reality Baseline (compact, nonblocking)

Inspect current status/dirty paths, accepted ADRs, latest source, tests and current diffs. Identify which prior-reported issues are already fixed vs open. Include exact symbols/paths and ownership. Do NOT repeat old completed fixes. Establish baseline commands and restrict to Party-owned files. Produce a short baseline in your final handoff; move directly to safe implementation.

### Stage 1 — P0/P1 data integrity, security and legacy closure

**A. Canonical typed creation and legacy route:**

- Verify atomic Person (`POST /api/v1/Parties/people`) and Organization (`POST /api/v1/Parties/organizations`) create, subtype coherence, tenant ownership, immutable type and ID, `FullName` verbatim Unicode, `LegalName` separate from display. Confirm permissions, feature, quotas, idempotency behavior through current source and tests.
- Inventory `POST /api/v1/Parties` and **all supported internal callers** of generic root-only create (including frontend callers read-only, old services, webhooks, modules, CLI if reachable). Clarify public/external unknown consumers vs proven callers.
- Close **owned PartyKernel** creation loopholes safely. Do not silently remove public route, auto-convert ambiguous payloads, break external clients, or assert system-wide invariant closed while reachable root-only creation persists. If safety cannot be attained compatibly, produce explicit options and request owner decision, with severity and test.

**B. Legacy Person FLS actual HTTP proof:**

- Prior probe for `GET /api/v1/PartyPeople/{encryptedPersonId}` gave `404`, so FLS projection was **not** proven. Repair a fixture/host setup that actually reaches authorized `200` (not mocked 200 response bypassing MVC), then verify restricted/unrestricted configured fields, tenant scoping, role grants, `PartyId`, DOB, minor and sensitive fields per actual policy. Add unauthorized/foreign/malformed ID tests. Avoid converting an unconfigured FLS policy into a claim of protection.
- Verify canonical `GET /api/v1/Parties/{encryptedPartyId}/profile` excludes raw legacy ID and sensitive fields; keep additive compatibility where needed. Do not remove legacy raw `PartyId` without callers/contract review.

**C. Retry / conflict / partial success:**

- Verify Person idempotency same-intent replay stability, changed payload conflict, quota-full replay, race conditions and HTTP error codes. Preserve stable tenant and key boundaries.
- Latest report says **Organization durable idempotency is absent**. Check whether separate Shared Foundations contract now exists (read-only). If solution needs persisted receipt/index, prepare design + exact provider-safe schema migration proposal (PostgreSQL/SQL Server/Oracle), idempotency semantics, retry/error mapping, tests, rollback/upgrade plan. **Do not create/apply DB migration or silently claim this solved** without owner approval. Close safe application-side validation and contract preparation in meantime.
- Verify quota conflicts map only quota-row races to semantic errors while unrelated concurrency exceptions propagate. Validate soft-delete/subtype visibility and lifecycle; do not introduce cascade/purge/history deletion without accepted policy. Verify contact point secondary-save errors do not imply canonical Party rollback.

**D. Auth / permissions / feature / quota / privacy:**

- Audit providers and seeders **read-only**, compare actual registration/current machine keys. Confirm each endpoint's tenant/permission checks and 401/403/404/409/422 semantics; verify no unauthorized directory/lookup reveals private fields.
- Ensure profile + lookup use encrypted canonical Party ID. No global phone/email/national ID uniqueness assumption. A Party may be name-only. No automatic merge.

### Stage 2 — Essential CRM-consumable Party-owned contracts (NO CRM edits)

Verify and, within safe approved existing storage/contracts, complete:

1. Person/Organization find, safe preview, select by encrypted PartyId; purpose-aware permitted minimal projection; type-aware tenant filtering; stable paging/search semantics. Do not leak existence across tenant/permission boundaries.
2. ContactPoint read/create/update and Person↔Org relationships/representatives for an **existing Person** when supported by Party-owned domain. Clarify primary/purpose/verification semantics from actual entity, no inferred authority/security grants.
3. Query use cases: Arabic/English names, phone/email when safe available. Party owns searchable field rules, candidate scoping/ranking; use Shared Foundation published primitives **if stable**, not a parallel generic normalizer/indexer. If capabilities require new indexes/migrations or unpublished shared contracts, produce exact actionable dependency and leave honest unsupported status.
4. Typed create + select return shape for the **future CRM consumer**. Document canonical ID, kind, display label, safe optional context, error/status behavior and privacy rules; do NOT invent a new global API without inspecting existing lookup provider/controller.
5. Address semantics only if actually required by initial CRM workflows and existing schema supports them; otherwise produce an API/domain/schema proposal gated by approval, NOT placeholder persisted success.

### Stage 3 — Verification + evidence handoff

Run safely available targeted Party and API tests, build, appropriate negative tests; clearly state exact commands/exit codes/counts. The historical report claimed **310 Party tests and 6 HTTP tests** — compare current reality, don't repeat their result as yours. Test limits honestly (SQLite relational fixtures != SQL Server/PostgreSQL/Oracle runtime; mocked mediator != full DB E2E).

If an actual API ↔ isolated DB integration test requires approval, produce a plan for a disposable DB and connection/seed/migration safeguards without executing the write. Never run a project's startup/seed that might auto-migrate a configured DB.

## Inter-agent coordination (asynchronous)

Your first deliverable for Antigravity should be `PARTY_BACKEND_CONTRACTS_VERIFIED.md`, based on checked source, with every route/method/request/response/status/field safety/permission/feature/quota, Org retry caution and missing dependencies. Use `06_CROSS_AGENT_HANDOFF_TEMPLATES.md`. **Do not wait for Antigravity to finish Odoo.** When it later sends `ODOO_VERIFIED_CAPABILITIES.md` and `FRONTEND_API_GAP_REQUESTS.md`, inspect Party-specific requirements; satisfy only core scope and allowed changes. No opportunistic cross-module implementation.

## Required final output

Provide, at minimum:

- `BACKEND_STATE_AND_FIXES.md`: starting Git/worktree status (no secrets), exact code paths changed and remaining risks.
- `PARTY_BACKEND_CONTRACTS_VERIFIED.md`: checked routes, DTOs, person/org/contact/relationship/lookup, encrypted ID, machine error/status mapping, permissions/feature/quota and API caveats.
- `PARTY_LEGACY_CREATE_CALLER_MATRIX.md`: known/unknown consumers and safe disposition, unresolved root-only risk.
- `PARTY_BACKEND_TEST_EVIDENCE.md`: tests run with exit codes and scopes, successful **200** FLS proof or explicit blocker, provider-runtime and isolated DB evidence status.
- `PARTY_SCHEMA_APPROVAL_REQUESTS.md` **only when schema/migration needed**: specific change, exact owner decision requested, potential data/migration effects (3 providers), no execution.
- `PARTY_TO_CRM_READINESS.md`: each CT gate `PASS / BLOCKED / NOT RUN`, reference to evidence, blockers, recommended next owner action.
- Explicit statement of *what was not modified*: frontend, CRM, Venue, HRMS, shared platform files, Git remote/commit, existing DB.

**Definition of success:** fully honest, tested, secure Party-owned Contacts provider ready for the upcoming CRM dependency, not maximum number of features or a ceremonial 100%-done declaration. Start now on independent safe work.
