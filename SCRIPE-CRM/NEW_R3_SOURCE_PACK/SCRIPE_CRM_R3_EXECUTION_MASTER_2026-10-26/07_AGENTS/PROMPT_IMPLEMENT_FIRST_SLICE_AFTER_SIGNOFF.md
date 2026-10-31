# Copy to Both Agents — First Implementation Vertical Slice (ONLY after G0 + P1 + C1)

APPROVAL CHECK: founder signed six RC2 options, C0/D1 code/design as-built received, Party gate passed, C1 frozen, correct SCRIPE Jira issues and branches verified, and current Story SCRIPE-733 explicitly moved to implementation-ready. If not all true, STOP with blockers — this prompt is conditional, not blanket authorization.

Implement **SCRIPE-733** end-to-end in CURRENT architecture: Lead secure intake, source/provenance, owner, detail/list/search/pagination, tenant+record ACL, idempotent receipts and audit. Codex owns backend aggregates/handlers/API/tests within existing module conventions; Antigravity implements Figma-aligned Leads UI with token-based shared components and real typed API integration (never mock production data); agree on exact DTO/error/permission tests beforehand. Do not silently take over Party master records or legacy Entitlements platforms.

Acceptance: all validated 2-tenant positive/negative record and field privacy, new buying intents despite same Person, duplicate retry no duplicate Lead, create/edit/assign/search/list and detailed UI states, RTL/English keyboard/mobile, loading/network/retry, server errors, DB-backed integration and actual browser E2E with committed SHA evidence. Update Jira links and open defects only on correct SCRIPE workspace; request explicit Git push/PR permission according to user/branch policy.

Produce a single `CRM_733_DELIVERY_REPORT.md` with test commands/results, screenshot references, files changed, contract version, commit/branch, side effects, unresolved blockers; **do not** proceed automatically to all other stories.
