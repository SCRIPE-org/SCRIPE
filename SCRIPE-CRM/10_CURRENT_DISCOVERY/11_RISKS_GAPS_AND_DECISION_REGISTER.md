# Risks, gaps and decision register

| ID | Status | Evidence / required resolution |
|---|---|---|
| R1 | BLOCKED | Six RC2 signoffs pending in available source; live decisions not verified. Owner must approve, reject or amend each. See product reconciliation. |
| R2 | BLOCKED | SCRIPE Atlassian site not granted to connector; only MMC is available. Reconnect correct site and review current backlog, version, blockers and decisions. |
| R3 | READY WITH CONDITIONS | Party has implemented tenant identity operations, but CRM-specific person–organization relationship, safe field exposure and database-backed acceptance are not established. See Party assessment. |
| R4 | BLOCKED | Entitlements has an explicit provisioning conversion action, but other status handlers can set Converted without a tenant. Never infer provisioning from status alone. Legacy removal or dual writers could lose history or duplicate provisioning. Approve ownership and single-writer cutover, reconcile tenant references and authoritative provisioning evidence, and rehearse rollback first. |
| R5 | READY WITH CONDITIONS | BaseDbContext `IncludeOutboxInMigrations` defaults false while AGENTS requires module migration ownership. Resolve with platform owner against current migration/initializer behavior for each provider; do not assume configuration. |
| R6 | NOT VERIFIED | Figma metadata confirms screens and state frames; prototype link behavior, accessibility, full RTL, light theme and business logic require actual testing. Multi-pipeline and forecast concepts are not product signoff. |
| R7 | NOT VERIFIED | Provider migration drift, live data volumes and all external consumers; no production/database inspection performed. |
| R8 | BLOCKED | Cross-module API, permission and error contracts, idempotency, record access and ownership require freeze before implementation. |
| R9 | NOT VERIFIED | Build and test results must be read from [goal status](00_GOAL_STATUS.md); compilation alone is not acceptance. |
| R10 | READY WITH CONDITIONS | `.agents/rules/backend-architecture.md` says handlers may throw domain exceptions; root `AGENTS.md` explicitly prohibits business-control exceptions and requires Result. Follow the higher-priority repository constitution for expected business errors; ask the platform owner to reconcile the stale rule. |

Proposed decisions are provisional; neither this file nor an old snapshot is an owner-approved ADR. Escalate conflicts to the named domain owners and preserve evidence of resulting approval in the canonical decision ledger through its normal governed process.
