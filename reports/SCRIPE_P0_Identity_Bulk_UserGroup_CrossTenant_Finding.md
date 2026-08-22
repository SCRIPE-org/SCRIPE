# P0 — Identity bulk user-group operations reach across every tenant

> **Status:** CONFIRMED by source reading at backend `a6c19b6f`. Not executed against a running
> system. Found 2026-08-22 while auditing an unrelated debt-list entry.
>
> **FIXED at `1dbbd76b`** (root cause, option 3 below), on the user's instruction 2026-08-22 after
> this report was reviewed. `UserGroupRepository` now narrows every caller-supplied id list through
> the tenant-filtered `DbSet` before either bulk write reads it, which closes the `*-all` routes and
> the live id-list route of §5b together. Seven tests against a real `IdentityDbContext`; removing the
> fence turns four of them red. Backend suite 4271 passing.
>
> **Still open, and deliberately so:** §3b — the ambient filter admits `TenantId == null` rows to
> every tenant, so platform-owned groups remain actionable by a tenant admin. That is a product-wide
> property, not a user-group one, and is pinned by a test so changing it later is a deliberate edit.
> §5 — the latent roles twin is still unrouted and still carries the same defect shape.
>
> The report below is kept as written, in the present tense of the defect, because it is the record of
> what was true and the reasoning is what makes the fix reviewable.

---

## 1. The claim

An admin of **any** tenant, holding only `user_groups.delete`, can issue one request with an **empty
JSON body** and permanently strip **every admin in every tenant** out of **every user group** on the
platform.

Group memberships carry permissions and field-level restrictions, so this is a platform-wide
access-control wipe, not a cosmetic one. The junction rows are **hard-deleted**, so there is no
soft-delete to recover from.

---

## 2. The exact path

```
POST /api/v1/UserGroups/bulk/delete-all
Body: {}
```

`UserGroupsController` (`src/Host/API/Controllers/Identity/UserGroupsController.cs:407-416`)

- Controller-level `[AdminOnly]` — which resolves to
  `RequireAuthenticatedUser().RequireClaim("admin", "true")`
  (`src/Core/Core.Application/Authorization/DynamicPermissionPolicyProvider.cs:46`).
  **This is "is an admin rather than an end user". It is not "is a platform admin".** Any tenant's
  admin satisfies it.
- Action-level `[PermissionRequired("user_groups.delete")]` — an ordinary tenant-admin permission.

`BulkUserGroupsFilterRequest`
(`src/Modules/Identity/Identity.Application/DTOs/UserGroup/BulkUserGroupsFilterRequest.cs`) —
**every member is optional and `CascadeAdmins` defaults to `false`**:

```csharp
public sealed record BulkUserGroupsFilterRequest(
    string? TenantId = null,
    string? Search = null,
    bool? IsActive = null,
    bool CascadeAdmins = false
);
```

So `{}` is a valid body, and it selects the unfenced branch described in step 3c.

### Step 1 — the handler passes no tenant fence

`BulkDeleteAllUserGroupsCommandHandler`
(`src/Modules/Identity/Identity.Application/Commands/UserGroup/BulkAllUserGroupsCommandHandlers.cs:15-63`):

```csharp
var (items, _) = await repository.GetPagedAsync(
    page: 1,
    pageSize: int.MaxValue,
    tenantId: tenantId,          // from request.Filter.TenantId — CALLER-SUPPLIED, null when omitted
    search: request.Filter.Search,
    isActive: request.Filter.IsActive,
    ct: cancellationToken
);                               // accessibleTenantIds NOT passed  -> null
                                 // strictTenantFilter  NOT passed  -> false
```

The only authority check in the whole handler is a **feature gate**, and it answers a different
question — whether bulk operations are enabled for the *caller's* tenant. It says nothing about which
tenant may be targeted. It is also skipped entirely for a caller whose `TenantId` is null.

### Step 2 — the read bypasses the ambient tenant filter and then applies no predicate of its own

`UserGroupRepository.GetPagedAsync`
(`src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/UserGroupRepository.cs:17-47`):

```csharp
var query = AsNoTrackingIgnoreFilters()      // <-- ambient tenant filter BYPASSED
    .Include(g => g.AdminUserGroups)
    .Include(g => g.UserGroupRoles)
    .AsQueryable();

if (strictTenantFilter)                      // false
    query = query.Where(g => g.TenantId == tenantId);
else if (tenantId.HasValue)                  // false when the body omits TenantId
    query = query.Where(g => g.TenantId == tenantId.Value);
else if (accessibleTenantIds != null)        // null
    query = query.Where(...);
```

With `{}` all three branches are skipped. **No tenant predicate is applied at all**, over a query
that has already dropped the global filter. `items` is every user group in every tenant.

`Repository.AsNoTrackingIgnoreFilters()` is
`DbSet.IgnoreQueryFilters().Where(e => !e.IsDeleted)`
(`src/Core/Core.Infrastructure/Persistence/Repositories/Repository.cs:186-189`) — note it re-applies
soft-delete by hand but does **not** re-apply tenancy, which is what makes the name misleading.

### Step 3 — what actually gets written

`UserGroupRepository.BulkDeleteAsync(groupIds, cascadeAdmins: false, ct)` (line 362):

**3a. The group soft-delete is CONTAINED.** It goes through `AsQueryable()`, which is
`DbSet.Where(e => !e.IsDeleted)` and therefore keeps the global query filter. Only rows the ambient
filter admits are updated. *This is the part that is fine, and it is why this is not a cross-tenant
mass deletion of the groups themselves.*

**3b. But the ambient filter admits platform rows to every tenant.** `BaseDbContext`
(`src/Core/Core.Infrastructure/Database/BaseDbContext.cs:324-328`) builds:

```csharp
Expression.OrElse(
    Expression.Equal(tenantId, Expression.Constant(null, typeof(Guid?))),
    Expression.Equal(tenantId, currentTenantId))
```

i.e. `TenantId == null || TenantId == CurrentTenantId`. So a tenant admin's soft-delete also reaches
every **platform-owned (`TenantId == null`) global user group**. Under the 2026-08-22 product ruling
(PD-9) platform rows belong to platform admins only, so this alone is a violation.

**3c. The junction cleanup is NOT contained, and this is the severe part.** With
`cascadeAdmins: false` — the default — the `else` branch runs (line 414):

```csharp
var adminUserGroupsToDelete = await context
    .AdminUserGroups.Where(aug => groupIdList.Contains(aug.UserGroupId))
    .ToListAsync(ct);
...
context.AdminUserGroups.RemoveRange(adminUserGroupsToDelete);   // HARD DELETE
await context.SaveChangesAsync(ct);
```

Two independent reasons this is unfenced:

1. It reads `context.AdminUserGroups` **directly on the DbContext**, not through `AsQueryable()`.
2. It would not matter if it did: **`AdminUserGroup` has no `TenantId` at all.**
   `src/Modules/Identity/Identity.Domain/Entities/AdminUserGroup.cs:8` declares
   `public class AdminUserGroup : AuditableEntity<Guid>` — it is not `ITenantAwareEntity`, and
   `ApplyTenantFilters` only attaches a filter to entities with a `Guid`/`Guid?` `TenantId` property
   (`BaseDbContext.cs:281-284`). **No query filter exists on this table, and none can.**

`groupIdList` still contains every tenant's group ids from step 2. So every admin in every tenant is
removed from every group they belong to — by hard delete.

**3d. And then permissions are re-assigned across tenants.** Immediately after (line 430):

```csharp
var adminsNeedingFallback = await context
    .Admins.Where(a => affectedAdminIds.Contains(a.Id) && !a.IsDeleted)
    .Where(a => !context.AdminRoles.Any(ar => ar.AdminId == a.Id))
    .Where(a => !context.AdminUserGroups.Any(aug => aug.AdminId == a.Id))
    ...  // assigns the System_default role
```

`Admin` *does* carry a nullable `TenantId`, so the ambient filter applies here — which protects other
tenants' admins but, by 3b, **not platform admins**. Any platform admin left with zero roles and zero
groups is given `System_default`.

---

## 3. The same defect on two more live routes

| Route | Permission | Handler |
|---|---|---|
| `POST /api/v1/UserGroups/bulk/activate-all` | `user_groups.update` | `BulkUpdateAllUserGroupsStatusCommandHandler` |
| `POST /api/v1/UserGroups/bulk/deactivate-all` | `user_groups.update` | `BulkUpdateAllUserGroupsStatusCommandHandler` |

Same handler shape: caller-supplied `TenantId`, no `accessibleTenantIds`, no `strictTenantFilter`,
same `GetPagedAsync`. `BulkUpdateStatusAsync` (line 464) also uses `AsQueryable()` for the group
write, so the status flip is contained the same way 3a is — but its cascade branch reads the same
unfenced `context.AdminUserGroups` and then writes `context.Admins`, so **platform admins can be
deactivated by a tenant admin**.

---

## 4. Not affected, and why — checked rather than assumed

- **`POST /api/v1/Users/bulk/delete-all`** — the controller hardcodes the tenant argument to `null`
  and ignores anything the caller sends: `new BulkDeleteUsersCommand(null, filter.Search, filter.IsActive)`
  (`UsersController.cs:239-244`). No caller-supplied tenant reaches the handler.
- **`POST /api/v1/Admins/bulk/delete-all`** — the controller *does* forward `request.TenantId`, but
  `BulkDeleteAdminsCommandHandler` never reads it; it calls
  `_adminRepository.BulkDeleteAsync(request.Ids, request.Search, request.IsActive, ct)`, and that
  repository method starts from `AsQueryable()`
  (`AdminRepository.cs:353`), so the ambient filter applies. The forwarded `TenantId` is dead input —
  sloppy, worth deleting, not a leak.

## 5. A latent twin — same class, not currently reachable

`BulkDeleteAllRolesCommandHandler`
(`src/Modules/Identity/Identity.Application/Commands/Role/BulkAllRolesCommandHandlers.cs:15`) passes
`strictTenantFilter: !currentUser.IsSystemProtectedAdmin`. That reads like an authority check and is
not one: `RoleRepository.GetPagedAsync` turns it into `query.Where(r => r.TenantId == tenantId)`
where `tenantId` is **the caller-supplied `Filter.TenantId`** (`RoleRepository.cs:126-130`), over
`AsNoTrackingIgnoreFilters()`. It confines the query to the *requested* tenant, not the *caller's*.
Omitting `Filter.TenantId` targets `TenantId == null` — the platform/global roles.

**It has no controller route.** `BulkDeleteAllRolesCommand` appears only in the generated mediator
registration and in `FeatureGatePolicyRegistry`; no action in `RolesController` sends it. So it is not
exploitable today — and it becomes a live P0 the moment anyone wires it up, which is exactly what
happened to the P-10 handlers this week.

---

## 5b. The root cause also reaches the route the product actually uses

`UserGroupRepository.BulkDeleteAsync` is shared with the **id-list** bulk route, and that one is live
in the UI:

```
POST /api/v1/UserGroups/bulk/delete      Body: { ids: [...], cascadeAdmins: false }
```

`BulkDeleteUserGroupsCommandHandler`
(`src/Modules/Identity/Identity.Application/Commands/UserGroup/BulkUserGroupsCommandHandlers.cs:14-53`)
decrypts the caller's ids and passes them straight through:

```csharp
var decryptedIds = request.Ids.Select(idEncryption.Decrypt).Where(id => id != Guid.Empty).ToList();
var count = await repository.BulkDeleteAsync(decryptedIds, request.CascadeAdmins);
```

**There is no check that any id belongs to the caller's tenant.** The group soft-delete is contained
by the ambient filter as in 3a, but the junction hard-delete in 3c is not - so passing another
tenant's group id strips that group's admins out of it while leaving the group itself intact.

Two things make this less severe than the `*-all` route, and neither makes it acceptable: ids are
encrypted on the wire, so a caller needs a valid encrypted id for a foreign group rather than just an
empty body; and it affects only the groups named. The `*-all` route needs no ids at all, which is why
it is the one to close first.

## 5c. Frontend usage - checked, because it decides whether option 1 is free

The three filter-based `bulk/*-all` endpoints are **declared but never called**. They appear in
`src/core/config/api-endpoints/identity.endpoints.ts`,
`src/modules/admin/identity/user-groups/src/data/services/user-groups.endpoints.ts` and the
docs-portal API reference, and no service method, viewmodel or component invokes them -
`UserGroupService` uses only `BULK.ACTIVATE`, `BULK.DEACTIVATE` and `BULK.DELETE`, the id-list
variants.

**So removing or gating the three USER-GROUP `*-all` routes breaks no product behaviour.** The
id-list routes in 5b are in use and cannot simply be removed.

**Do NOT generalise that to every `bulk/*-all` route.** An exhaustive sweep of the frontend for the
three constant names and for the literal paths gives:

| Route family | Declared | Called by a service | Backend route exists |
|---|---|---|---|
| `user-groups/bulk/{activate,deactivate,delete}-all` | yes, twice over | **no** | yes — the P0 |
| `Admins/bulk/{activate,deactivate,delete}-all` | yes | **yes** — `AdminService.ts:183,187,191` | yes, and tenant-safe (§4) |
| `Users/bulk/*-all` | yes | not reached by this sweep | yes, and tenant-safe (§4) |
| `Roles/bulk/delete-all` | yes — `roles.endpoints.ts:20` | no | **no — see below** |

Everything else matching those paths is docs-portal content
(`modules/shared/docs/src/data/content/**`), which documents the API rather than calling it.

**Incidental finding while sweeping:** the frontend declares
`ROLES_ENDPOINTS.BULK.DELETE_ALL = ${V1}/Roles/bulk/delete-all`, and **no such route exists on the
backend** — `BulkDeleteAllRolesCommand` is registered in DI and never routed (§5). Nothing calls the
constant, so nothing 404s today. It is worth deleting, and worth noting that its existence is the kind
of thing that invites someone to "just add the missing route" — which is precisely the action that
would turn §5's latent defect into a live one.

## 6. Containment options, cheapest first

1. **Remove or platform-admin-gate the three `bulk/*-all` routes.** Confirmed free: 5c shows no
   frontend caller. Closes the empty-body platform-wide case immediately and is trivially reviewable.
   It does NOT address 5b.
2. **Fence the handlers at the seam they already have.** Pass the caller's real scope instead of
   nothing: resolve `accessibleTenantIds` from `IDataScopeService` — the same service the admin list
   screen and the Wave 4.2 lookup providers use — and refuse outright when a caller-supplied
   `Filter.TenantId` is not inside it. This is the smallest change that makes the authority decision
   explicit rather than emergent.
3. **Fix the junction cleanup regardless of 1 and 2 - this is the actual root cause.**
   `AdminUserGroup` has no `TenantId` and so can never be protected by a query filter. Every cleanup
   over it must be constrained by an explicit join back to a tenant-fenced `UserGroups` query rather
   than by an id list that arrived from elsewhere. Because `BulkDeleteAsync` is shared, fixing it here
   closes both the `*-all` routes and the live id-list route in 5b at once - which is the argument for
   doing 3 rather than stopping at 1.

4. **Independently, validate ids against the caller's scope in the id-list handlers** before they
   reach the repository. Defence in depth for 5b, and the thing a reviewer will expect to see.

## 7. What is NOT claimed

- This was **not** executed against a running system. It is a source-read finding, and the exploit
  path above should be confirmed against a real deployment before it is treated as an incident.
- No test covers any of these handlers. `AuthorizationRefusalCoverageTests` records
  `BulkDeleteAllRolesCommandHandler` on its `KnownUncoveredRefusals` list with the note *"No suite at
  all — and a bulk role delete is the single most destructive permission operation in Identity."*
  That note is what prompted this audit; the routed user-group siblings were not on the list at all,
  because they contain no in-code authority check for the gate to notice.
