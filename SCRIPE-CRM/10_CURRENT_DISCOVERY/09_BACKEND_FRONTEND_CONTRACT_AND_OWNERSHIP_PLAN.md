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

## Contract freeze review matrix

These are open review questions, not accepted API definitions. Current source and backend SHA are recorded in [02](02_CURRENT_ARCHITECTURE_AS_BUILT.md) and [06](06_PARTYKERNEL_AND_SHARED_FOUNDATIONS_READINESS.md); existing signatures and proposed CRM contracts must be versioned separately.

| Boundary | Existing evidence | Decisions and minimum evidence before C1 |
|---|---|---|
| CRM → Party | `Core.Application/Abstractions/IPartyReader.cs` and `PartyKernel.Infrastructure/CrossModule/PartyReader.cs` expose a minimal tenant-scoped summary. Party picker/profile paths enforce additional field controls. | Agree permitted fields, caller/purpose, identifier encoding, masked/foreign/not-found behavior, bounded candidate search, ambiguity and truncation. Approve a Party-owned person–organization relationship and run CRM-specific tenant/FLS acceptance. Do not substitute the summary reader for that approval. |
| CRM → WorkManagement | Work item ownership and existence checks are implemented in `CreateWorkItemCommandHandler.cs`. | Define CRM owner type/ID registration, delegated authority, task visibility, durable retry identity and failure behavior; demonstrate one follow-up on replay and deny access to unauthorized linked records. |
| CRM → Communication | Existing message delivery, attempts and retry infrastructure are described in [06](06_PARTYKERNEL_AND_SHARED_FOUNDATIONS_READINESS.md). | Define consent, initiating permission, recipient protection, canonical delivery status, correlation and uncertain-send reconciliation; test duplicate delivery, failure, and hidden-record cases. |
| CRM → platform fulfillment | Legacy `ConvertLeadToTenantCommandHandler.cs` calls `ITenantProvisioner` under the existing conversion operation. | Specify distinct authorization, approved request/result ownership, correlation/idempotency and compensation. Test that Won alone does not provision and expansion never creates a second tenant. Preserve legacy operations until an independently approved cutover. |
| CRM API → frontend | CRM routes and DTOs do not exist as verified contracts. Existing frontend submodules use mapped domain entities, repositories, services and shared API client. | Freeze source/version, samples, validation and localized safe errors, scope and permission semantics, pagination, concurrency and replay behavior. Both implementers approve fixtures; run actual HTTP contract tests and real API UI flows, including denied, stale and network-failure states. |

For the proposed first slice, the historical `732 → 733` blocker remains in force until live Jira and owners resolve it, even if a reduced intake design could technically avoid a Party call. Contract freeze is not implementation authorization.
