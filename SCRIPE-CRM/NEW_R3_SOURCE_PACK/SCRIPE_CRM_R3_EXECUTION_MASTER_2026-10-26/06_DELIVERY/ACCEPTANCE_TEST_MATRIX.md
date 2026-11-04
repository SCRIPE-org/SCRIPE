# Enterprise Acceptance Matrix — Minimal mandatory suites

| Domain | Test cases / hard gate | Evidence |
|---|---|---|
| Tenant/record ACL | owner, same-team, manager with grant, unrelated same-tenant, cross-tenant; CRUD/list/search/page/export/aggregate; field-mask Party; fail closed | DB-backed test + HTTP response samples |
| Party | Person/Organization atomic typed creation and immutability, candidate matching ambiguity, privacy purpose, references not duplicates, concurrency | Party provider and browser acceptance |
| Lead | idempotent web intake/retry, legitimate repeat intent, raw source snapshot/consent, create/edit/assign/paginate, 422 invalid form | backend tests + FE E2E |
| Qualification | Lead status reasons, Party optional link, no silent merge, one-to-many opportunity, conflict/retry history | state tests + E2E |
| Opportunity | direct-vs-converted per signed decision; money code, stage policy by server, 409 race, 403/422 invalid/override, change audit | commands + HTTP + browser drag |
| Closure | Won/Lost typed terminal, required facts, no provisioning side effect, independent fulfillment failure semantics | state/outbox tests |
| Pipeline admin | stable keys, rename/localize labels, referenced-stage retire guard, row versions and tenant admin role | BE+FE tests |
| Activities | append-only timeline, follow-up WorkManagement IDs, retry duplicate prevention, note privacy and timezone | service contract tests |
| Communication | permissioned send, queued vs delivered vs failed true truth, no accidental resend, consent/purpose | service contract + UI |
| HQ/Sales cutover | data counts/statuses/tenant links and checksum, dual-read/single writer, replay/rollback/no orphan history, provisioning auth | signed migration dry-run + runbook |
| Reports | row scope applied before aggregation, currency-safe totals, metric drilldown, no exposure of restricted rows | server aggregate ACL test |
| UX/Accessibility | desktop/tablet/390px, AR RTL/EN, screen-reader/keyboard drag alternative, focus, dark theme contrast, all 401/403/404/409/422/5xx states | screenshots + browser automation + manual accessibility notes |
| Release | CI build current branch, database provider parity, security and cross-module regressions, no unresolved P0 blockers, release owner approval | SCRIPE-747 gated closure |

**Anti-claims:** “2718 tests passed” in an old related branch does not prove today’s P1 acceptance; static RC2 doesn't prove shipping. Check exact current SHAs and suites. Design links are evidence of UX direction, not of implementation.
