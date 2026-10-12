# Codex — PARTY BACKEND CORRECTIVE CLOSURE (not a new audit)

You are resuming existing uncommitted local PartyKernel backend work on the current branch. Read `00_READ_FIRST_AR.md`, `03_SCREENSHOT_QA_FINDINGS.md`, `04_CONTRACT_RECONCILIATION.md`, `05_CRM_GATE.md`, and the previously supplied current backend report + Party docs. Repository and `AGENTS.md` are final implementation evidence. NO git remote, commit, branch operation, DB changes, or cross-module edits. Preserve worktree, all prior P1 and migration files.

## Primary mission
Get the minimum Contacts/Party backend into a **precisely evidenced, CRM-consumable state**, not an inflated feature list. Execute safe source-only changes/test fixes as warranted; do not produce audit-only output.

## Priority order
**B1: Authority/contract reconciliation.** Inspect actual endpoints, DTOs, requirements, versions, response wrappers, error mapping and generated clients. Produce an exact matrix of typed create and typed canonical lookup URLs, paging envelopes, mandatory permissions, profile lookup, idempotency behavior, deployment prerequisite and representative relationship semantics. Name exact code path+test.

**B2: Existing caller risk / root-only creation.** Inspect all reachable uses of legacy `POST /api/v1/Parties` including frontend code read-only if available, but DO NOT modify FE. Cross-check Antigravity claims. Decide whether backend can safely reject all new malformed/untyped creates (likely not yet because compatibility); document measured risk and safe deprecation plan; never silently coerce Person/Org. No destructive mass cleanup.

**B3: Resolve cross-module identifier semantics.** Determine whether encrypted API Party ID is deterministic/rotatable/tenant-bound; what CRM can safely **persist** as a logical Party reference (not cross-module DB FK); how lookup tokens are resolved/authorized on later requests. Do not invent an ID policy without examining existing repo contracts. If uncertainty remains, declare explicit gate.

**B4: Representative/company relationship.** Verify exact persistence/permissions/semantics existing in Party kernel. If proper Party-owned Person↔Organization affiliation types already exist, expose/use the smallest verified contracts and add focused tests. If not, propose a narrowly scoped additive Party relation distinct from Guardian/EmergencyContact and CRM opportunity ownership; do not code schema migrations or broaden role taxonomy without review. The UI cannot claim this is persisted until evidence exists.

**B5: Search boundary.** Existing typed lookup by authorized name is delivered; ensure test coverage on tenant/type/active/deleted/paging/Unicode. Assess whether CRM V1 requires phone/email exact or normalized matching. Do NOT naively scan `ContactPoint.Value` with OR predicates or leak whether restricted values exist via match flags. Respect FLS/permission to search sensitive channels, encrypted/normalized storage, indexing and provider portability. Coordinate generic primitives with parallel Shared Search owner. Implement only if safe within current existing schema and approved ownership; otherwise give concrete contract+tradeoff for approval.

**B6: Verify creation reliability.** Test idempotency replay, changed payload 409, concurrent race, UoW rollback, quota, soft delete, FLS HTTP including legacy Person access, missing tenant, foreign tenant; re-run targeted build/tests and report full-suite non-Party failures separately. Confirm organization receipt migrations exist unchanged for all 3 providers and are NOT APPLIED. Do not modify or apply DB.

## Hand-off to Antigravity
Publish `CONTACTS_BACKEND_CANONICAL_CONTRACTS.md`: exact status (IMPLEMENTED_TESTED / CODE_ONLY / REQUIRES_MIGRATION / BLOCKED), method/path/query, DTO shape, opaque identifier semantics, permissions, feature/quota gates, error codes, retry key lifecycle, supported affiliations, search ability (name vs contact). Link exact source and tests. Send no invented endpoints.

## Done conditions
- Safe fixes made and test results evidenced with command, exit code, failures.
- No cross-module edits, no schema application, no undocumented new feature.
- Every CRM gate in `05_CRM_GATE.md` marked PASS / CONDITIONAL / BLOCKED and grounded; explicitly state why production go/no-go.
- Request owner approval for temporary, isolated provider DB tests (specific provider, commands, data fate) ONLY when genuinely ready; don't run without approval.
