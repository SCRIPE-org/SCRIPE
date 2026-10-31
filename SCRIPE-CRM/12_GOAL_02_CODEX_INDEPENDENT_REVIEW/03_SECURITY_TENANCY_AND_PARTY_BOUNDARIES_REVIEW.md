# Security, Tenancy, and Party Boundaries Review

This is a source-based design review. It does not claim a proven exploit in current CRM code; no CRM implementation exists in the checked-out modules.

## Tenant and soft-delete enforcement

`BaseDbContext.ApplyTenantFilters` is an explicit helper derived contexts must call (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:349-378`). It scopes platform context to `TenantId == null` and tenant context to that tenant (`:451-483`). This is not automatic evidence that a future `CrmDbContext` will be safe. Additionally, `BaseDbContext.cs:151` says global `IsDeleted` filters are intentionally not applied there. Repository-level predicates and direct DbSet queries therefore need separate inspection.

**CRM acceptance tests should prove:**

- Every CRM aggregate/table with TenantId has the tenant filter composed; tenant A cannot read or mutate tenant B rows, including when the caller supplies a foreign encrypted ID.
- Soft-deleted rows are excluded on direct list/detail/count/export paths and cannot be revived or overwritten by ordinary update.
- Object ACL is applied before count, pagination, aggregation, dashboard metrics, exports and Party bulk resolution. Denied rows do not change totals or reveal existence.
- System administrators without explicit tenant context see platform rows only; authorized drill-down is explicit and audited.
- Optimistic concurrency uses `RowVersion`; concurrent stage/close updates have deterministic `409` behavior and audit events.
- Export is independently permissioned, bounded, purpose logged and tenant-scoped as RC2 §B requires (`CRM_P0_DECISION_PACKAGE_RC2.md:52`).

These are required acceptance cases, not current failures.

## Protected permission short-circuit

`PermissionAuthorizationHandler` succeeds early when `GetIsSystemProtectedAdminAsync` returns true (`Core.Application/Authorization/PermissionAuthorizationHandler.cs:55-61`); otherwise it checks grants and PlatformOnly codes (`:63-88`). Identity call-site evidence defines protected system admin with `admin.IsProtected && admin.IsSuperAdmin && admin.TenantId == null` (`Identity.Infrastructure/Services/AdminSecurityService.cs:41`). The R1 classification as an intentional policy requiring regression tests is plausible. That call site alone is not a complete proof of all cache/claim/tenant-context paths.

Before any Core change, test actual combinations: tenant admin with stale PlatformOnly grant; protected super-admin with no context; protected super-admin after selecting a tenant context; revoked grants with cache refresh; non-protected platform admin; and endpoint-level authorization against tenant resources. Require an explicit owner-approved regression plan before changing shared Core behavior.

## Party reader and FLS

`PartyReader.GetByIdAsync` loads by ID and checks `party.TenantId == tenantId`, returning `PartySummary(Id,TenantId,DisplayName)` (`PartyKernel.Infrastructure/CrossModule/PartyReader.cs:25-36`). This is useful bounded existence/tenant validation; it is not a purpose- or actor-scoped CRM projection. Do not label it an exploit absent a user-facing path that leaks restricted fields.

Proposed `ICrmPartyReadService` should accept trusted actor and purpose context (not caller-supplied authority), enforce Party permissions and `IRestrictedFieldsResolver`, and return explicit field masks. For foreign-tenant IDs, return the same opaque not-found response as absent IDs. Candidate search must be bounded and normalize only approved searchable attributes. Never return match confidence or contact facts if FLS disallows those fields.

## Party writes and partial failure

Current transaction boundaries are smaller than the R1 prose implies:

1. Person creation saves Party, PartyPerson and optional Person receipt in one PartyKernel UoW (`CreatePersonCommandHandler.cs:91-129`).
2. Organization creation saves Party, PartyOrganization and optional Organization receipt in one UoW (`CreateOrganizationCommandHandler.cs:90-126`).
3. ContactPoint uses its own command, optional receipt and save (`CreateContactPointCommandHandler.cs:40-114`).
4. PartyRelationship validates same-tenant endpoints, then saves separately; no idempotency receipt is shown (`CreatePartyRelationshipCommandHandler.cs:37-97`).

Therefore “Party + profile + contact + relationship + receipt is atomic” is **rejected** as a current-source claim. A future `ICrmPartyWriteFacade` is `PROPOSED`. It must call PartyKernel-owned commands only; CRM must not reference PartyKernel Infrastructure/DbContext, write Party tables, or open a transaction spanning `PartyKernelDbContext` and `CrmDbContext`. The separation is required for single-DB/multi-DB portability.

### Required crash/retry/orphan handling

- Use a tenant-scoped caller operation key and request hash for each independently repeatable Party operation. Same key/same request returns the durable result; same key/different request conflicts.
- Persist the returned Party IDs and operation correlation in CRM. Retry CRM commit without recreating or silently merging a Party.
- If Party commit succeeds and CRM commit fails, record/recover a pending operation (or make retry discoverable from a durable receipt). Provide a bounded reconciliation job/report for unreferenced operation-created Parties; never automatically delete canonical Party data.
- If Party, ContactPoint or Relationship is a multi-command workflow, persist state and receipts per step, with explicit compensation/manual review. Do not assume a distributed transaction.
- Verify crash between each commit, duplicate request, timeout after successful commit, quota race, and retry after response loss using disposable relational tests.

## Audit, outbox/inbox, and idempotency

RC2 requires audit/history, concurrency, tenant-scoped keys and durable fulfillment requests (`CRM_P0_DECISION_PACKAGE_RC2.md:99-111`). Future CRM writes need audit actor/tenant, change reason for exceptional stage moves, and append-only outcome history. Cross-module events should use the approved outbox pattern and per-receiver idempotency. Do not assume generation/registration is enabled in a module until the current shared-foundations rule and accepted ADR are checked.

Won must not provision a tenant. RC2 distinguishes CRM Won from five typed HQ fulfillment outcomes and downstream owners (`CRM_P0_DECISION_PACKAGE_RC2.md:54-68,199-200`). CRM records durable intent and correlation; Control Plane/Entitlements/Delivery own execution facts.

## No confirmed exploit finding

No CRM route/entity/query exists in the current code to demonstrate cross-tenant exposure, existence enumeration, FLS bypass, export leakage or unsafe CRM mutation. Record these as **required tests and design constraints**, not vulnerabilities. Do not widen the task to general Core changes.
