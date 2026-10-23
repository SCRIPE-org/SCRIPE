# How to run Codex / reviewer / frontend without corrupting a common codebase

Keep a single accountable assignee per mutable root (`SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE` gitlinks). Each agent gets a feature branch or isolated worktree; no shared unstaged file edits, force push, branch reset or auto-merge. The parent monorepo pin is integration metadata: only integration owner modifies it after child PR's CI and review.

**Agent A / Backend Codex:** implement `11_AGENTS/CODEX_BACKEND_PARTY_SLICE_01.md`. Can modify only backend PartyKernel and direct host/tests/migration integration. No CRM or frontend writes. Produce PR diff and test evidence.

**Agent B / Frontend repair:** implement `11_AGENTS/FRONTEND_PR57_CI_REPAIR.md`. Can modify only Frontend branch belonging to PR #57 and required focused tests. No Party UI redesign yet. CI green before merge.

**Agent C / CRM analyst (read-only):** execute `11_AGENTS/CRM_SPEC_BOUNDARY_AND_LEGACY_AUDIT.md`. Deliver source-linked machine-readable inventory, field mappings, 2-4 micro-ADRs for approval, no code.

**Agent D / independent reviewer:** execute `11_AGENTS/SECURITY_ARCHITECTURE_REVIEW.md` against each proposed PR, never act as its author. Fail closed on tenant break, migration loss, information leaks or unverifiable test claims.

### Strict handoff result format

- HEAD SHA(s) and branch, exact changed files.
- AS-BUILT discoveries vs approved decisions vs newly proposed choices.
- API contract and migrations generated; impacted callers.
- Commands run, exit codes, build/test results, DB providers executed and skipped.
- Negative tenant/security/concurrency/rollback cases, logs with private data redacted.
- Defects, remaining blockers, rollback approach, exact owner signoff required.
- Pack changes made: location + source permalink + updated evidence level.

No agent may invent admin permission just to permit integration, treat `TenantId=null` as HQ, create a second CRM to shortcut security, or define a new DB provider source of truth without approval.
