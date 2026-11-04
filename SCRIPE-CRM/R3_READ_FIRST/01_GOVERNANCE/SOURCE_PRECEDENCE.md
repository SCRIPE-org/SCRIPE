# Source of Truth / Precedence / Conflict Handling

The recovered `SOURCE_OF_TRUTH_GOVERNANCE.md` governs. Keep product/architectural intent, current implementation, and execution state distinct.

1. Current repository checked-out branch, `AGENTS.md`, tests, migrations, runtime behavior, and provider-specific verification govern **what exists**; record HEAD, branch, dirty state and environment. Code does not unilaterally redefine product intent.
2. Signed owner ADR/RC2 decisions govern **approved P0 business rules**; unsigned Oct-8 `CRM_P0_DECISION_PACKAGE_RC2.md` remains a *proposal*.
3. Existing SCRIPE architecture module boundaries and current token/component contracts govern implementation patterns; *never fabricate new shared abstractions for convenience*.
4. Current Figma file inspected via MCP governs *design intent*, never implementation authority for advanced unapproved features (e.g. multiple pipelines, forecasting, custom fields in P0).
5. Jira issues track planning/work/evidence and must not silently override a signed decision. Old snapshots show planning at Oct-9 only.
6. Historical `MASTER_PRD`, `MASTER_ARD`, SCRIPE blueprints, July strategy/brand, docs.zip, visual references are source/reference only; stale as-built statements never override current source.

**How to resolve:** list the conflict, exact source/file/commit/date, domain owner, owner decision required, proposed safe temporary behavior, change-control and test impact; do not silently decide between documents. If tool/connector unavailable label UNVERIFIED and leave task BLOCKED.

**No hidden destructive action:** never reset/drop DB, auto-delete legacy records, delete branches/worktrees, change auth/entitlements/Party master semantics, alter deployment/env secrets, run production migrations, push/PR/merge without specific user authorization.
