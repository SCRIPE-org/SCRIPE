# SCRIPE Venue & Academy Root-Cause Report

**Scope.** TestSprite Venue/Academy findings V-1..V-6, A-1..A-3 and QA-01. Evidence was gathered from the source tree, focused unit/persistence tests, and the requested CLI probes. No API acceptance claim is made where Docker/PostgreSQL was unavailable.

## Executive conclusion

The defects split into three classes: (1) real lifecycle/concurrency/UI defects fixed in code; (2) configuration or expected fail-closed security behavior misread as a product defect; and (3) a test-environment defect that prevented HTTP verification. The changes preserve module boundaries, `Result<T>`, tenant/branch authorization, soft-delete history, and the frontend MVVM/localization rules.

## Findings

| ID | Root cause | Classification | Remediation/evidence |
|---|---|---|---|
| V-1 | Booking transaction path did not exercise a retry-aware execution strategy in the acceptance harness; the production UoW already uses EF execution strategies/savepoints. | Implemented; runtime pending | Retry-aware acceptance contexts plus existing `UnitOfWork.ExecuteInTransactionAsync`; PostgreSQL run blocked by Docker/env. |
| V-2 | Parallel login requests updated a stale tracked identity aggregate and collided on optimistic `RowVersion`. | Fixed and verified at persistence level | Set-based session stamp updates in Admin/User repositories; two stale contexts and token issuance test pass. |
| V-3 | Facility deletion checked orphaned resource profiles instead of active schedulable resources; missing localization key also hid the conflict. | Fixed and verified | Active-resource query, orphan profile archival in the same UoW, localized conflict, lifecycle persistence test and 57 focused Venue tests pass. |
| V-4 | Click-to-book default and fallback options used a hard-coded 30-minute grid and could append an invalid `:30` prefill. | Fixed and verified in frontend tests | Slot-policy-derived increment, timezone-aware alignment, authoritative options only; focused tests pass. |
| V-5 | Venue profile save was disabled before required-field feedback could render; Academy location/season forms did not expose all validation and permission failures. | Fixed and verified in frontend tests | Explicit client/server feedback, permission-aware branch default, EN/AR keys and accessible error regions. |
| V-6 | Resource cards ignored the delete result; confirmation dialogs auto-closed; broad error mapping hid protected-dependency reasons. | Fixed and verified in frontend tests | Re-throw/mapped error flow, `preventAutoClose`, specific mappings, dialog regression test. |
| A-1 | Sports Registry was empty because the canonical taxonomy seeder had not run in the observed environment. | Configuration issue | Seeder is idempotent and owns the 10-sport canonical catalog; execute the authorized `scripe db seed` runbook against the target DB. |
| A-2 | Training Location branch-scope denial was correct fail-closed authorization, but the UI did not explain the required permission. | Expected security behavior; UX fixed | `branches.scope-override` remains authoritative; branch-scope tests pass and UI maps RFC problem details. |
| A-3 | Season create failure was rendered as a silent disabled/failed form instead of actionable field/server feedback. | Fixed and verified | Required/date-order validation and RFC Problem Details mapping; view tests pass. |
| QA-01 | Integration fixture lacked explicit CORS settings and local runtime was unavailable. | Test harness issue; code fixed | Test-only loopback allowlist and credentials settings; negative lookalike-origin test added, runtime blocked by Docker/JWT env. |

## Architectural/security assessment

No cross-module foreign keys, authorization bypass, raw HTTP in view models, inline bilingual literals, or unsafe cascade delete was introduced. Identity updates use set-based writes and regenerate `RowVersion`; venue profile history is retained through soft-delete archival; Academy branch access remains permission-gated.

## Environment limits

Docker Desktop could not start its Linux engine because the host reported insufficient disk space. `scripe health --ready --json` therefore returned `fetch failed`; direct API startup also stopped on missing `Jwt:Secret`. PostgreSQL connection variables were absent. These are verification blockers, not reasons to weaken production checks.

## CLI issue records

```text
SCRIPE CLI Issue Detected
Command: scripe skill find "venue academy"
Observed: unknown command "skill"
Impact: deterministic skill discovery was unavailable; skills were read from the repository skill catalog.
```

```text
SCRIPE CLI Issue Detected
Command: scripe format backend --check
Observed: restore failed, followed by a misleading "unformatted files" result.
Impact: backend format status is not trustworthy until the CLI restore/error propagation is repaired.
```
