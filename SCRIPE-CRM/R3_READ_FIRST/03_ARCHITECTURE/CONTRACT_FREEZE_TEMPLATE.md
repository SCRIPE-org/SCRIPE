# C1 Contract Freeze — agent-filled template (NOT ACTUAL CURRENT API)

This is a **template**; names, URLs, EF details, schema keys, status codes must be verified from current local source, AGENTS.md and Party runtime. Freeze requires Codex+Antigravity signoff.

| Contract | Backend owner/current symbol/file@SHA | Frontend consumer/files | Tenant/record ACL | Request/response schema | Errors & retry | Tests / approval |
|---|---|---|---|---|---|---|
| Party candidate/summary read | TBD | TBD | purpose / mask / scope | TBD | 401/403/404 TBD | P1 tests |
| Party atomic Person/Organization create | TBD | TBD | create/PII permissions | TBD | 409/422 TBD | DB transactions |
| Lead Create/Search/Detail/Edit | TBD | TBD | tenant+owner/team | TBD | idempotency/409/422 | BE+FE |
| Qualification/Party Link | TBD | TBD | target scoped both sides | TBD | ambiguous/no match/409 | BE+E2E |
| Opportunity Create/Stage/Close | TBD | TBD | stage/close permissions | TBD | 409/422 + expectedVersion | BE+E2E |
| Pipeline Configure (if signed) | TBD | TBD | tenant CRM admin | TBD | referenced stage changes | BE+FE |
| Task & Communication Integration | TBD | TBD | own-module ACL | TBD | outbox/replay | service contract |
| HQ Typed Fulfillment | TBD | TBD | HQ + independent auth | TBD | idempotency/correlation | cross-module test |
| Reporting | TBD | TBD | row-filter first | currency/stage semantics | no PII leak | ACL aggregate tests |

For each contract supply **real actual**: typed code symbol; route/version; sample valid and invalid requests; DTO schema with nullable/required; tenancy source; permission constants; error codes and 403/404 non-enumeration semantics; RowVersion/concurrency; identifier/provenance; outbox/timeout/replay; generated frontend client alignment; integration tests actual command/result; English/Arabic user-safe errors; rollback/backfill compatibility.

**Status progression:** DISCOVERED → NEEDS_OWNER_DECISION → REVIEWED_BE/FE → APPROVED_C1 → IMPLEMENTATION_READY. Do not skip into IMPLEMENTED from a design image.
