# Source Coverage / Read Status — No Fake 100% Audit

**As-of:** 2026-10-08. **Code change:** none. **Test execution:** none. **Production data:** none.

## Actual material available

- `docs.zip`: 348 archive members, 294 Markdown files, 3,602,556 uncompressed bytes.
- `/mnt/data` top-level Markdown: 39 physical files (not necessarily current or unique).
- Existing long-form materials include `MASTER_PRD.md`, `MASTER_ARD.md`, `SCRIPE_Ultimate_Master_Blueprint.md`, current company identity context, implementation plans, specialized Venue/Academy/Football specs, Party Codex audit, and the two GitHub source trees.
- Existing draft source-of-truth workbench was preserved and extended, **not reset**.

## Coverage levels (truthfully)

| Level | What was actually done | What it does not establish |
|---|---|---|
| Indexed | Archive `docs.zip` members and current main module tree counts | Contents correct; implementation passes |
| Read and contrasted | Selected Party domain/entities/commands/config/controllers, Party list/pickers, HRMS staff, Finance key aggregates, Entitlements CRM legacy, hand-picked docs.zip pages | Whole-codebase or runtime correctness |
| Secondary report read | 2026-10-07 Party Codex static report, wider prior project audits | Current exact branch environment |
| Planned for feature audit | All other controllers/handlers/migrations/backend/frontend/tests with per-file symbol and behavioral evidence | May not be marked `DONE_VERIFIED` yet |

## Branch and test caveats

Previous Codex audit was on `QA/Refactor-Venue` (backend HEAD `7ada4fac...`) and said PartyKernel contents matched backend main at that time; main frontend has subsequently moved to `102d521...`. This pack consistently separates code refs from active local branch evidence. Do not assume local branch deployments match the checked main tree.

## Required staged comprehensive audit

- Stage A: discover code files by module, SHA and path; record source hash/commit, context, owning assembly, Entity/Handler/DTO/controller or UI component.
- Stage B: per-file static behavior: inputs, outputs, entity invariants, side-effects, tenant/security, database, errors, events, dependencies, tests. **One actual reading pass per file**, with changed-since-last-review incremental invalidation.
- Stage C: reconcile same feature through C# API → handler → repository → DbContext/migration → event → frontend API → view/form → permission → test. Stop at any missing link.
- Stage D: build and tests; integration security tests; database provider migration and runtime parity; validate UI journeys; deployed environment and monitoring.
- Stage E: approve target PRD/ARD/ERD and migrate source-of-truth. No supersession until reviewed.

**Minimum completeness reporting:** `files_indexed / files_total`, `files_read / files_total`, `paths_with_evidence / paths_total`, `capabilities_verified / capabilities_discovered`, and per-feature `RUNTIME_VERIFIED` percentage. Never report counts of line-level review without review logs.
