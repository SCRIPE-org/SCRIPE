# Code ↔ UX Agent Handoff Contract (Use these templates, do not duplicate effort)

## Timing / communication

- Parallel execution starts **now**, without waiting on the other agent. No need for agent-to-agent messaging infrastructure: the owner can upload or paste the relevant report to the other agent.
- **Codex early output:** `PARTY_BACKEND_CONTRACTS_VERIFIED.md` as soon as verified from code, before it finishes every P1 bug.
- **Antigravity early output:** `ODOO_VERIFIED_CAPABILITIES.md` + screenshot index and minimal `FRONTEND_API_GAP_REQUESTS.md` after live browser audit, before final visual polish.
- Each owns edits to its assigned repo. Receiving a report grants *read-only* context, not permission to edit cross-repo files.
- When a needed backend contract is missing, Antigravity can implement truthful blocked UI state while Codex works independently. No placeholders claiming a mutation succeeded.
- The Shared Foundations track remains separate; do not copy its uncommitted files, invent merge resolution, or build equivalent generic services.

## Template A — Codex exports verified API contract

```markdown
# PARTY_BACKEND_CONTRACTS_VERIFIED
Checked branch/HEAD/worktree scope: [read-only evidence]
Checked date/environment: [date, module]

| Capability | METHOD + actual route | Request DTO | Response DTO | Auth/permissions | Feature/quota | Errors/status | Safe field policy | Evidence path:line | Implemented/tested/gap |
|---|---|---|---|---|---|---|---|---|---|
| Person typed create | | | | | | | | | |
| Organization typed create | | | | | | | | | |
| Canonical profile | | | | | | | | | |
| Directory / safe lookup | | | | | | | | | |
| ContactPoint read/write | | | | | | | | | |
| Relationship/representative link | | | | | | | | | |
| Person/Org update | | | | | | | | | |

- Which identifier is safe for clients to store/reference?
- How does Person idempotency work? Is Organization replay durable?
- What supports name/phone/email search today vs just proposed?
- Which keys/rules exist in providers/seeders? Which are configured per tenant?
- Known legacy root-only endpoint consumers, raw ID/FLS caveats, schema approval requests.
```

## Template B — Antigravity exports verified Odoo findings

```markdown
# ODOO_VERIFIED_CAPABILITIES
Runbot URL/build/version: [if verified]
Access result: LIVE_VERIFIED / PARTIAL / BLOCKED
Captured date/viewport: ...

| Feature + user journey | Odoo status (LIVE_VERIFIED/DOCUMENTED/BLOCKED) | Odoo screenshot+step | SCRIPE source/runtime status | Core launch priority | UX insight | Backend dependency |
|---|---|---|---|---|---|---|
| Directory list/cards | | | | | | |
| Person/company form | | | | | | |
| Organization relationships | | | | | | |
| Addresses | | | | | | |
| CRM link-existing/create-new | | | | | | |
| Search/disambiguation | | | | | | |
| Duplicates/merge | | | | | | |

- Accessibility/focus/mobile pain with evidence, not just preference.
- Explicitly separate Odoo official documentation from the logged-in demo.
- Explicitly disclose inaccessible modules/login failures and missing screenshots.
```

## Template C — Antigravity requests one backend gap

```markdown
# FRONTEND_API_GAP_REQUESTS
Request ID: CONTACTS-BE-###
User scenario / business failure: ...
Why essential for initial CRM dependency, not later: ...
Verified existing route(s)/DTO(s): ...
Proposed minimal Party-specific behavior (not global framework): ...
Expected safe response fields/role/tenant/FLS rule: ...
Pagination/search/idempotency requirement: ...
Known schema migration/new index required? YES/NO/UNKNOWN
Cross-module changes needed? SHOULD BE NONE — otherwise escalate
Frontend fallback until done: ...
Priority: BLOCKER / CONDITIONAL / DEFERRED
Evidence screenshots/tests: ...
```

## Template D — final joint gate

```markdown
# CONTACTS_TO_CRM_FINAL_GO_NO_GO
Owner review date: ...
Evidence context: real backend API + DB / isolated relational / mocked / screenshots

| Gate CT-01...CT-09 | Codex proof | Antigravity proof | Status | Unresolved issue | Owner decision required |
|---|---|---|---|---|---|
...
Decision: GO / CONDITIONAL FOR CRM DESIGN ONLY / NO-GO
Strict note: No real API+persisted DB evidence exists unless separately approved and run.
Files and exact local revisions verified: ...
No Git remote/commit or shared DB changes: ...
```

## Coordination triggers (only these should pause affected subtask)

1. Same file/worktree is actively being edited by another agent.
2. A change would break existing API, data, persisted schema, permissions, features, quotas, routes or external callers.
3. New migration/schema or writing to any existing/shared database required.
4. A security/privacy invariant conflicts with required UX (e.g., request to expose raw IDs/DOB on picker).
5. Missing/shared generic platform dependency whose contracts are not published. Continue other safe work.

## Source precedence

Current checked code and actual safe execution > accepted ADR/current owner decisions > latest agent reports > old handoff recommendations > visual concept mockups > Odoo documented patterns. Older product references inform desired scope but never prove code existence.
