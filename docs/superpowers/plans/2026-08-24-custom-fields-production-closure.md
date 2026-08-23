# SCRIPE Custom Fields Production Closure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` to execute this plan one task at a time, with a fresh implementer and an independent reviewer for every task.

**Goal:** Close every safe, Custom-Fields-scoped production gap approved in `reports/SCRIPE_CustomFields_Production_Closure_Work_Package_2026-08-23.md`, prove the result across backend, frontend, three-provider migrations, runtime forms, security boundaries, English/Arabic documentation, and leave only the package's explicitly approved rollout/cutover deferrals.

**Architecture:** `CustomField` remains the definition, authorization, and scope root during dual-write. Scope is an immutable three-state application/API concept derived from `TenantId` plus `IsGloballyAvailable`; an atomic namespace aggregate protects portable keys; owner-value access and reference assignment are independent deny-by-default policies; runtime schema is a localized, group-aware projection; standalone and inline authoring share one pure field-definition factory plus one controller hook.

**Tech Stack:** .NET 10, EF Core, CQRS/Result, SQL Server/PostgreSQL/Oracle migrations, Next.js/React/TypeScript, TanStack Query/repositories/DI, Vitest/Testing Library/axe, SCRIPE CLI, English/Arabic/RTL docs portal.

**Binding specification:** `reports/SCRIPE_CustomFields_Production_Closure_Work_Package_2026-08-23.md` (all 36 sections and appendices). If this plan and the package appear to differ, stop the task and resolve the discrepancy in the plan; do not silently weaken the package.

---

## Global Constraints

- Skip Droprompt, as explicitly requested by the user.
- Work in the approved current checkout. Before every task, re-run status in the outer repository and both submodules. Do not overwrite or amend unrelated work.
- Preserve and reconcile the current dirty frontend edits in `InlineAddCustomFieldDialog*`, `CustomFieldDetailDialog*`, locale files, `customFieldScopeFieldConfig.ts`, and `CustomFieldListView.tsx`. Never discard them wholesale.
- Do not amend external frontend commits `743d40c4` or `d30da07d`, or the outer external commit `9ec7934`.
- Commit inside `SCRIPE-Backend` and `SCRIPE-Frontend` first. Commit their pointer updates in the outer repository only at an explicit stage boundary.
- Backend commands use repository conventions and `scripe` wrappers where available. Frontend state flows View -> hook/viewmodel -> repository -> service -> `IApiService`; presentation never calls HTTP directly.
- No cross-module EF navigation, FK, repository, DbContext, or SQL join. Cross-module authorization uses neutral Core contracts and owning-module providers.
- Never trust a payload tenant ID. Platform scope requires authenticated server-established no-tenant context and SuperAdmin; `TenantId == null` by itself is not authority.
- All mutation paths preserve a single unit-of-work transaction for namespace claim, source definition, identical-ID twin, and related projections.
- Write tests first and observe the intended failure. A test that already passes is insufficient unless it is made non-vacuous with a controlled probe.
- Every task ends with focused tests, relevant architecture/static checks, a diff review, and one independently reviewable commit. Do not bundle unrelated dirty files.
- A normal Debug backend output may be locked by the user's running API. Use Release configuration/output rather than stopping the user's process unless the user separately authorizes a stop.
- Provider integration evidence that cannot run locally is recorded as unavailable, never described as passing. Production-ready/goal-complete claims require the mandatory provider evidence defined by the package.
- Do not implement the explicit deferrals in section 36: destructive dual-write removal, canonical read cutover, general search projection, stable-ID migration for embedded options, or production-environment collision remediation/provider rollout.

## Execution and commit map

| Stage | Tasks | Repository commit boundary |
|---|---|---|
| A — Runtime defect | 1 | Frontend: Entity Reference lifecycle regression |
| B — Scope/security foundation | 2–5 | Backend: scope, corrected migrations, source-root reads, definition authorization |
| C — Atomic namespace | 6–8 | Backend: namespace persistence, enforcement, maintenance/fence |
| D — Value/reference security | 9–11 | Backend/Core/owning modules: owner access, assignment, exports/DSR |
| E — Runtime contract/import | 12–14 | Backend: group/localization projection, import, observability/cache |
| F — Shared authoring/runtime UX | 15–19 | Frontend: explicit scope, shared authoring, localized runtime, operations, accessibility |
| G — Evidence/docs | 20–22 | Backend, Frontend, outer: providers, full gates, guide/docs/report/pointers |

---

## Task 1: Fix Entity Reference results discarded by React Strict Mode

**Outcome:** A successful entity lookup response renders `displayName` and `secondary` options, selected references resolve, and neither hook remains in perpetual loading after React Strict Mode effect replay.

**Files:**

- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useEntityLookupSearch.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useResolveEntityReference.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useEntityLookupSearch.test.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useResolveEntityReference.test.ts`
- Modify only if integration coverage needs it: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx`

- [ ] Add a `renderHook` wrapper using `<React.StrictMode>` to both hook suites. Search must resolve a page containing `{ displayName: "Super Admin", secondary: "superadmin" }` and assert `isLoading === false` plus visible/returned items. Resolve must assert `status === "resolved"` and the resolved record.
- [ ] Run the two tests and confirm they fail because `isMountedRef.current` stays false after Strict Mode setup -> cleanup -> setup replay.
- [ ] Replace the permanent mount flag with request-local cancellation. Each async effect creates `let cancelled = false`; `isStale` checks `cancelled || seq !== requestSeqRef.current`; cleanup sets `cancelled = true` and aborts the controller. Keep the ticket guard for late superseded responses.
- [ ] Extend cases for open/close/reopen, unmount, stale earlier response, abort classification, paging, retry, and clearing/changing a selected reference.
- [ ] Run:
  - `pnpm exec vitest run src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useEntityLookupSearch.test.ts src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useResolveEntityReference.test.ts`
  - `pnpm exec vitest run src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx`
  - `pnpm exec eslint <changed-files>`
- [ ] Commit in Frontend: `fix(custom-fields): render entity reference lookup results in strict mode`.

## Task 2: Introduce the explicit immutable scope contract

**Outcome:** New clients use lowercase `tenant|platform|global`; legacy `isGlobal` is accepted only under the safe matrix; response scope and management affordances are explicit.

**Files:**

- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/CustomFieldScope.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Policies/CustomFieldScopePolicy.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/ICustomFieldScopePolicy.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/CreateCustomFieldRequest.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/UpdateCustomFieldRequest.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/CustomFieldResponse.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/CustomFieldListResponse.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/CustomFieldCommands.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/CreateCustomFieldCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/UpdateCustomFieldCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetCustomFieldsQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetCustomFieldByIdQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsController.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Resources/en.json`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Resources/ar.json`
- Tests: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/CreateCustomFieldCommandHandlerTests.cs`
- Tests: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/UpdateCustomFieldCommandHandlerTests.cs`
- Tests: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Controllers/CustomFieldsControllerCommandMappingTests.cs`
- Tests: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Controllers/CustomFieldsControllerStatusMappingTests.cs`
- Tests: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Mapping/CustomFieldPropertyForwardingTests.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/CustomFieldScopePolicyTests.cs`

- [ ] Define `CustomFieldScope { Tenant, PlatformOnly, Global }` and a JSON converter or request parser emitting/accepting exact lowercase tokens. Do not persist the enum.
- [ ] Write the complete actor/context/input matrix before implementation: tenant context accepts/derives Tenant; trusted platform SuperAdmin accepts PlatformOnly/Global; platform context with absent/false legacy scope returns `SCOPE_REQUIRED`; true legacy maps Global only in trusted platform context; conflicting `scope`/`isGlobal` returns `SCOPE_CONFLICT`; unauthorized platform scope returns the same non-oracular forbidden family.
- [ ] Make `ICustomFieldScopePolicy.ResolveCreateScope` return a trusted decision containing `Scope`, `TenantId`, `IsGloballyAvailable`, `CanManage`, and `IsInherited`. The decision must use authenticated current-user/platform context, not payload data.
- [ ] Set `TenantId` and `IsGloballyAvailable` explicitly on create. Remove scope fields from the effective update mutation and return `SCOPE_IMMUTABLE` when an update attempts a change.
- [ ] Add response `scope`, deprecated `isGlobal`, `isInherited`, and `canManage`; derive all four from source `CustomField` plus current context.
- [ ] Add lowercase wire/HTTP tests through the controller and non-vacuous property-forwarding coverage.
- [ ] Run focused CustomFields tests and `scripe arch-check`; commit Backend: `feat(custom-fields): enforce explicit immutable field scope`.

## Task 3: Correct scope persistence for all three providers

**Outcome:** Existing null-tenant flags are preserved, tenant rows are forced false, new rows default false, and the illegal tenant+global state is rejected at database level.

**Files:**

- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomField.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/CustomFieldConfiguration.cs`
- Generate additive migrations and designers under:
  - `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/SqlServer/`
  - `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/PostgreSql/`
  - `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/Oracle/`
- Update all three `*CustomFieldsDbContextModelSnapshot.cs` files.
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Persistence/CustomFieldScopeModelTests.cs`
- Create integration test: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/CustomFieldScopePersistenceIntegrationTests.cs`

- [ ] Write configured-model tests proving the required default is false and the provider-specific check constraint means `TenantId IS NULL OR IsGloballyAvailable = false`.
- [ ] Change the entity default from true to false and configure the database default false.
- [ ] Generate a new `CorrectCustomFieldScopeSemantics` migration for each provider with `scripe db add-migration`; do not edit the published `20260823173439/459/516_AddCustomFieldScopeVisibility` migrations.
- [ ] Inspect every `Up`: preserve null-tenant flags, update only non-null tenants to false, alter default, add an explicitly named constraint. Ensure `Down` is a documented forward-fix-safe reversal and never rewrites null-row intent.
- [ ] Compile all migration projects and run configured-model/integration tests available locally.
- [ ] Commit Backend: `fix(custom-fields): correct scope persistence across providers`.

## Task 4: Make source definitions the only public read root during dual-write

**Outcome:** Every public/admin/runtime read filters authorized source `CustomField` IDs first, then loads twins by the exact shared ID; no key-based or ignore-filter twin lookup can broaden access.

**Files:**

- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldDefinitionRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldDefinitionRepository.cs`
- Modify affected queries in `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/`
- Modify field-version/history/usage/visibility/type-change handlers in their existing folders.
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldDefinitionExportService.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Compliance/CustomFieldsUserDataProvider.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/CustomFieldSourceRootAuthorizationTests.cs`
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/DefinitionDualWriteIntegrationTests.cs`

- [ ] Inventory every `IgnoreQueryFilters`, `FindByKey`, twin query, export, DSR, history, and background/maintenance call. Classify it as public source-root or explicitly audited maintenance.
- [ ] Write negative tests with a visible same-key tenant/global/platform combination and a foreign/deleted twin. Assert public paths never substitute or reveal the wrong twin.
- [ ] Add repository APIs that accept authorized source IDs and load twins by identical `Id`; eliminate public re-resolution by entity/key.
- [ ] Preserve explicit maintenance methods with names and guards that make bypass visible in static review.
- [ ] Run CustomFields query, history, export, compliance, dual-write, and architecture tests.
- [ ] Commit Backend: `fix(custom-fields): anchor dual-write reads to authorized source ids`.

## Task 5: Close definition/group/version authorization and scope matrices

**Outcome:** Tenant callers see/manage only tenant definitions plus inherited Global reads; platform callers see PlatformOnly/Global in platform context; no command can mutate an inherited or foreign definition/group/version.

**Files:**

- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Policies/CustomFieldDefinitionAuthorizationPolicy.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/ICustomFieldDefinitionAuthorizationPolicy.cs`
- Modify create/update/delete/activate/deactivate handlers in `CustomFields.Application/Commands/`
- Modify handlers in `CustomFields.Application/FieldVersions/`, `TypeChange/`, and visibility-rule commands/queries.
- Modify field-group handlers and queries.
- Modify CustomFields permission provider/menu only where parity tests require it.
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/CustomFieldDefinitionAuthorizationMatrixTests.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/FieldGroupAuthorizationMatrixTests.cs`

- [ ] Encode Appendix A and Appendix B as table-driven tests, including tenant, platform SuperAdmin, null-tenant non-SuperAdmin, inherited Global, PlatformOnly, foreign tenant, deleted/inaccessible group, and version/type-change routes.
- [ ] Centralize source ownership/scope/manage checks. Return non-oracular not-found/forbidden codes without exposing hidden scope or tenant identity.
- [ ] Apply the policy to every command/query family listed in package sections 11–12; unknown/unclassified paths fail composition tests.
- [ ] Run focused security tests and permission-surface scanner.
- [ ] Commit Backend: `fix(custom-fields): enforce definition and group authorization matrices`.

## Task 6: Add the atomic portable-key namespace aggregate and provider schema

**Outcome:** A non-null normalized namespace row and tenant claims represent every active/soft-deleted key claim with provider-independent optimistic concurrency.

**Files:**

- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldKeyNamespace.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldTenantKeyClaim.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldKeyNamespaceRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldTenantKeyClaimRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/CustomFieldKeyNamespaceConfiguration.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/CustomFieldTenantKeyClaimConfiguration.cs`
- Create repositories under `CustomFields.Infrastructure/Persistence/Repositories/`.
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`
- Generate `AddCustomFieldKeyNamespaces` migrations/designers/snapshots for SQL Server, PostgreSQL, and Oracle.
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Domain/CustomFieldKeyNamespaceTests.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Persistence/CustomFieldKeyNamespaceModelTests.cs`

- [ ] Test normalization as code-owned ordinal normalization, max lengths 100, unique `(EntityTypeKeyNormalized, FieldKeyNormalized)`, unique `(NamespaceId,TenantId)`, unique `DefinitionId`, nonnegative claim count, and numeric `Version` concurrency token.
- [ ] Implement transitions exactly from Appendix C: Global requires no global/platform/tenant claims; PlatformOnly requires no global/platform and may coexist with tenant claims; Tenant requires no Global and no claim for that tenant.
- [ ] Keep claims through deactivate/archive/soft delete. Model hard-purge release explicitly; no cascade may silently release identity.
- [ ] Generate additive schemas only. Inspect deterministic index/FK/constraint names and provider snapshots.
- [ ] Commit Backend: `feat(custom-fields): add portable key namespace aggregate`.

## Task 7: Enforce namespace claims atomically on definition mutations

**Outcome:** Namespace CAS, claim mutation, source definition, and identical-ID twin commit once; concurrent conflicting creates produce one success and one stable conflict.

**Files:**

- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Services/CustomFieldKeyNamespaceService.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/ICustomFieldKeyNamespaceService.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/ICustomFieldsUnitOfWork.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsUnitOfWork.cs`
- Modify definition create/import/hard-purge handlers.
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/CreateCustomFieldCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/DeleteCustomFieldCommandHandler.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Services/CustomFieldKeyNamespaceServiceTests.cs`
- Create integration test: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/CustomFieldKeyNamespaceConcurrencyTests.cs`

- [ ] Write table-driven transition tests and idempotent retry tests before implementation.
- [ ] Add bounded retry for unique-create loser and concurrency/serialization failures. Reload and re-evaluate the whole predicate; never convert a conflicting operation into success.
- [ ] Ensure the source and twin share the source ID and are created in the same transaction as the claim/CAS update.
- [ ] Real-provider tests must open independent DbContexts and race Global/Tenant, Platform/Platform, same-tenant Tenant/Tenant, and allowed Platform+different tenant claims.
- [ ] Commit Backend: `feat(custom-fields): enforce atomic key claims on definition writes`.

## Task 8: Add preflight, backfill, reconciliation, write fence, and audited purge release

**Outcome:** Rollout can detect all collisions/orphans without mutation, quiesce definition writes, backfill only unambiguous claims, reconcile counts safely, and release claims only through audited hard purge.

**Files:**

- Create command/query DTOs and handlers under `CustomFields.Application/Maintenance/` for `PreflightCustomFieldKeyNamespaces`, `BackfillCustomFieldKeyNamespaces`, `ReconcileCustomFieldKeyNamespaces`, `GetDefinitionWriteFenceStatus`, `SetDefinitionWriteFence`, and `ReleasePurgedCustomFieldKeyClaim`.
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/ICustomFieldDefinitionWriteFence.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Services/CustomFieldDefinitionWriteFence.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsController.cs`
- Modify definition/group/version/import mutation handlers to check the fence.
- Create tests under `SCRIPE-Backend/tests/CustomFields.Application.Tests/Maintenance/`.
- Create HTTP tests under `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/`.

- [ ] Preflight reports deterministic safe codes for normalized duplicates, Global-vs-tenant collision, multiple platform rows, orphan twins, missing claims, duplicate claims, count disagreement, and invalid scope rows; it does not choose winners or expose tenant IDs/hidden labels.
- [ ] Backfill refuses any unresolved preflight issue, runs under the write fence, is idempotent, and rechecks before commit/reopen.
- [ ] Reconciliation may repair derived counts/metadata only when claim rows unambiguously prove truth; it never chooses a definition.
- [ ] Add distinct maintenance permissions and SuperAdmin/platform-context checks. Fence reads stay available; writes return localized retryable `CUSTOM_FIELDS_MAINTENANCE`.
- [ ] Audit fence transitions and hard-purge claim release with correlation IDs and no values/secrets.
- [ ] Commit Backend: `feat(custom-fields): add namespace rollout and maintenance controls`.

## Task 9: Add one deny-by-default owner-value access policy per entity type

**Outcome:** Definition visibility never grants owner-record value visibility; read/list/resolve/history/export/DSR and all write/bulk/import paths require the owning entity's authorization.

**Files:**

- Create neutral contracts in `SCRIPE-Backend/src/Core/Core.Application/Abstractions/ICustomFieldValueAccessPolicy.cs`.
- Create registry in `SCRIPE-Backend/src/Core/Core.Application/Services/CustomFieldValueAccessPolicyRegistry.cs`.
- Modify: `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs`
- Add one provider per registered frontend-supported entity type beside its owning module's existing lookup/existence provider; register each in that module's `DependencyInjection.cs`.
- Modify CustomFields value queries/commands, export services, history/snapshot reads, compliance provider/anonymizer, and import handlers.
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/CustomFieldValueAccessPolicyRegistryTests.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Security/CustomFieldValueOperationAuthorizationTests.cs`
- Create composition test in `SCRIPE-Backend/tests/API.IntegrationTests/Runtime/`.

- [ ] Registry startup/composition requires exactly one policy for every supported owner entity-type key and rejects missing/duplicate registrations.
- [ ] Policy input is operation plus owner type/id and trusted current context; unknown type/operation denies. Responses collapse foreign/missing/forbidden owner into non-oracular outcomes.
- [ ] Cover single and bulk read/write, table integration, history/snapshot, definition/value export distinction, DSR, import, cleanup/jobs, and cache population.
- [ ] Negative tests use a visible definition attached to inaccessible/foreign owner rows and prove zero value leakage or mutation.
- [ ] Commit Backend/Core/owning modules: `feat(custom-fields): require owner authorization for every value operation`.

## Task 10: Separate reference discovery from reference assignment authority

**Outcome:** A row visible in the Entity Reference picker can be stored only when the target module's explicit assignment policy allows it.

**Files:**

- Create: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityReferenceAssignmentAuthorizer.cs`
- Create: `SCRIPE-Backend/src/Core/Core.Application/Services/EntityReferenceAssignmentAuthorizerRegistry.cs`
- Modify: `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs`
- Add owning-module assignment providers beside existing lookup providers and register them.
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/EntityReferenceValueTypeHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/UserReferenceValueTypeHandler.cs`
- Modify reference save/import/bulk paths.
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/ValueTypes/EntityReferenceAssignmentAuthorizationTests.cs`
- Create test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Composition/ReferenceAssignmentPolicyCompletenessTests.cs`

- [ ] Prove with a failing test that `IEntityReadAuthorizer.CanReadAsync` alone permits a selectable-but-not-assignable target.
- [ ] Require exactly one assignment policy per assignable target key. Missing/duplicate/unknown denies and fails composition where determinable.
- [ ] Preserve non-oracular failure: `REFERENCE_ASSIGNMENT_DENIED` does not reveal whether a hidden ID exists.
- [ ] Ensure File/Image retain Media owner/MIME checks and do not accidentally route through general assignment semantics.
- [ ] Commit Backend/Core/owning modules: `feat(custom-fields): authorize reference assignment independently`.

## Task 11: Apply export, DSR, masking, cache, and cleanup security end to end

**Outcome:** Every non-CRUD path honors scope, owner policy, sensitivity, `IsExportable`, restrictions, and tenant/context cache partitioning.

**Files:**

- Modify: `CustomFields.Infrastructure/Services/CustomFieldValueExportService.cs`
- Modify: `CustomFields.Infrastructure/Services/CustomFieldDefinitionExportService.cs`
- Modify: `CustomFields.Infrastructure/Compliance/CustomFieldsUserDataProvider.cs`
- Modify: `CustomFields.Infrastructure/Compliance/CustomFieldsUserDataAnonymizer.cs`
- Modify: `CustomFields.Infrastructure/Services/EntityReferenceCleanupService.cs`
- Modify field snapshot/history and any CustomFields cache/invalidation services discovered by the task inventory.
- Tests: export writer/service tests, DSR participation tests, cleanup tests, history tests, and new `CustomFieldCacheIsolationTests.cs`.

- [ ] Definition export includes authorized metadata; value export excludes `IsExportable=false`, Restricted, and field-level restricted values and returns safe masked/excluded counts.
- [ ] DSR and anonymization start from owner authorization/scope and cannot cross tenants through global definitions or twins.
- [ ] Cache keys include tenant/platform context, permissions/restrictions, entity type, locale if presentation is cached, and schema version.
- [ ] Cleanup consumes neutral deletion events and scopes by source definition and owner; no ignore-filter lookup may become a public root.
- [ ] Commit Backend: `fix(custom-fields): secure exports compliance caches and cleanup`.

## Task 12: Make groups and localized runtime schema authoritative

**Outcome:** Runtime responses carry `optionsAr`, authorized group labels/stable keys/order, inherited/read-only state, and a coherent schema version without N+1 loading.

**Files:**

- Modify CustomField/value response DTOs in `CustomFields.Application/DTOs/`.
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/CustomFieldRuntimeGroupResponse.cs`
- Modify: `GetEntityCustomFieldValuesQueryHandler.cs`
- Modify: `GetBulkEntityCustomFieldValuesQueryHandler.cs`
- Modify field-group mapping/query handlers and repositories for bounded bulk load.
- Modify schema/definition/value export builders.
- Create tests: `RuntimeSchemaProjectionTests.cs`, `RuntimeGroupAuthorizationTests.cs`, and query-count/bulk-loading coverage.

- [ ] Enforce group matrix: Tenant field -> same tenant or Global group; Global/PlatformOnly -> Global group only; group/entity type must match; foreign/deleted/inaccessible rejects.
- [ ] Corrupt historical group association renders ungrouped and records diagnostics without leaking group name/tenant.
- [ ] Return group stable key, labelEn/labelAr, sort order, inherited/read-only marker, `optionsAr`, and schema version from all runtime-building responses.
- [ ] Order groups and fields exactly per package section 18; ungrouped last. Bulk load twins/groups and assert bounded query behavior.
- [ ] Increment/invalidate one coherent schema version after committed definition/group/option mutation.
- [ ] Commit Backend: `feat(custom-fields): project localized grouped runtime schemas`.

## Task 13: Split schema/value import into safe dry-run and atomic apply

**Outcome:** Import cannot bypass scope/key/group/authorization/quota invariants, cannot partially commit, and returns safe row codes with an idempotent revalidated plan.

**Files:**

- Modify: `CustomFields.Application/DTOs/SchemaBundle.cs`
- Modify: `CustomFields.Application/Commands/ImportSchemaBundleCommand.cs`
- Modify: `CustomFields.Application/Commands/ImportSchemaBundleCommandHandler.cs`
- Create dry-run/apply DTOs and handlers in `CustomFields.Application/Import/`.
- Modify import endpoints in `CustomFieldsController.cs`.
- Modify value import handlers/routes if the inventory finds an existing route; otherwise document their absence without inventing a partial API.
- Modify: `tests/CustomFields.Application.Tests/Commands/ImportSchemaBundleCommandHandlerTests.cs`
- Create: `tests/CustomFields.Application.Tests/Import/CustomFieldImportPlanTests.cs`
- Create HTTP integration tests.

- [ ] Dry-run parses explicit scope, simulates namespace transitions, group assignment, quota, permissions, option alignment, and reference/media validation without mutation.
- [ ] Return a signed/hashed plan token or idempotency key bound to normalized input and current schema/namespace versions; reports include correlation ID and safe row codes only.
- [ ] Apply revalidates current state, checks write fence, performs all rows plus namespace/source/twin changes in one transaction, and emits success events only after commit.
- [ ] Force a late-row failure and assert zero definitions, twins, claims, values, events, or quota consumption persisted.
- [ ] Commit Backend: `feat(custom-fields): add preflighted atomic schema import`.

## Task 14: Add operational observability and feature/quota enforcement

**Outcome:** Definition writes, namespace contention, imports, projection degradation, and maintenance state are diagnosable without leaking values or hidden identities.

**Files:**

- Modify CustomFields feature/permission providers and module composition.
- Add metrics/logging/audit calls to scope policy, namespace service, import, group projection, fence, and purge release.
- Add health/invariant report DTO/query under `CustomFields.Application/Maintenance/`.
- Add tests under `tests/CustomFields.Application.Tests/Observability/` and `tests/API.IntegrationTests/CustomFields/`.

- [ ] Server-side feature gate covers standalone and inline creation; File/Image startup composition requires Media.
- [ ] Tenant create/update/import consumes tenant quota; platform/global uses explicit platform policy and never an arbitrary tenant quota; apply rechecks atomically.
- [ ] Emit structured counters/timers for scope denial, namespace conflict/retry exhaustion, import dry-run/apply/rollback, group degradation, and fence status. Logs contain correlation, entity type, operation, safe codes—not values, hidden labels, target existence, or foreign tenant IDs.
- [ ] Health report proves scope constraint, namespace count agreement, orphan status, fence state, and schema projection freshness.
- [ ] Commit Backend: `feat(custom-fields): add closure observability and health evidence`.

## Task 15: Reconcile frontend scope data flow with the approved API

**Outcome:** Platform SuperAdmins explicitly choose Platform-only or Global; tenant contexts create Tenant fields and see inherited Globals read-only; the frontend sends `scope`, not `isGlobal`, for new writes.

**Files:**

- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/models/CustomFieldModel.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/domain/entities/CustomField.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/mappers/CustomFieldMapper.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/services/CustomFieldService.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldScopeFieldConfig.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldEditInitialValues.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldList/CustomFieldListView.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/locales/custom-field.en.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/locales/custom-field.ar.ts`
- Modify tests beside each listed mapper, service, form configuration, standalone view, and inline dialog without discarding unrelated dirty edits.

- [ ] Snapshot the current dirty diff and separate the user's `CustomFieldDetailDialog` refactor from scope-contract changes before editing.
- [ ] Define canonical TypeScript `CustomFieldScope = "tenant" | "platform" | "global"`; map deprecated response `isGlobal` only as a fallback when `scope` is absent.
- [ ] Restore the explicit `scope` select for trusted platform context with Platform-only default and Global choice. Hide/autofill Tenant in tenant context. Never use the current boolean `isGlobal` switch as the new authoring contract.
- [ ] Render inherited Global fields in tenant context with scope badge/read-only management actions and non-oracular errors. Scope is absent/disabled on edit because immutable.
- [ ] Test exact request payloads, old response compatibility, platform/tenant contexts, permission/quota/maintenance refusal, and host-form state preservation.
- [ ] Commit Frontend: `feat(custom-fields): use explicit tenant platform and global scopes`.

## Task 16: Build one shared authoring definition and controller

**Outcome:** Standalone Custom Fields and every inline host form render the same applicable controls, conditional behavior, validation, normalization, submit mapping, and error states.

**Files:**

- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldAuthoringConfig.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/useCustomFieldAuthoringController.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldAuthoringConfig.test.tsx`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/useCustomFieldAuthoringController.test.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/referenceTargetFieldConfig.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/fieldGroupFieldConfig.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldScopeFieldConfig.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldList/CustomFieldListView.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldList/CustomFieldListView.referenceTargetPicker.test.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.test.tsx`

- [ ] Extract a pure factory accepting mode (`standalone-create|standalone-edit|inline-create`), context, 22-type descriptors, entity/group/reference/option-set data, permissions, feature/quota/fence state, locale, and callbacks.
- [ ] Factory owns fields and conditions for entity type (auto-set inline), key, EN/AR labels/placeholders/options, value type, reference target, option set/embedded options, field group, required, sort, sensitivity/exportability, validator kind/parameter, scope, and active state.
- [ ] Controller owns asynchronous dependencies, normalization, stale-response handling, error mapping, and submit DTO. Components own layout/modal composition only.
- [ ] Delete standalone duplicate `buildReferenceTargetField`/config logic after parity tests prove both surfaces share exact config identities/order/visibility.
- [ ] Test inline entity type is trusted/auto-set, cannot be changed or spoofed; standalone remains selectable. Compare field-name/type/conditions and normalized payload for every mode.
- [ ] Commit Frontend: `refactor(custom-fields): share authoring schema across all host forms`.

## Task 17: Prove full 22-type authoring and runtime parity

**Outcome:** Every supported type exposes all applicable authoring options and uses current shared controls; Select/MultiSelect use the bilingual editor and EntityReference shows target options everywhere.

**Files:**

- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/registries/valueTypeRegistry.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/renderCustomFieldControl.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/formatCustomFieldValue.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/GenericFormCustomFieldControl.tsx`
- Modify: `SCRIPE-Frontend/src/core/ui/forms/bilingual-options-editor.tsx`
- Modify the type-specific controls under `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/` only when their matrix row fails.
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/customFieldAuthoringTypeMatrix.test.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/registries/valueTypeRegistry.backendContract.test.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/domain/fieldVisibility.backendContract.test.ts`

- [ ] Drive tests from one 22-type inventory: Text, Number, Boolean, Date, Select, LongText, DateTime, MultiSelect, Email, Url, Phone, Percent, Rating, Currency, Duration, Time, Color, EntityReference, UserReference, File, Image, RichText.
- [ ] For each row assert catalog descriptor, applicable authoring fields, request/response mapping, runtime control, formatter, empty/required behavior, edit round trip, EN/AR/RTL, and export/import mapping.
- [ ] Select/MultiSelect assert positional bilingual alignment through add/remove/reorder, normalized English uniqueness, Arabic fallback, and no legacy options component in inline mode.
- [ ] EntityReference/UserReference assert target configuration and modern search/resolve control; File/Image assert Media ownership/MIME states; RichText assert sanitization and accessible editor path.
- [ ] Add a non-vacuous probe type in the test to prove completeness gates fail for unregistered types, then revert the probe.
- [ ] Commit Frontend: `test(custom-fields): enforce complete 22-type authoring parity`.

## Task 18: Localize and group runtime forms coherently

**Outcome:** Host forms use active locale for label/placeholder/options/group headings, retain English as stored embedded-option value, and switch language without stale mixed schema.

**Files:**

- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/models/CustomFieldValueModel.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/services/CustomFieldValueService.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/repositories/CustomFieldValueRepository.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/domain/fieldVisibility.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/form/renderCustomFieldControl.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/models/CustomFieldValueModel.test.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.test.tsx`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/locales/custom-field.en.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/locales/custom-field.ar.ts`

- [ ] Carry `optionsAr`, authorized group metadata, scope/manage state, and schema version through model -> mapper -> domain -> integration.
- [ ] Remove hardcoded `"en"` and `"Custom Fields"`. Resolve active locale at render/config-build time and use localized group headings, with translated ungrouped fallback.
- [ ] Embedded options display Arabic when present but submit stable English stored value; missing Arabic explicitly falls back to English. Option-set stable IDs remain unchanged.
- [ ] Sort groups/fields exactly like backend. Language switch invalidates/rebuilds one coherent schema version so old group/options metadata never mixes with new definitions.
- [ ] Test tenant Global inheritance, inaccessible/deleted group degradation, English/Arabic switching, mixed-direction labels, and standalone/inline runtime parity.
- [ ] Commit Frontend: `feat(custom-fields): localize grouped runtime forms`.

## Task 19: Complete lifecycle, import/export, maintenance, navigation, accessibility, and visual quality

**Outcome:** Advanced Custom Fields operations are reachable, secure, localized, recoverable, keyboard/screen-reader usable, and visually consistent in LTR/RTL.

**Files:**

- Modify CustomFields menu provider/backend parity if Option Sets route is missing.
- Modify frontend module routes/navigation/permission constants as evidence requires.
- Modify field/group/detail/impact/history/option-set/schema/value-export components and viewmodels.
- Modify all CustomFields EN/AR locale files and parity tests.
- Add or extend a11y/RTL tests for authoring, reorder, dialogs, errors, upload, RichText, and maintenance states.

- [ ] Make Option Sets, groups, type catalog, schema import/export, definition/value export, history/usage, archive/purge impact, and maintenance health reachable only when API+permission+feature are available.
- [ ] Dry-run/apply UI shows safe row codes/counts, correlation ID, projected quota, stale-plan retry, rollback/failure outcome, and never renders hidden labels/tenant IDs/values.
- [ ] Show definition-write maintenance as read-only/retryable, namespace/key conflicts without revealing hidden claimant, concurrent edit/schema-stale recovery, and degraded group diagnostics for authorized admins.
- [ ] Preserve unsaved authoring data on locale switch/refusal; indicate Arabic fallback; validate per-locale input; preview matches runtime.
- [ ] Keyboard and screen-reader coverage: labelled comboboxes, switches, bilingual reorder, focus trap/return, live error/status announcements, Arabic `lang`/`dir`, upload, RichText, and responsive nested modal behavior.
- [ ] Run focused Vitest, axe tests, locale validation, `scripe lint`, `scripe check`, and the Impeccable audit detector; fix relevant findings, record intentional exceptions.
- [ ] Commit Frontend: `feat(custom-fields): complete secure localized operations ux`.

## Task 20: Execute backend provider, HTTP, security, and migration evidence gates

**Outcome:** Backend completion is supported by behavioral and provider evidence, not compile-only claims.

**Files:**

- Add/modify tests only where the evidence matrix exposes missing coverage.
- Update the work-package evidence section/report after results are known.

- [ ] Run all CustomFields application tests in Release.
- [ ] Run API integration tests for HTTP scope/error serialization, negative cross-tenant access, owner policies, reference assignment, import rollback, source-ID twin descent, and maintenance permissions.
- [ ] Run independent-DbContext concurrency tests against each locally available real provider. Record provider, image/server version, command, result, and unavailable reason.
- [ ] Generate an idempotent migration script or equivalent inspected upgrade artifact for SQL Server, PostgreSQL, and Oracle; verify additive schema, scope data preservation, named constraints/indexes, snapshots, and forward-fix notes.
- [ ] Run `scripe arch-check`, `scripe test backend`, and `scripe build backend` using Release output if Debug is locked.
- [ ] Review logs/test output for secrets, values, tenant leakage, unexpected warnings, skipped tests, and flaky retries.
- [ ] Commit any evidence-driven fixes in Backend before proceeding; do not create an empty evidence commit.

## Task 21: Execute frontend build, architecture, locale, accessibility, and runtime evidence gates

**Outcome:** Frontend completion is supported by full test/build/static evidence and the reported runtime reproduction is closed.

- [ ] Run all CustomFields Vitest suites, core generic-form suites, docs locale tests, and new StrictMode/parity/RTL/axe tests.
- [ ] Run `pnpm exec eslint` on changed files, `pnpm exec prettier --check`, `scripe lint`, `scripe check`, `scripe arch-check`, and `scripe validate-locales`.
- [ ] Run `scripe build frontend` with the project's required public app URL environment, recording the exact command and warnings.
- [ ] Runtime-smoke `/admins`: open inline Add Custom Field, choose Entity Reference, confirm target options appear, save definition, reopen host form, search returns `Super Admin`/`superadmin`, select/save/reopen, close/reopen, retry and Arabic/RTL behavior.
- [ ] Runtime-smoke standalone `/custom-fields`: compare every applicable authoring field and payload with inline mode; verify Platform-only/Global only in trusted platform context and inherited Global read-only in tenant context.
- [ ] Runtime-smoke Select/MultiSelect bilingual editor and all 22 runtime controls across at least one standalone and one embedded form.
- [ ] Commit any evidence-driven Frontend fixes; do not claim runtime evidence if the app/backend/browser environment is unavailable.

## Task 22: Update guide, docs portal, closure report, and staged repository history

**Outcome:** Documentation states as-built truth, the evidence matrix is complete, submodule commits are visible from the outer repository, and only approved deferrals remain.

**Files:**

- Modify: `guides/workspace_custom_fields_guide.md`
- Modify Custom Fields EN/AR docs portal pages under `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/custom-fields/`
- Modify docs navigation/generated title registrations only as required by validation.
- Create: `reports/SCRIPE_CustomFields_Production_Closure_Evidence_2026-08-24.md`
- Modify: `reports/SCRIPE_CustomFields_Production_Closure_Work_Package_2026-08-23.md` evidence/gate status only; preserve approved decisions.

- [ ] Rewrite the operator guide around the explicit scope/context matrix, 22 types, standalone/inline parity, groups/options/reference behavior, permissions/security, import dry-run/apply, exports, lifecycle, maintenance rollout, troubleshooting, and exact verified commands.
- [ ] Update English and Arabic docs semantically, including platform-only vs Global, tenant inheritance, non-oracular errors, accessibility/RTL, and approved deferrals. Replace stale “19 types” and missing File/Image/RichText/import/value-export claims.
- [ ] Strengthen docs tests to assert meaning, not stale phrase snapshots. Run docs list/sync/validate/export commands and locale parity.
- [ ] Build an evidence matrix for every Definition of Done item: authoritative file/test/runtime/migration evidence, result, provider/environment, and honest `verified|partial|unavailable|deferred` status. No broad claim may rest on a narrow test.
- [ ] Verify Backend and Frontend trees contain only intended changes, then commit their final docs/fixes.
- [ ] In outer repo, stage only the approved guide/report/plan and Backend/Frontend pointer changes; commit a closure stage such as `feat: close Custom Fields production work package`.
- [ ] Re-run outer/submodule status and logs. Confirm no user file was overwritten, no unrelated dirty path was included, and the planned stage commits are visible.
- [ ] Run the final completion audit against all 36 package sections and appendices. Keep the goal active if any mandatory evidence is missing; list unavailable production rollout evidence as a blocker to a production-ready claim, not as completed work.

---

## SDD preflight ownership and overlap table

| Task range | Primary ownership | Deliberate overlap | Ruling |
|---|---|---|---|
| 1 | Frontend entity-lookup hooks/tests | EntityReference control test | Finish and commit before shared authoring work |
| 2–5 | Backend DTO/policies/commands/queries | Controller, DI, resources | Serialized in order; no parallel edits |
| 6–8 | Backend namespace/domain/persistence/maintenance | Unit of work, controller, permissions | Serialized; Task 8 starts after Task 7 commit |
| 9–10 | Core neutral auth + owning module providers | Core DI and module DI | Serialized to avoid contract/DI collisions |
| 11–14 | Backend runtime/export/import/ops | Query handlers and resources | Serialized; reviewer checks previous policy use |
| 15–19 | Frontend Custom Fields | Current user dirty authoring/detail files | One implementer at a time; snapshot and preserve current diff |
| 20–22 | Evidence/docs/all repos | Fixes discovered by gates | Fix in owning repo first, then outer pointers |

## Final self-review of this plan

- Every approved scope rule maps to Tasks 2–5 and 15.
- Every atomic namespace invariant and deployment step maps to Tasks 6–8 and 20.
- Owner-value and assignment separation map independently to Tasks 9 and 10.
- Source-ID twin descent, exports, DSR, cache, cleanup, groups, runtime localization, and import map to Tasks 4 and 11–14.
- The user's successful-response/blank-picker defect is first and has explicit Strict Mode regression proof in Task 1.
- Standalone/inline authoring, old Select controls, all applicable options, 22-type parity, EN/AR/RTL/a11y, operational states, and navigation map to Tasks 15–19.
- Backend/frontend builds, provider/migration/runtime evidence, docs portal, guide, reports, and staged commits map to Tasks 20–22.
- Explicit package deferrals remain deferred; no task silently implements or declares them complete.
- Current dirty frontend work is called out as protected at global, task, overlap, and final audit boundaries.
