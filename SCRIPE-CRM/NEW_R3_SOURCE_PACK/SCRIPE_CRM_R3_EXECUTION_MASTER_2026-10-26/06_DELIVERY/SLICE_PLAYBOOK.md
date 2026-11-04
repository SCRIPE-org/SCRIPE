# Parallel Codex + Antigravity Delivery Operating System

## Working agreement
- **Codex** is backend/domain/migrations/contracts/tests owner inside current SCRIPE Backend; **Antigravity** is frontend/design/typed client/responsive/E2E owner; **Founder** approves product, cross-module changes, risky migrations and release. Both inspect current AGENTS.md, repo architecture and existing patterns. No independent incompatible DTOs.
- Start read-only C0 in parallel. Share *single versioned* C1 contracts and fixtures with exact Git SHA+API schema before building. A real current repository may differ materially from 2026-10-08 snapshot.
- Own separate branch/worktree in correct repo; inspect superproject/submodule pointers and base SHA, protect unrelated work. Never create a worktree when conflicting active agent branch/worktree exists without coordination.
- **Vertical-slice method:** Plan accepted story → freeze API & permissions → backend handler/read model/tests → frontend token-based UX with real client → integration+browser acceptance → evidence/defects → reviewer signoff → commit/push/PR only with explicit authorization/branch policy.

## Standard story task breakdown (not hundreds of automatic Jira tasks)
1. Discovery/constraints: baseline evidence, existing primitives and current module ownership.
2. Contract: request/response/errors/ACL/idempotency/row version and test fixtures; BE/FE accepted C1.
3. Backend: existing layered module structure, migration compatibility and event/outbox, negative security tests.
4. Frontend: Figma MCP mapping, reuse components/hooks/services/i18n, real data and all states.
5. Integration/QA: typed mock contract *plus* real API/db test, EN/AR RTL keyboard/mobile, logs/screenshots/traces.
6. Evidence: Jira links to commit SHA, passing tests, visual diff, cross-module and provider tests, open deviations.

## Definition of Ready (for each implementation story)
Founder decision relevant to story approved; Party/other dependencies evidenced; current local branch/AGENTS and owners known; UI approved P0 reconciliation; C1 contract, schema, permissions and test plan reviewed; no ambiguous blocking decision; acceptance accessible; no cross-worktree conflict.

## Definition of Done (not just “UI matches screenshot”)
Verified code + build + targeted & regression tests; correct tenant/record/data ACL on server and client visibility; provider migrations/tested rollback if touched; no direct cross-module DbContext writes or UI component API shortcuts; accessible keyboard/RTL/mobile state; real data flow with error/retry; audited changes and correlation; no mock-data shortcuts; evidence linked on Jira and reviewer approved. On blocked external dependencies, report partial, don't claim Done.

## Code/API hygiene
- Reuse current Clean Architecture/DDD/DI/UnitOfWork/persistence/outbox and frontend module-level services/DI/error/i18n practices *as found*.
- No `main`, `development`, `release`, `Venue`, `Academy`, `Party`, or unrelated branch changes without scoped explicit instruction.
- Preserve security/regression guards incl SuperAdmin/bootstrap, tenant scoping, existing Party, entitlements and accessible UI.
- Do not alter or delete Platform Sales until SCRIPE-741 and 742+743 actual gates and owner cutover approval.

## Pairing / handoff protocol
Daily or at each story boundary: publish `CRM_CONTRACT_CHANGELOG.md` (what changed/why/compatibility); `CRM_STORY_EVIDENCE_<KEY>.md`; each agent identifies unresolved blocker by Jira key and exact user decision. Antigravity may implement shared shell before C1 but may not connect to guessed endpoints.
