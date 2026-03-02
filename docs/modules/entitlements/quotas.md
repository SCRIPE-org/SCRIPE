# Quotas & Pooled Resources

The quota system enforces resource usage limits at both per-tenant and cross-tree (pooled) levels.

## Quota Types

### Per-Tenant Limits
Individual tenant limits — each tenant independently capped.

| Feature | Description |
|---------|-------------|
| `Identity.MaxAdminsPerTenant` | Max admins in a single tenant |
| `Identity.MaxRolesPerTenant` | Max roles in a single tenant |
| `Identity.MaxDirectChildTenants` | Max direct sub-tenants |
| `Identity.MaxUserGroupsPerTenant` | Max user groups |
| `Communication.MaxWebhooksPerTenant` | Max webhook subscriptions |

### Pooled Limits
Shared across the entire tenant tree (parent + all descendants).

| Feature | Description |
|---------|-------------|
| `Identity.TotalAdminPool` | Total admins across entire tree |
| `Identity.TotalTenantPool` | Total tenants in entire tree |
| `Storage.TotalStorageGB` | Total storage across tree |

### Configuration Limits
Settings that apply per-tenant but aren't hard quotas.

| Feature | Description |
|---------|-------------|
| `Identity.AuditRetentionDays` | Days to keep audit logs |
| `Identity.PasswordMinLength` | Min password length |
| `Storage.MaxFileSizeMB` | Max file upload size |
| `API.RateLimitPerMinute` | API rate limiting |

## AdminPoolMode

Controls how the admin pool is counted:

| Mode | Behavior |
|------|----------|
| `shared` | Parent's own admins + ALL children's admins count toward the pool |
| `separate` | Parent gets independent `MaxAdminsPerTenant`. Pool is ONLY for children |
| `per_child` | No pool. Each child gets exactly `MaxAdminsPerTenant`. No redistribution |

## QuotaCounter (Atomic Reservation)

```
QuotaCounter
├── TenantId (Guid)
├── ResourceType (string) — "admin", "role", "tenant"
├── Used (int) — confirmed usage
├── Reserved (int) — pending reservations
├── Max (int) — limit from edition
└── PoolRootTenantId (Guid?) — for pool aggregation
```

### Reservation Flow (Race-Condition Free)
1. `ReserveSlot(tenantId, "admin")` → atomic `UPDATE ... WHERE (used + reserved) < max`
2. If no rows affected → quota full → reject immediately
3. Create admin within transaction
4. `Confirm(token)` → `reserved--, used++`
5. If handler fails → `Release(token)` (30-sec TTL auto-release as safety net)

### Dual Check (Per-Tenant + Pool)
When creating a resource, the system checks BOTH:
1. **Per-tenant counter:** `(used + reserved) < perTenantMax`
2. **Pool counter:** `SUM(used + reserved) WHERE PoolRootTenantId = @root < poolMax`

Both checks happen in a single serializable transaction.

## QuotaCounterProvisioner

Provisions quota counters when editions are assigned or changed:
1. Reads edition features to determine limits
2. Creates/updates QuotaCounter rows for the tenant
3. Handles AdminPoolMode logic (shared vs. separate vs. per_child)
4. Wired into `AssignEditionCommandHandler`, `ChangeEditionCommandHandler`

## Special Value: -1 (Unlimited)

`-1` means no limit is enforced. When the handler checks:
```csharp
int max = await featureChecker.GetLimitAsync(tenantId, "Identity.MaxAdminsPerTenant");
if (max != -1 && currentCount >= max) → BLOCKED
```

In hierarchy: `-1` (unlimited) is always ≥ any number, so child editions can't set `-1` if parent has a finite limit.
