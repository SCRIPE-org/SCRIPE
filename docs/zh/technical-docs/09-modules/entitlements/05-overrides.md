# 功能覆盖 (Feature Overrides)

基于每个租户的功能值定制，绕过版本的默认值。

功能覆盖允许平台管理员为单个租户定制功能值，无论其订阅了哪个版本。覆盖在解析链中具有最高优先级，非常适合定制销售交易、特别促销或一次性例外情况。

## 覆盖实体

TenantFeatureOverride 为特定租户的特定功能设置自定义值。它包含一个可选的 Reason（原因）字段以供审计使用。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this override applies to |
| FeatureId | Guid | The feature being overridden |
| Value | string | Custom value (must match Feature.ValueType) |
| Reason | string? | Why this override was applied (audit trail) |
| ExpiresAt | DateTime? | Optional expiration (null = permanent) |
| IsActive | bool | Whether the override is currently active |
| AppliedBy | Guid | Admin who set this override |
| CreatedAt | DateTime | When the override was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- TenantFeatureOverride Entity -->
```csharp
public class TenantFeatureOverride : AuditableEntity
{
    public Guid TenantId { get; set; }
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Must match Feature.ValueType:
    //   Boolean → "true" / "false"
    //   Numeric → integer string (e.g. "500")
    //   String  → arbitrary string
    
    public string? Reason { get; set; }                // Audit trail
    public DateTime? ExpiresAt { get; set; }           // null = permanent
    public bool IsActive { get; set; } = true;
    public Guid AppliedBy { get; set; }                // Who set it
}
```

## 解析优先级

覆盖位于解析链的顶端。当系统解析某个租户的功能值时，会首先检查是否存在覆盖记录：

```mermaid
graph TD
    check["Feature Check"]
    %% check: FeatureCheckBehavior triggered
    ovr["1. Check Override"]
    %% ovr: TenantFeatureOverride exists + active + not expired?
    ed["2. Check Edition"]
    %% ed: EditionFeature value for tenant's subscribed edition?
    def["3. Use Default"]
    %% def: Feature.DefaultValue (global fallback)
    result["Resolved Value"]
    %% result: Applied to the request
    check -->|"highest priority"| ovr
    ovr -->|"not found"| ed
    ed -->|"not found"| def
    ovr -->|"found ✓"| result
    ed -->|"found ✓"| result
    def -->|"always exists"| result
```

## 使用场景

以下实际场景展示了覆盖功能何时能提供最大价值：

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## 设置覆盖

要设置覆盖，请向租户功能端点发送 POST 请求，并附带功能 ID、自定义值以及可选的审计原因。

<!-- POST /api/v1/tenants/{tenantId}/features/overrides -->
```json
{
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "value": "500",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null
}

// Response 200:
{
  "id": "770e8400-e29b-41d4-a716-446655440099",
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "featureName": "MaxAdmins",
  "value": "500",
  "previousValue": "50",
  "source": "Override",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null,
  "isActive": true,
  "appliedBy": "admin-user-id",
  "createdAt": "2026-03-02T10:00:00Z"
}
```

> [!TIP]
> 在设置覆盖时，请始终提供原因 —— 这会使审计跟踪更有意义，并帮助未来的管理员理解应用该覆盖的原因。

## 已解析功能端点 (Resolved Features)

GET /api/v1/tenants/{tenantId}/features/resolved 端点返回给定租户每个功能的最终生效值。它会显示每个条目的解析来源（覆盖/版本/默认值），使调试和审计变得非常简单。

<!-- GET /api/v1/tenants/{tenantId}/features/resolved -->
```json
{
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "editionName": "Pro",
  "resolvedFeatures": [
    {
      "featureId": "...",
      "name": "Chat.Enabled",
      "displayName": "Chat",
      "valueType": "Boolean",
      "value": "true",
      "source": "Edition",
      "editionDefault": "true",
      "overrideValue": null,
      "featureDefault": "false"
    },
    {
      "featureId": "...",
      "name": "MaxAdmins",
      "displayName": "Maximum Administrators",
      "valueType": "Numeric",
      "value": "500",
      "source": "Override",
      "editionDefault": "50",
      "overrideValue": "500",
      "featureDefault": "5",
      "currentUsage": 12,
      "overrideReason": "Enterprise deal",
      "overrideExpiresAt": null
    },
    {
      "featureId": "...",
      "name": "SSO.Enabled",
      "displayName": "Single Sign-On",
      "valueType": "Boolean",
      "value": "false",
      "source": "Default",
      "editionDefault": null,
      "overrideValue": null,
      "featureDefault": "false"
    }
  ]
}
```

## 过期的覆盖

覆盖可以有一个可选的 ExpiresAt（过期时间）日期。当过期日期过去后，覆盖会自动停用，该功能将回退到版本值（或全局默认值）。

<!-- Temporary Override (30-day trial) -->
```json
{
  "featureId": "...")
  "value": "true",
  "reason": "30-day trial of Advanced Reporting feature",
  "expiresAt": "2026-04-02T00:00:00Z"
}

// After expiry:
// - Override is automatically marked isActive = false
// - Feature falls back to edition value (or default)
// - No manual intervention needed
```

> [!NOTE]
> 过期的覆盖将被软停用（IsActive = false），而不是被删除。这保留了审计跟踪，并在需要时允许重新激活。

## 审计跟踪

每一个覆盖操作都会被记录，并附带完整的审计信息。每个覆盖上的 Reason（原因）字段提供了应用自定义值的上下文背景。

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## API 端点 (Endpoints)

TenantFeatures 控制器暴露了 4 个端点，用于管理按租户自定义覆盖和解析后的值：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | 列出特定租户的所有覆盖 | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | 为租户设置或更新功能覆盖 | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | 移除（停用）功能覆盖 | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | 获取租户所有已解析的功能值（显示来源：覆盖/版本/默认值） | JWT | `features.view` |

## [modules.overrides.mergingTitle]

[modules.overrides.mergingIntro]

| Value Type | Merge Logic / Priority | Example Behavior |
| --- | --- | --- |
| Boolean | OR logic ('true' wins) | If either subscription enables a feature, it is enabled. |
| Numeric | MAX logic (highest wins, -1 is unlimited) | If Pro gives 50 and Add-on gives 100, the limit is 100. If either is -1, it is unlimited. |
| String | First-wins logic (based on sorted subscription type) | Base plan values naturally override Trial, Add-on, and Free tier values (Base > Trial > AddOn > Free). |

<!-- Subscription Sorting -->
```csharp
// Inside SubscriptionRepository.cs:
// Active subscriptions are ordered by type priority:
return await _db.Subscriptions
    .Where(s => s.TenantId == tenantId && s.Status == SubscriptionStatus.Active)
    .OrderBy(s => s.Type) // Lifetime (0) → Monthly (1) → Yearly (2) → Trial (3) → AddOn (4) → Free (5)
    .ToListAsync(ct);
```

## [modules.overrides.permissionsSyncTitle]

[modules.overrides.permissionsSyncIntro]

<!-- SubscriptionChangedEventHandler.cs -->
```csharp
// Inside SubscriptionChangedEventHandler.cs:
public async Task Handle(SubscriptionChangedEvent notification, CancellationToken ct)
{
    var tenantId = notification.TenantId;
    
    if (notification.IsRevocation) // Canceled, Expired, Suspended, or PendingPayment
    {
        // Revoke all permissions and lock super admin role
        await _tenantPermissionManager.SyncPermissionsForModulesAsync(tenantId, [], ct);
        await _permissionCache.InvalidateAll();
        return;
    }

    // Active/Trialing: Extract modules from enabled features (e.g. "Communication.Enabled" -> "Communication")
    var enabledModules = notification.Features
        .Where(f => f.Name.EndsWith(".Enabled") && f.Value == "true")
        .Select(f => f.Name.Split('.')[0])
        .ToList();

    // Sync tenant permission pool
    await _tenantPermissionManager.SyncPermissionsForModulesAsync(tenantId, enabledModules, ct);

    // Sync super admin role permissions
    await _roleManager.SyncSuperAdminRolePermissionsAsync(tenantId, ct);
    
    // Invalidate cached permissions
    await _permissionCache.InvalidateAll();
}
```

## 最佳实践

遵循以下准则，以保持您的覆盖系统易于维护且可审计。

> [!WARNING]
> 应谨慎使用覆盖。如果许多租户需要相同的覆盖，请考虑直接创建一个新版本。过度使用覆盖会使系统管理变得困难，并产生维护债务。

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)

