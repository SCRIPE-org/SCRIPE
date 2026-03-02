# Overflow & Downgrade Policies

When a tenant is downgraded (or a trial expires) and their current resource usage exceeds the new plan's limits, the overflow policy determines what happens.

## Overflow Policies

| Policy | Effect | Data Safety |
|--------|--------|-------------|
| **Block** | Prevent the downgrade entirely | ✅ No data loss |
| **GracefulFreeze** | Excess resources become read-only | ✅ No data loss |
| **SoftDeactivate** | Excess resources deactivated (LIFO) | ✅ Recoverable |

### GracefulFreeze (Recommended Default)
- 150 admins exist, limit is 25
- 125 newest admins marked "Frozen"
- Frozen admins can still log in (read-only access)
- Cannot create, update, or delete anything
- No data is lost. Everything is recoverable.

### SoftDeactivate
- 125 newest admins set `IsActive = false`
- Cannot log in at all
- Data remains intact
- Tenant admin can manually choose which 25 to keep

### Protected Resources
- The **last SuperAdmin** can NEVER be deactivated
- Admins with `IsProtected = true` are exempt from overflow

## Downgrade Cascade Flow

When a parent tenant downgrades:

```
1. Apply new edition to parent
2. Reconcile parent's OWN quota overflows
3. Select which child tenants to keep vs suspend
4. Re-validate retained children's retail editions (cap to new limits)
5. Reconcile retained children's quota overflows
6. BFS continue to grandchildren
7. Retire parent's retail editions, cascade permissions
```

Processing is always **top-down**. Each level is resolved before its children.

## OverflowPolicyExecutor

The executor handles the actual enforcement:
1. Reads the target edition's overflow policy
2. Counts current resources vs. new limits
3. Sorts excess resources by `CreatedAt DESC` (newest first)
4. Applies the policy (freeze, deactivate, or block)
5. Protected resources are always excluded

## OverflowResourceDeactivator

Located in Identity module — handles the actual deactivation:
- LIFO order (newest resources first)
- Skips `IsProtected = true` admins
- Skips the last `IsTenantSuperAdmin` role
- Tags deactivated resources for potential auto-restore

## DowngradeImpactValidator

Pre-validates a downgrade before execution:
- Compares current usage counts vs. target edition limits
- Returns detailed impact report
- Available via API: `GET /api/v1/subscriptions/downgrade-impact`
- Frontend shows impact dialog before confirming

## Cascading Child Suspension

When a parent is suspended or canceled:
- ALL descendant tenants are automatically suspended
- `SuspensionType` tracks: `ParentSuspended` vs. `ParentCanceled`
- On resume: only children with `ParentSuspended`/`ParentCanceled` type are reactivated
- Independently suspended children stay suspended (safety guard)
