# åŠŸèƒ½è¦†ç›– (Feature Overrides)

åŸºäºŽæ¯ä¸ªç§Ÿæˆ·çš„åŠŸèƒ½å€¼å®šåˆ¶ï¼Œç»•è¿‡ç‰ˆæœ¬çš„é»˜è®¤å€¼ã€‚

åŠŸèƒ½è¦†ç›–å…è®¸å¹³å°ç®¡ç†å‘˜ä¸ºå•ä¸ªç§Ÿæˆ·å®šåˆ¶åŠŸèƒ½å€¼ï¼Œæ— è®ºå…¶è®¢é˜…äº†å“ªä¸ªç‰ˆæœ¬ã€‚è¦†ç›–åœ¨è§£æžé“¾ä¸­å…·æœ‰æœ€é«˜ä¼˜å…ˆçº§ï¼Œéžå¸¸é€‚åˆå®šåˆ¶é”€å”®äº¤æ˜“ã€ç‰¹åˆ«ä¿ƒé”€æˆ–ä¸€æ¬¡æ€§ä¾‹å¤–æƒ…å†µã€‚

## è¦†ç›–å®žä½“

TenantFeatureOverride ä¸ºç‰¹å®šç§Ÿæˆ·çš„ç‰¹å®šåŠŸèƒ½è®¾ç½®è‡ªå®šä¹‰å€¼ã€‚å®ƒåŒ…å«ä¸€ä¸ªå¯é€‰çš„ Reasonï¼ˆåŽŸå› ï¼‰å­—æ®µä»¥ä¾›å®¡è®¡ä½¿ç”¨ã€‚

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

## è§£æžä¼˜å…ˆçº§

è¦†ç›–ä½äºŽè§£æžé“¾çš„é¡¶ç«¯ã€‚å½“ç³»ç»Ÿè§£æžæŸä¸ªç§Ÿæˆ·çš„åŠŸèƒ½å€¼æ—¶ï¼Œä¼šé¦–å…ˆæ£€æŸ¥æ˜¯å¦å­˜åœ¨è¦†ç›–è®°å½•ï¼š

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

## ä½¿ç”¨åœºæ™¯

ä»¥ä¸‹å®žé™…åœºæ™¯å±•ç¤ºäº†è¦†ç›–åŠŸèƒ½ä½•æ—¶èƒ½æä¾›æœ€å¤§ä»·å€¼ï¼š

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## è®¾ç½®è¦†ç›–

è¦è®¾ç½®è¦†ç›–ï¼Œè¯·å‘ç§Ÿæˆ·åŠŸèƒ½ç«¯ç‚¹å‘é€ POST è¯·æ±‚ï¼Œå¹¶é™„å¸¦åŠŸèƒ½ IDã€è‡ªå®šä¹‰å€¼ä»¥åŠå¯é€‰çš„å®¡è®¡åŽŸå› ã€‚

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
> åœ¨è®¾ç½®è¦†ç›–æ—¶ï¼Œè¯·å§‹ç»ˆæä¾›åŽŸå›  â€”â€” è¿™ä¼šä½¿å®¡è®¡è·Ÿè¸ªæ›´æœ‰æ„ä¹‰ï¼Œå¹¶å¸®åŠ©æœªæ¥çš„ç®¡ç†å‘˜ç†è§£åº”ç”¨è¯¥è¦†ç›–çš„åŽŸå› ã€‚

## å·²è§£æžåŠŸèƒ½ç«¯ç‚¹ (Resolved Features)

GET /api/v1/tenants/{tenantId}/features/resolved ç«¯ç‚¹è¿”å›žç»™å®šç§Ÿæˆ·æ¯ä¸ªåŠŸèƒ½çš„æœ€ç»ˆç”Ÿæ•ˆå€¼ã€‚å®ƒä¼šæ˜¾ç¤ºæ¯ä¸ªæ¡ç›®çš„è§£æžæ¥æºï¼ˆè¦†ç›–/ç‰ˆæœ¬/é»˜è®¤å€¼ï¼‰ï¼Œä½¿è°ƒè¯•å’Œå®¡è®¡å˜å¾—éžå¸¸ç®€å•ã€‚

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

## è¿‡æœŸçš„è¦†ç›–

è¦†ç›–å¯ä»¥æœ‰ä¸€ä¸ªå¯é€‰çš„ ExpiresAtï¼ˆè¿‡æœŸæ—¶é—´ï¼‰æ—¥æœŸã€‚å½“è¿‡æœŸæ—¥æœŸè¿‡åŽ»åŽï¼Œè¦†ç›–ä¼šè‡ªåŠ¨åœç”¨ï¼Œè¯¥åŠŸèƒ½å°†å›žé€€åˆ°ç‰ˆæœ¬å€¼ï¼ˆæˆ–å…¨å±€é»˜è®¤å€¼ï¼‰ã€‚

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
> è¿‡æœŸçš„è¦†ç›–å°†è¢«è½¯åœç”¨ï¼ˆIsActive = falseï¼‰ï¼Œè€Œä¸æ˜¯è¢«åˆ é™¤ã€‚è¿™ä¿ç•™äº†å®¡è®¡è·Ÿè¸ªï¼Œå¹¶åœ¨éœ€è¦æ—¶å…è®¸é‡æ–°æ¿€æ´»ã€‚

## å®¡è®¡è·Ÿè¸ª

æ¯ä¸€ä¸ªè¦†ç›–æ“ä½œéƒ½ä¼šè¢«è®°å½•ï¼Œå¹¶é™„å¸¦å®Œæ•´çš„å®¡è®¡ä¿¡æ¯ã€‚æ¯ä¸ªè¦†ç›–ä¸Šçš„ Reasonï¼ˆåŽŸå› ï¼‰å­—æ®µæä¾›äº†åº”ç”¨è‡ªå®šä¹‰å€¼çš„ä¸Šä¸‹æ–‡èƒŒæ™¯ã€‚

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## API ç«¯ç‚¹ (Endpoints)

TenantFeatures æŽ§åˆ¶å™¨æš´éœ²äº† 4 ä¸ªç«¯ç‚¹ï¼Œç”¨äºŽç®¡ç†æŒ‰ç§Ÿæˆ·è‡ªå®šä¹‰è¦†ç›–å’Œè§£æžåŽçš„å€¼ï¼š

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | åˆ—å‡ºç‰¹å®šç§Ÿæˆ·çš„æ‰€æœ‰è¦†ç›– | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | ä¸ºç§Ÿæˆ·è®¾ç½®æˆ–æ›´æ–°åŠŸèƒ½è¦†ç›– | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | ç§»é™¤ï¼ˆåœç”¨ï¼‰åŠŸèƒ½è¦†ç›– | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | èŽ·å–ç§Ÿæˆ·æ‰€æœ‰å·²è§£æžçš„åŠŸèƒ½å€¼ï¼ˆæ˜¾ç¤ºæ¥æºï¼šè¦†ç›–/ç‰ˆæœ¬/é»˜è®¤å€¼ï¼‰ | JWT | `features.view` |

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

## æœ€ä½³å®žè·µ

éµå¾ªä»¥ä¸‹å‡†åˆ™ï¼Œä»¥ä¿æŒæ‚¨çš„è¦†ç›–ç³»ç»Ÿæ˜“äºŽç»´æŠ¤ä¸”å¯å®¡è®¡ã€‚

> [!WARNING]
> åº”è°¨æ…Žä½¿ç”¨è¦†ç›–ã€‚å¦‚æžœè®¸å¤šç§Ÿæˆ·éœ€è¦ç›¸åŒçš„è¦†ç›–ï¼Œè¯·è€ƒè™‘ç›´æŽ¥åˆ›å»ºä¸€ä¸ªæ–°ç‰ˆæœ¬ã€‚è¿‡åº¦ä½¿ç”¨è¦†ç›–ä¼šä½¿ç³»ç»Ÿç®¡ç†å˜å¾—å›°éš¾ï¼Œå¹¶äº§ç”Ÿç»´æŠ¤å€ºåŠ¡ã€‚

---

## See Also

- [æƒç›Šæ€»è§ˆ (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½ (Features)](../../technical-docs/09-modules/entitlements)
- [è®¢é˜… (Subscriptions)](../../technical-docs/09-modules/entitlements)

