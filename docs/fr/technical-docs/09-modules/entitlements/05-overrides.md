# Surcharges de FonctionnalitÃ©s (Overrides)

Personnalisation des valeurs de fonctionnalitÃ©s par locataire qui contourne les valeurs par dÃ©faut de l'Ã©dition.

Les Surcharges (Overrides) de fonctionnalitÃ©s permettent aux administrateurs de la plateforme de personnaliser les valeurs des fonctionnalitÃ©s pour des locataires individuels, indÃ©pendamment de leur Ã©dition souscrite. Les surcharges ont la plus haute prioritÃ© dans la chaÃ®ne de rÃ©solution, ce qui les rend parfaites pour des accords commerciaux sur mesure, des promotions spÃ©ciales ou des exceptions ponctuelles.

## EntitÃ© Surcharge

Un TenantFeatureOverride dÃ©finit une valeur personnalisÃ©e pour une fonctionnalitÃ© spÃ©cifique sur un locataire spÃ©cifique. Il inclut un champ optionnel Reason (Raison) Ã  des fins d'audit.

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

## PrioritÃ© de RÃ©solution

Les surcharges se trouvent en haut de la chaÃ®ne de rÃ©solution. Lorsque le systÃ¨me rÃ©sout une valeur de fonctionnalitÃ© pour un locataire, il vÃ©rifie d'abord l'existence d'une surcharge :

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

## ScÃ©narios d'Utilisation

Les scÃ©narios rÃ©els suivants montrent quand les surcharges apportent le plus de valeur :

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## DÃ©finir une Surcharge

Pour dÃ©finir une surcharge, envoyez une requÃªte POST Ã  l'endpoint des fonctionnalitÃ©s du locataire avec l'ID de la fonctionnalitÃ©, la valeur personnalisÃ©e et une raison optionnelle Ã  des fins d'audit.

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
> Incluez toujours une raison lors de la dÃ©finition des surcharges â€” cela donne du sens aux pistes d'audit et aide les futurs administrateurs Ã  comprendre pourquoi la surcharge a Ã©tÃ© appliquÃ©e.

## Endpoint des FonctionnalitÃ©s RÃ©solues

L'endpoint GET /api/v1/tenants/{tenantId}/features/resolved renvoie la valeur finale et effective de chaque fonctionnalitÃ© pour un locataire donnÃ©. Il affiche la source de rÃ©solution (Surcharge, Ã‰dition ou DÃ©faut) pour chaque entrÃ©e, facilitant ainsi le dÃ©bogage et l'audit.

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

## Surcharges Expirables

Les surcharges peuvent avoir une date d'expiration (ExpiresAt) optionnelle. Lorsque la date d'expiration est passÃ©e, la surcharge est automatiquement dÃ©sactivÃ©e et la fonctionnalitÃ© revient Ã  la valeur de l'Ã©dition (ou Ã  la valeur par dÃ©faut globale).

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
> Les surcharges expirÃ©es sont dÃ©sactivÃ©es de maniÃ¨re logique (IsActive = false), et non supprimÃ©es. Cela prÃ©serve la piste d'audit et permet une rÃ©activation si nÃ©cessaire.

## Piste d'Audit

Chaque opÃ©ration de surcharge est suivie avec des informations d'audit complÃ¨tes. Le champ Raison (Reason) de chaque surcharge fournit le contexte expliquant pourquoi la valeur personnalisÃ©e a Ã©tÃ© appliquÃ©e.

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## Points de terminaison API (Endpoints)

Le contrÃ´leur TenantFeatures expose 4 endpoints pour gÃ©rer les surcharges par locataire et les valeurs rÃ©solues :

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | Lister toutes les dÃ©rogations pour un locataire spÃ©cifique | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | DÃ©finir ou mettre Ã  jour une dÃ©rogation de fonctionnalitÃ© pour un locataire | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | Supprimer (dÃ©sactiver) une dÃ©rogation de fonctionnalitÃ© | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | Obtenir toutes les valeurs de fonctionnalitÃ©s rÃ©solues pour un locataire (affiche la source : DÃ©rogation/Ã‰dition/DÃ©faut) | JWT | `features.view` |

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

## Bonnes Pratiques

Suivez ces directives pour garder votre systÃ¨me de surcharges maintenable et auditable.

> [!WARNING]
> Les surcharges doivent Ãªtre utilisÃ©es avec parcimonie. Si de nombreux locataires ont besoin de la mÃªme surcharge, envisagez plutÃ´t de crÃ©er une nouvelle Ã©dition. L'abus de surcharges rend le systÃ¨me plus difficile Ã  gÃ©rer et crÃ©e une dette technique de maintenance.

---

## See Also

- [AperÃ§u des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [FonctionnalitÃ©s (Features)](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)

