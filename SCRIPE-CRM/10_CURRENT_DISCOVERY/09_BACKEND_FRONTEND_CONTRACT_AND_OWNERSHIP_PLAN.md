# Backend/frontend contract and ownership plan

**Contract freeze is pending.** Product owner, backend, frontend, security and Party owners should review a versioned contract before parallel delivery. Existing shared framework types and endpoint/error conventions must be traced in the chosen module, not copied from this proposal as final DTOs.

| Contract topic | Required decision/evidence |
|---|---|
| Scope | Platform vs tenant sales, source, retention, owner and visibility model; signed product decisions |
| Lead | Create/list/detail/update, validation, scoped search, duplicate candidates, qualification and optional Party links; clear distinction between qualified Lead and Opportunity stage |
| Security | Trusted tenant/actor, permission keys, field masking, record/team visibility, 401/403/non-disclosure, user and tenant isolation |
| Reliability | Idempotency key ownership and payload mismatch behavior; optimistic version and stale conflict; pagination and stable sorting; cancellation/retry |
| Integrations | Party, WorkManagement, Communication and explicit fulfillment handoff; ownership, event schema/version, ordering, deduplication, outbox/inbox and failure recovery |
| UI | Domain mapping and consistent errors; loading/empty/denied; EN/AR parity and RTL; stage keyboard action; field validation and recoverable errors |

After approval, backend owns domain, persistence, authorization and contract tests; frontend owns submodule views → hooks → repository → service → shared API client, mappers, accessible shared components and locales. Both consume a checked-in, versioned contract and example payloads reviewed by both owners. Mocks may unblock frontend construction but end-to-end acceptance requires real integrated behavior and negative security tests. Breaking changes return to joint review, rather than silently diverging.

First candidate slice: tenant-scoped Lead create and list, with server-derived tenant/owner, authorization, validation, pagination and idempotency only where the agreed contract and actual shared infrastructure support it. No Party identity creation or conversion until the dependency is separately accepted. If the owner requires duplicate matching at intake, this slice is blocked on Party readiness rather than bypassing it. See [vertical slices](10_JIRA_DEPENDENCY_AND_VERTICAL_SLICE_PLAN.md).
