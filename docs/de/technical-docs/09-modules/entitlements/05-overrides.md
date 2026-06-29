# Funktions-Ãœberschreibungen (Overrides)

Mandantenspezifische Anpassung von Funktionswerten, die die Editions-Standards umgeht.

Funktions-Ãœberschreibungen ermÃ¶glichen es Plattform-Administratoren, Funktionswerte fÃ¼r einzelne Mandanten anzupassen, unabhÃ¤ngig von ihrer abonnierten Edition. Ãœberschreibungen haben in der AuflÃ¶sungskette die hÃ¶chste PrioritÃ¤t und eignen sich daher perfekt fÃ¼r maÃŸgeschneiderte Vertriebsdeals, spezielle Werbeaktionen oder einmalige Ausnahmen.

## Override-EntitÃ¤t

Ein TenantFeatureOverride legt einen benutzerdefinierten Wert fÃ¼r eine bestimmte Funktion bei einem bestimmten Mandanten fest. Er enthÃ¤lt ein optionales Feld 'Reason' (Grund) fÃ¼r PrÃ¼fzwecke.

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

## AuflÃ¶sungsprioritÃ¤t

Ãœberschreibungen stehen ganz oben in der AuflÃ¶sungskette. Wenn das System einen Funktionswert fÃ¼r einen Mandanten ermittelt, sucht es zuerst nach einer Ãœberschreibung:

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

## Anwendungsszenarien

Die folgenden realen Szenarien zeigen, wann Ãœberschreibungen den grÃ¶ÃŸten Wert bieten:

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## Eine Ãœberschreibung festlegen

Um eine Ãœberschreibung festzulegen, senden Sie einen POST an den Endpunkt fÃ¼r Mandantenfunktionen mit der Funktions-ID, dem benutzerdefinierten Wert und einem optionalen Grund fÃ¼r PrÃ¼fzwecke.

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
> Geben Sie beim Festlegen von Ãœberschreibungen immer einen Grund an â€” dies macht Audit-Trails aussagekrÃ¤ftig und hilft zukÃ¼nftigen Administratoren zu verstehen, warum die Ãœberschreibung angewendet wurde.

## Endpunkt fÃ¼r aufgelÃ¶ste Funktionen

Der Endpunkt GET /api/v1/tenants/{tenantId}/features/resolved gibt den endgÃ¼ltigen, effektiven Wert fÃ¼r jede Funktion eines bestimmten Mandanten zurÃ¼ck. Er zeigt fÃ¼r jeden Eintrag die AuflÃ¶sungsquelle (Override, Edition oder Default) an, was das Debuggen und Auditing erleichtert.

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

## Ablaufende Ãœberschreibungen

Ãœberschreibungen kÃ¶nnen ein optionales ExpiresAt-Datum (Ablaufdatum) haben. Wenn das Ablaufdatum Ã¼berschritten ist, wird die Ãœberschreibung automatisch deaktiviert und die Funktion fÃ¤llt auf den Editionswert (oder den globalen Standard) zurÃ¼ck.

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
> Abgelaufene Ãœberschreibungen werden weich deaktiviert (IsActive = false), nicht gelÃ¶scht. Dies bewahrt den Audit-Trail und ermÃ¶glicht bei Bedarf eine erneute Aktivierung.

## Audit-Trail

Jede Ãœberschreibungsoperation wird mit vollstÃ¤ndigen Audit-Informationen verfolgt. Das Feld 'Grund' (Reason) bei jeder Ãœberschreibung liefert den Kontext, warum der benutzerdefinierte Wert angewendet wurde.

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## API-Endpunkte

Der TenantFeatures-Controller stellt 4 Endpunkte zur Verwaltung von mandantenspezifischen Ãœberschreibungen und aufgelÃ¶sten Werten bereit:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | Alle Ãœberschreibungen fÃ¼r einen bestimmten Mandanten auflisten | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | Eine Funktions-Ãœberschreibung fÃ¼r einen Mandanten festlegen oder aktualisieren | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | Eine Funktions-Ãœberschreibung entfernen (deaktivieren) | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | Alle aufgelÃ¶sten Funktionswerte fÃ¼r einen Mandanten abrufen (zeigt Quelle: Override/Edition/Default) | JWT | `features.view` |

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

## Best Practices

Befolgen Sie diese Richtlinien, um Ihr Ãœberschreibungssystem wartbar und Ã¼berprÃ¼fbar zu halten.

> [!WARNING]
> Ãœberschreibungen sollten sparsam eingesetzt werden. Wenn viele Mandanten dieselbe Ãœberschreibung benÃ¶tigen, ziehen Sie in Betracht, eine neue Edition zu erstellen. ÃœbermÃ¤ÃŸige Ãœberschreibungen machen das System schwerer zu verwalten und verursachen Wartungsschulden.

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Funktionen (Features)](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)

