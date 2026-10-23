# Joint acceptance: evidence gate and agent handoff

**The goal is finite closure, not perfection theatre.** Both agents must label claims `PASS / FAIL / BLOCKED / NOT RUN / DEFERRED`, identify test type (`mocked`, `HTTP`, `DB`, `browser`), versions+DB and evidence pointers.

## Handoff protocol (DO NOT BLOCK INDEPENDENT WORK)
1. Codex pins: backend branch+worktree revision/diff manifest; binary build timestamp/hash; API host URL; provider + **effective exact DB**; scoped migrations; auth fixture access method (secure local, no plaintext); Tenant A/B roles and quotas; endpoints/DTO contracts and fresh tests. Emits `BACKEND_READY_FOR_C1_REAL_BROWSER` only after health and two logins actually work.
2. Antigravity meanwhile repairs frontend architecture/product gaps. Once backend ready, verify matching test environment and run unmocked real browser journeys. Backend defects are assigned back to Codex with captured sanitized status+errorCode, exact request shape and reproducer. Fix and rerun affected test, not whole Odoo research.
3. Single joint signoff table reconciles different databases/binaries and contradictory reports. If C1 passes, CRM P0-A work can be authorized subject to signed CRM decisions; C2 continues as product release. No automatic commit, merge or PR.

## C1 mandatory gate
| Gate | Required fresh proof | Fail if |
|---|---|---|
| C1-01 identity | typed Person/Org create+read, Unicode, exactly one subtype, immutable IDs/types, quota+rollback | root-only created by approved new caller, data loss |
| C1-02 API ID policy | encrypted wire IDs+FKs, approved decrypt boundary, tenant-safe resolution; explicit business IDs | raw Guid leak or subtype ID stored as canonical Party ID |
| C1-03 ContactPoint | real phone/email 201 + profile/detail/readback after refresh, same-key retry, valid/invalid permissions | recovery banner treated as success when nothing persisted |
| C1-04 Security | Tenant B authorized cross-read -> 404, denied permission -> 403, tenant context, FLS fields, feature/quota 422 | 403 used as substitute for a cross-tenant 404 test without correct permissions |
| C1-05 Lookup/Picker | authorized tenant-scoped safe name lookup, correct IDs, create/select, keyboard/race state | contact values leak, generic root created |
| C1-06 Legacy | all known first-party callers inspected/cut over or objectively managed with compatibility window; external usage review | uncontrolled generic root-only path still promoted to new clients |
| C1-07 Architecture | project rules verified source-by-source; CLI plus build/tests; correct layer boundaries and module ownership | data/domain rules in UI or FE agent modifying backend unreviewed |
| C1-08 Real product | complete user's create→search→read→edit/contact→select path; dark theme, responsive, RTL, accessibility | mock-only or screenshots of loading states counted as functional proof |
| C1-09 Deployment | local Postgres migration, provider claims scoped, auth fixture secure, secret hygiene, reproducible test commands | claims all-provider parity from generated snapshots |
| C1-10 Consumption | CRM stores governed logical Party reference, no shadow Party truth, key-rotation/lookup policy defined, legacy compatibility risk recorded | vague "store encrypted token as FK forever" |

**C1 overall = GO only if mandatory P0/P1 checks pass**. Non-applicable features require reason and evidence. Full unrelated backend test failures are inventoried/owned; if they affect the tested code, block. SQL Server/Oracle runtime can be `NOT RUN` only if explicitly excluded from the initial deployment/acceptance claim.

## C2 product experience acceptance
Owner/user decides a finite matrix (must provide clear recommendation): 
1. Company+Person affiliation, representative UX and domain ownership;
2. normalized privacy-safe contact search+ambiguity review;
3. addresses/purposes;
4. tags, grouping, saved filters;
5. import/export wizard and field governance;
6. activity/work management integration;
7. duplicate review/merge safety;
8. hierarchy/map/industry taxonomy only when necessary.
For each: consumer, value, scope, owner module, permissions/privacy, backend contract, FE screens, E2E, release (`C2-now`, `CRM-owned`, `later`). No silent blanket defer, but do not block C1 on all.

## Final output format — one page max plus evidence annex
```
CURRENT SOURCE/BRANCHES: ...
C1: GO | NO-GO; exact blocking P0/P1 = ...
C2: COMPLETE | IN PROGRESS; included = ...; deferred decisions = ...
CRM M1: GO TO IMPLEMENT | NOT YET; signing choices required = ...
BACKEND IMPLEMENTED this run: ...
FRONTEND IMPLEMENTED this run: ...
REAL TESTS (exact DB/API/build): ...
NOT RUN / FAILED / RISK: ...
LEGACY + PROVIDER + ID REFERENCE STATUS: ...
OWNER ACTIONS (at most 3): ...
NEXT EXECUTABLE SLICE (not another audit): ...
```
