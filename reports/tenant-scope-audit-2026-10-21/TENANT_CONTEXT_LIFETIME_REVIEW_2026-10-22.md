# Tenant context lifetime review — 2026-10-22

## Scope and method

This slice traces `DatabaseExtensions` context registrations, `BaseDbContext` tenant predicate capture, the `ICurrentUser` implementation, tenant-context middleware placement and validation, and the specifically relevant middleware/query-filter tests. It does not audit every repository call, every `IgnoreQueryFilters()` use, database-native RLS, or runtime requests. Droprompt was unavailable; this review used repository source and existing tests.

## Findings

### 1. No context-pooling or factory registration found in the traced backend source

`Core.Infrastructure/Database/DatabaseExtensions.cs` registers `AddDatabase<TContext>` with `services.AddDbContext<TContext>` at lines 21–69 and `AddModuleDatabase<TContext>` with `AddDbContext<TContext>` at lines 76–137. Multi-provider registration delegates to `RegisterDerivedDbContext` and registers provider-specific concrete contexts with `AddDbContext` at lines 269–330. The file explicitly records the reason: `BaseDbContext` receives scoped `ICurrentUser`, and pooling resolves constructor parameters from the root provider (lines 39–44 and 280).

A repository-source search over `SCRIPE-Backend/src` and `SCRIPE-Backend/tests` found no `AddDbContextPool`, `AddPooledDbContextFactory`, `AddDbContextFactory`, or `PooledDbContextFactory` registrations/usages. This is a bounded source search, not proof against external consumers or reflection-based registration.

`ICurrentUser` is registered scoped (`Core.Infrastructure/DependencyInjection.cs:66–67`). All sampled module context constructors pass `currentUser` into `BaseDbContext` (e.g. HRMS `HrmsDbContext.cs:19`, Identity `IdentityDbContext.cs:32`; the source search found the same pattern across the module contexts reviewed). Ordinary scoped contexts are therefore not intentionally reused across requests by the registered DI path. No stale pooled-context predicate was identified in this path.

### 2. Tenant predicate is context-instance-bound and reads a per-request service

`BaseDbContext` stores its constructor's `ICurrentUser` reference (`BaseDbContext.cs:25, 33–42`) and `CurrentTenantId` delegates to `_currentUser?.TenantId` (`:340–343`). The generated EF filter contains an expression against the current context instance's `CurrentTenantId` (`:404–416`), rather than a local tenant value copied when the model is first built. This is consistent with EF's context-instance query-filter pattern and avoids freezing one tenant ID into the shared EF model.

The filter has platform/null and tenant branches (`:451–463`); the code's exact behavior is visible in source. This review did not generate SQL or run a query proving parameterization. Existing `TenantQueryFilterTests` do execute provider-backed PostgreSQL queries for selected module contexts, but their helper constructs a new context with a fixed `FakeCurrentUser` for each tenant (`tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs:305–414`). They verify tenant A versus tenant B rows and selected global/null behavior, not a single context whose ambient tenant changes between requests.

`BaseDbContext.CurrentTenantId` is dynamic through the `ICurrentUser` object. In the web registration, the user service reads `IHttpContextAccessor.HttpContext` on property access (`CurrentUserService.cs:14–31, 42, 68–93`), so tenant context follows the active request. No evidence in this slice shows a normal DI path that mutates a context's ambient request or switches tenants mid-request. Avoid manually reusing a context across requests or changing `HttpContext` while a context is alive; those usage patterns are not covered by the tests and are outside the intended scoped lifetime.

### 3. Tenant-context header has middleware validation, but one source-level gap needs follow-up

`CurrentUserService.ContextTenantId` requires `tenants.drill_down`, decrypts `X-Tenant-Context`, and returns null on missing/invalid payload (`CurrentUserService.cs:142–170`). `TenantId` prefers that context value, then the JWT `tenantId`, then a verified guest tenant for unauthenticated callers (`:68–93`). Thus this header directly affects the EF tenant predicate; it is security-sensitive.

The host places `UseTenantContextValidation()` after authentication and authorization (`Host/API/Extensions/MiddlewarePipeline.cs:240–258`). The middleware checks the drill-down permission for non-empty header (`TenantContextMiddleware.cs:57–79`), decrypts and verifies descendants when the caller has a non-null claim tenant (`:81–124`), and returns 403 for malformed or out-of-subtree values.

**Source-level concern:** the descendant check is guarded by `if (!currentUser.IsSystemProtectedAdmin && callerTenantId.HasValue)` (`TenantContextMiddleware.cs:81–86`). Therefore a caller whose `ClaimTenantId` is null but who is not `IsSystemProtectedAdmin` also skips descendant validation. The comments describe the null-tenant platform admin as having no hierarchy, and identify the protected admin as the deliberate break-glass account; the code condition applies to both. `CurrentUserService.ContextTenantId` then accepts any successfully decrypted tenant ID for a caller holding `tenants.drill_down` (`:146–163`). Whether a non-protected tenantless principal can receive that permission is not established in this slice. Treat as an authorization hardening gap to verify against role/permission seeds and add regression coverage; this is not runtime proof of exploitability.

There is a further nuance in the middleware: it checks decryptability only in the branch where `ClaimTenantId.HasValue`. A malformed non-empty header for a null-tenant caller reaches `_next`, while `ContextTenantId` later returns null and `TenantId` falls back to the claim (null), so this particular case appears to remain platform/global scope rather than selecting a target. However, for decryptable values the above authorization gap is material if the principal can hold the permission.

### 4. Existing tests are useful but do not close the lifetime/authorization proof

`Core.Application.Tests/TenantContextMiddlewareTests.cs:55–104` covers malformed and rotated-key encrypted headers for a tenant-scoped caller; `:107–153` covers valid descendant acceptance and non-descendant refusal. The fake caller in these tests always has a non-null `ClaimTenantId` (`:36–43`), so there is no test for the tenantless, non-protected caller path. These are direct middleware unit tests, not full host-pipeline integration tests.

`API.IntegrationTests/Persistence/TenantQueryFilterTests.cs:35–70` tests tenant isolation and preservation of a pre-existing filter; `:73–138`, `:140–177`, and later tests cover a selected set of module contexts and nullable/global semantics. Context helpers at `:305–414` manually instantiate provider contexts with fixed fake users. They are provider-backed query tests when the integration environment is available, but do not exercise actual HTTP header validation, DI lifetime, concurrent requests, or context pooling. No new tests were run for this review.

## Assessment

- **Pooling/lifetime leak:** no evidence of a pooled DbContext or factory path in the searched backend source; registered contexts are scoped and receive scoped `ICurrentUser`. No pooling-induced stale tenant predicate was found in the checked path.
- **Tenant predicate binding:** source captures the context instance and resolves `CurrentTenantId` from its injected current-user service. Selected provider-backed tests provide partial query evidence, but not cross-request reuse behavior.
- **Header authorization:** tenant-scoped descendant validation is present and has unit coverage. The null-claim branch is broader than the comments' deliberate system-protected exception and should be verified/fixed or explicitly proven safe by permission constraints and tests.
- **Branch/Department/Owner scope:** this review does not certify these scopes; the tenant filter does not establish their enforcement.

## Suggested follow-up

1. Add middleware tests for (a) non-protected null-tenant caller with `tenants.drill_down` and a valid encrypted target, (b) protected platform admin, (c) null-tenant caller without the permission, and (d) malformed header for each applicable case.
2. Clarify the intended policy for every null-tenant principal: either explicitly authorize unrestricted drill-down (with a narrowly named capability) or deny/require a verified system-protected status. Align code comments and tests.
3. Add a provider-backed test using one context instance across successive current-user tenant values only if such mutation is an intended supported pattern. Otherwise document/enforce one context per request and keep the existing scoped lifetime.
4. Re-run the full backend integration suite with its PostgreSQL service available; no DB/runtime proof was collected in this slice.
