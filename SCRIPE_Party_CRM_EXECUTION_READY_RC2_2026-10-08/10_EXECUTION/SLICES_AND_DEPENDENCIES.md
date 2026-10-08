# Sliced enterprise execution board — Party → CRM, one accepted PR at a time

**WIP cap: one writer per module; no feature claiming done without test evidence.** Use branch-per-slice, one atomic PR per independently testable outcome. Work below is a task plan, not a claim tasks are implemented.

| Order | Work | Owner / Repository | Real deliverable | Preconditions / hard gate |
|---|---|---|---|---|
| 0A | Git + CI baseline | Integration owner / SCRIPE + both submodules | SHA ledger, clean worktree, exact tech versions, CI status, known-failing jobs | Before using monorepo HEAD as stable integration |
| 0B | Frontend PR #57 CI recovery | Frontend agent / Frontend PR branch | TS2345/TS2352 fixed without casts/any, UI/lint/tests pass, PR blast-radius review | Before merge to Frontend main and pin update |
| 1 | Party atomic creation and immutable identity | **Codex Backend** / Backend feature branch | new reliable create paths + no Type mutation + stable subtype PartyId + tests + safe migrational plan | ADR-002, zero broken current callers |
| 1.5 | Party data profiling, backfill policy | Data-quality agent / read-only DB clone | per-tenant orphan/name/duplicate/reference counts, redacted | No production data dump; DB clone under authorized access |
| 2 | Party contact facts and protected identity resolution | Backend agent / Backend | secure contacts, normalized query/search and duplicate suggestions with policy | Contact/PII/uniqueness micro-ADR approved |
| 3 | Party directory profile UI | Frontend agent / Frontend main AFTER PR #57 | Person + Organization creation/edit + search picker; no raw PartyId text fields | Backend slice 1/2 API contracts green; AR RTL and permissions verified |
| 4A | CRM core domain decision | CRM architect / read-only | concise approved objects/stages/permissions/owner model / ERD freeze | Product founder decision (micro-ADR), no arbitrary scaffolding |
| 4B | Legacy lead migration design | Migration specialist / read-only | source→target exact field map, contacts, activities, communications, conversion mapping | No new CRM write; no public form cutover |
| 5 | CRM base module + tenant-scoped lead intake | Backend CRM agent | module Domain/App/Infra, CRUD/facts, input dedup + audit, Core read contracts | 4A approved, Party API secured, three provider migrations |
| 6 | Accounts/Contacts ↔ Party | Backend CRM agent | no canonical identity duplication; temporal links; rights tests | Party identity search/read contract green |
| 7 | Opportunities/pipelines/activities | Backend CRM + UI agent sequenced | won/lost stages, assignment, tasks, communication logging, read model | stage/permission decision gate |
| 8 | SCRIPE HQ internal tenant seed/config | Platform admin ops agent | auditable dedicated tenant config, non-privileged module access | ADR-001, sandbox first, no open backdoor |
| 9 | Contact Sales dual-route + safe migration | Integration/migration agents | contact sales flows into HQ CRM, history checksum, dual write or controlled cutover as approved | CRM ready + replay/failure/reconciliation tests |
| 10 | Fulfillment handoff | Entitlements + CRM agent | new Tenant vs existing upgrade vs bespoke service, idempotent authenticated request/outbox/saga | separate Control Plane security, proven compensations/replay |
| 11 | CRM workspace EN/AR + RTL E2E | Frontend CRM agent | list/detail, global search, action and bulk flows, party pickers | Backend acceptance, nonleaky UX |
| 12 | End-to-end hardening, rollout | QA + DBA + Security + Product | signed acceptance matrix, 3-provider migrations, canary+rollback docs | All P0 gates passed |

## Parallelism without collision

- **Start now**: Codex writes Party Backend slice #1. Independent agent makes frontend PR #57 green (isolated branch). Third agent audits legacy CRM and drafts micro-ADR **read-only**. Documentation/indexing agent updates source pack **read-only**.
- Do not run another writing agent on Party backend while Codex is editing. Do not change Entitlements lead behavior as part of Party PR.
- Party Backend PR gate may be accepted before entire future CRM suite is documented. CRM scaffolding must wait for object/security ADR, not the unrelated Venue/Finance/HRMS refactor.

## Deadline-free completion checklist per slice

- Risk-based incremental migrations, rollback intent, blast radius, strict DTOs and authorization; negative tenant/PII tests.
- Build + targeted tests + whole affected solution regression, provider checks, review, deployment readiness.
- Update Source Pack `AS_BUILT_CODE` entries to new commit SHA and mark `VERIFIED_RUNTIME` only with evidence.
- Never change a Done status merely because a PR was opened.
