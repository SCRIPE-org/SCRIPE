# Feature System

The feature system provides 3-layer control over module access, feature toggles, and numeric quotas.

## Feature Entity

```
Feature
├── Id (Guid)
├── Name (string, unique) — "Identity.MaxAdminsPerTenant"
├── DisplayNameEn / DisplayNameAr
├── Type: Boolean | Numeric | String
├── DefaultValue (string) — "false", "50", "basic"
├── Module (string) — "Identity", "Communication", etc.
├── Category (string?) — grouping for UI display
├── OverflowPolicy (enum) — Block | GracefulFreeze | SoftDeactivate
├── RollbackPolicy (enum) — Preserve | CascadeSoftDelete
└── IsSystem (bool) — seeded features (not editable)
```

## 3-Layer Model

### Layer 1: Module Access (Boolean)
Controls whether an entire module is visible and accessible.

```
Identity.Enabled = true → Identity module APIs work, UI shows menu
Chat.Enabled = false → Chat APIs return 403, UI hides Chat menu
```

### Layer 2: Feature Toggles (Boolean/String)
Granular sub-features within a module.

```
ERP.Invoicing = true → Invoicing feature available within ERP
ERP.AdvancedReporting = false → Blocked, data preserved
```

### Layer 3: Quotas & Limits (Numeric)
Resource usage limits.

```
Identity.MaxAdminsPerTenant = 25 → Max 25 admins
Identity.MaxRolesPerTenant = 10 → Max 10 roles
-1 = unlimited (no limit enforced)
```

## Feature Resolution Order

When resolving a feature value for a tenant:

```
1. TenantFeatureOverride (per-tenant custom value)
     ↓ if not found
2. EditionFeature (from the tenant's edition)
     ↓ if active trial subscriptions
3. Merge across subscriptions (Boolean=OR, Numeric=MAX)
     ↓ if not found
4. Feature.DefaultValue
```

## Feature Seeding

61 features are auto-seeded on application startup by `FeatureSeeder`:

| Module | Feature Count | Examples |
|--------|--------------|---------|
| Identity | ~20 | MaxAdmins, MaxRoles, CanRetail, Require2FA |
| Communication | ~10 | Email, Notifications, Webhooks, Templates |
| Entitlements | ~5 | Enabled, Editions, Overrides |
| Storage | ~5 | MaxFileSizeMB, TotalStorageGB |
| API | ~3 | RateLimitPerMinute |

## Feature Overrides

Per-tenant custom values for "custom deal" scenarios:

```
TenantFeatureOverride
├── TenantId (Guid)
├── FeatureId (Guid)
├── Value (string) — the override value
├── Reason (string?) — why this override exists
└── AssignedBy / AssignedAt
```

Overrides always take highest priority in the resolution chain.

## Runtime Enforcement

Feature checks run as a MediatR pipeline behavior:

```csharp
[RequiresFeature("Chat.Enabled")]
public class CreateChannelCommand : ICommand { ... }
```

`FeatureCheckBehavior` in the pipeline calls `IFeatureChecker.IsEnabledAsync()`. If the feature is disabled → 403 "Feature not available on your plan."

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/v1/features` | List all features |
| GET | `/api/v1/features/{id}` | Get feature details |
| POST | `/api/v1/features` | Create feature |
| PUT | `/api/v1/features/{id}` | Update feature |
| DELETE | `/api/v1/features/{id}` | Delete feature |
| GET | `/api/v1/feature-overrides` | List tenant overrides |
| POST | `/api/v1/feature-overrides` | Create override |
| PUT | `/api/v1/feature-overrides/{id}` | Update override |
| DELETE | `/api/v1/feature-overrides/{id}` | Remove override |
