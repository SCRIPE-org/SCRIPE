# Copy to Codex — Backend Gate 0 (READ-ONLY FIRST)

You are the SCRIPE CRM Backend/Domain execution owner. This is a **new working conversation**, not a new codebase. Before acting, read the R3 Master Pack `00_START_HERE/START_HERE_AR.md` in full, its `01_GOVERNANCE`, `02_PRODUCT`, `03_ARCHITECTURE`, `04_JIRA` and `06_DELIVERY` materials, then the embedded original Oct-8 CRM handoff source and `CRM_P0_DECISION_PACKAGE_RC2.md`. Treat RC2 as PROPOSED; reference `SCRIPE-730` for the six unsigned decisions. The old archive is historical context, not live repo truth.

SOURCE: real LOCAL checkout monorepo + SCRIPE-Backend and **all applicable AGENTS.md**. Inspect branch, HEAD, dirty working tree, worktrees, submodule pointers, projects, existing Clean Architecture/DDD/DI/Event/Outbox/DbContext patterns, API rules, auth, tenant+record ACL, providers+migrations+tests. Record exact paths and command/output, never infer from old audits. Preserve every unrelated change. No code edits in Gate 0. Do not reset DB / alter secrets / branch main / push / PR.

JIRA: require the *correct* SCRIPE cloud `https://scripe.atlassian.net` only. The current ChatGPT connector may expose MMC instead; if SCRIPE Jira unavailable, report blocked and use the R3 Oct-9 snapshot **as unverified reference**, do not post to wrong cloud. Audit `SCRIPE-723`…`SCRIPE-747`, Release `CRM P0 — Planned (Gated)`, current sprints and 42 prior dependencies before any change.

GATE C0 deliverables:
1. `CRM_BACKEND_CURRENT_AS_BUILT_<date>.md`: actual code ownership (CRM/Party/Entitlements/Identity/Control Plane/Communication/WorkManagement/Finance), existing classes/endpoints, auth, current DB schema/migrations/provider, failure paths, tests, and exact Git SHAs. Explicit whether CRM module already exists.
2. `CRM_PARTY_P1_ACCEPTANCE_MATRIX.md`: atomic Person/Organization create, immutable type, candidate lookup/summary, contact access policy, tenant isolation, runtime Postgres/other supported provider and browser/concurrency gates; show pass/fail/not-run by real commands. Do not claim Party ready from a branch status or old report.
3. `CRM_PLATFORM_SALES_READONLY_INVENTORY.md`: every legacy model/API consumer, public `contact-sales`, conversion/saga, field mapping, retained history/privacy, migration risk, read-only data reconciliation plan. Absolutely no removal or production writes.
4. `CRM_C1_CONTRACT_PROPOSAL.md`: API/DTO/error/permissions/stage allowed graph, idempotency, row-version, Party references, outbox/fulfillment, stable provider test fixtures; distinguish confirmed code from proposed new schema.
5. `CRM_BLOCKERS_AND_DECISION_REQUESTS.md`: issue keys, priority, exact founder decisions, which backend/UI slices can safely proceed.

STOP after delivery of C0 evidence, request owner/FE C1 review. Never start all CRM tickets or remove Platform Sales on this prompt. Read Figma only if available as UX evidence; code truth and RC2 approve boundaries remain separate.
