# Editionen

Benannte AbonnementplÃ¤ne mit FunktionsbÃ¼ndeln, Ãœberlaufrichtlinien (Overflow Policies), Versionierung und Rollout-Strategien.

Editionen sind benannte PlÃ¤ne (z. B. Basic, Pro, Enterprise), die Funktionswerte bÃ¼ndeln. Jeder Mandant abonniert eine Edition, die seinen Funktionszugriff bestimmt. Editionen unterstÃ¼tzen Versionierung mit kontrollierten Rollout-Strategien fÃ¼r die sichere Bereitstellung von Ã„nderungen.

## Editions-EntitÃ¤t

Eine Edition ist ein benannter Plan, der Funktionswerte bÃ¼ndelt. Systemeditionen werden von Plattform-Administratoren erstellt; Retail-Editionen werden von Reseller-Mandanten fÃ¼r ihre Unter-Mandanten erstellt.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| Name | string | Unique internal slug per platform (e.g. 'general-free', 'general-pro') |
| DisplayNameEn / DisplayNameAr | string? | Localized display titles shown in UI and pricing pages |
| Description | string? | Marketing description for the edition |
| Tagline | string? | Short marketing tagline (e.g. 'Best for growing teams') |
| RecommendationLabels | string? | JSON array of badge labels (e.g. ['Best Value', 'Most Popular']) |
| TierLevel | int | Hierarchical level (0 = Free, 1+ = premium) — used for upgrade/downgrade logic |
| IsSystem | bool | true = system-defined platform plan. false = reseller-defined retail plan |
| IsRetired | bool | When true, no new tenant assignments allowed (soft retirement) |
| EditionCategoryId | Guid? | Optional grouping for the plan picker UI on the signup flow |
| FallbackEditionId | Guid? | Downgrade target on subscription expiry. Null = tenant is suspended |
| OverflowPolicy | OverflowPolicy enum | Block | Warn | Allow — governs behavior when resource counts exceed new limits after downgrade |
| AllowMonthly / AllowYearly / AllowLifetime / AllowTrial | bool | Billing cycle toggles — controls which billing modes are available for this edition |
| IsSelfServiceEnabled | bool | When true, tenants can self-subscribe via Stripe Checkout. False = sales-assisted only |
| IsContactSalesOnly | bool | Enterprise plans where no Stripe Checkout is presented — sales contact required |
| IsFree | bool (computed) | Derived: true when no billing cycles AND no trial AND IsContactSalesOnly is false |
| TrialDurationDays | int | Length of the trial period in days (0 = no trial). Range: 1–730 |
| TrialIsFree | bool | true = 100% free trial. false = discounted trial (see TrialDiscountPercent) |
| TrialDiscountPercent | int | Discount during trial (0–100). Only meaningful when TrialIsFree = false |
| GracePeriodDays | int | Days after payment failure before subscription is suspended |
| MaxActiveSubscriptions | int | Global capacity cap for this edition. -1 = unlimited |
| CurrentVersion | int | Auto-incremented version number — incremented each time features are published |
| ConnectCommissionRate | decimal? | Stripe Connect platform commission rate. Null = use global default |
| StripeProductId | string? | Stripe product catalog ID — null until first sync |
| CreatedAt / UpdatedAt | DateTime | Audit timestamps |

<!-- Edition.cs (Domain Entity — simplified) -->
```csharp
public class Edition : AuditableEntity<Guid>
{
    public string Name { get; set; } = null!;           // internal slug (e.g. "basic", "pro")
    public string? DisplayNameEn { get; set; }          // localized display name
    public string? DisplayNameAr { get; set; }
    public string? Description { get; set; }
    public string? Tagline { get; set; }                // short marketing tagline
    public string? RecommendationLabels { get; set; }   // JSON badge labels (e.g. ["Best Value"])
    public int TierLevel { get; set; }                  // 0 = Free, 1+ = premium
    public bool IsSystem { get; set; }
    public bool IsRetired { get; set; }                 // no new assignments allowed
    public Guid? EditionCategoryId { get; set; }        // grouping for signup plan picker
    public Guid? FallbackEditionId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Block;

    // Billing Toggles
    public bool AllowMonthly { get; set; } = true;
    public bool AllowYearly { get; set; } = true;
    public bool AllowLifetime { get; set; } = true;
    public bool AllowTrial { get; set; } = true;
    public bool IsSelfServiceEnabled { get; set; } = true;
    public bool IsContactSalesOnly { get; set; }

    // Computed: free when no billing types enabled
    public bool IsFree => !AllowTrial && !AllowMonthly && !AllowYearly && !AllowLifetime && !IsContactSalesOnly;

    // Trial Configuration
    [Range(1, 730)]
    public int TrialDurationDays { get; set; } = 14;
    public bool TrialIsFree { get; set; } = true;
    [Range(0, 100)]
    public int TrialDiscountPercent { get; set; } = 100;  // int, not decimal

    public int GracePeriodDays { get; set; } = 0;
    public int MaxActiveSubscriptions { get; set; } = -1;  // -1 = unlimited
    public int CurrentVersion { get; set; } = 1;
    public decimal? ConnectCommissionRate { get; set; }    // Stripe Connect commission (null = global default)
    public string? StripeProductId { get; set; }           // null until first catalog sync

    public virtual ICollection<EditionFeature> Features { get; set; } = new List<EditionFeature>();
    public virtual ICollection<EditionPrice> Prices { get; set; } = new List<EditionPrice>();
    public virtual ICollection<EditionVersion> Versions { get; set; } = new List<EditionVersion>();
    public ICollection<EditionPromotion> Promotions { get; set; } = new List<EditionPromotion>();
}
```

## System- vs. Retail-Editionen

SCRIPE unterstÃ¼tzt zwei Arten von Editionen: Systemeditionen, die von Plattformadministratoren erstellt werden und fÃ¼r alle Mandanten sichtbar sind, und Retail-Editionen, die von Reseller-Mandanten nur fÃ¼r deren Unter-Mandanten erstellt werden.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Mandanten-Administratoren sehen nur Systemeditionen sowie ihre eigenen Retail-Editionen. Dies stellt die Editions-Isolation zwischen Reseller-Mandanten sicher.

## Standardmäßige System-Editionen

Die Plattform initialisiert beim Start zwei Standard-Systemeditionen über den EditionSeeder, um Standardlimits für Funktionen festzulegen.

| Edition | Description | Included Features & Limits |
| --- | --- | --- |
| Free | TierLevel = 0. Default fallback plan for all tenants upon subscription expiry. Permanent $0 plan. | 5 Admins, 3 Roles, 1 User Group, 0 child tenants, 256MB storage, 10MB upload limit. Two-Factor Authentication and External Auth are disabled. |
| Standard | TierLevel = 1. Premium plan enabling advanced administrative and organization capabilities. | 50 Admins, 10 Roles, 5 User Groups, 5 child tenants, 5GB storage, 25MB upload limit. Two-Factor Authentication and External Auth are enabled. |

## Ãœberlaufrichtlinie (Overflow Policy)

Wenn ein Mandant auf eine Edition mit niedrigeren Limits herabgestuft wird, kÃ¶nnen seine vorhandenen Ressourcen die neuen Limits Ã¼berschreiten. Die Ãœberlaufrichtlinie bestimmt, was passiert:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## Editions-Funktionen

Jede Edition enthÃ¤lt eine Reihe von EditionFeature-DatensÃ¤tzen, die Funktionen ihren Werten innerhalb dieses Plans zuordnen. Funktionen, die in einer Edition nicht explizit festgelegt sind, greifen auf Feature.DefaultValue zurÃ¼ck.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Funktionen, die in einer Edition nicht explizit festgelegt sind, greifen auf Feature.DefaultValue zurÃ¼ck. Sie mÃ¼ssen nur Funktionen konfigurieren, die vom globalen Standard abweichen.

## Editions-Versionen

Editions-Versionen bieten ein Versionierungs- und Rollout-System fÃ¼r FunktionsÃ¤nderungen. Anstatt Funktionen direkt zu Ã¤ndern, kÃ¶nnen Administratoren eine neue Version (Snapshot) erstellen, eine Rollout-Strategie wÃ¤hlen und diese verÃ¶ffentlichen.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## Rollout-Strategien

Beim VerÃ¶ffentlichen einer Editionsversion wÃ¤hlen Administratoren aus, wie die Ã„nderungen fÃ¼r abonnierte Mandanten bereitgestellt werden:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## Jetzt anwenden vs. Als Version speichern

SCRIPE bietet zwei MÃ¶glichkeiten, Editionsfunktionen zu aktualisieren, die jeweils fÃ¼r unterschiedliche Szenarien geeignet sind:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> Verwenden Sie 'Jetzt anwenden' fÃ¼r dringende Fehlerbehebungen und kleine Ã„nderungen. Verwenden Sie 'Als Version speichern' fÃ¼r grÃ¶ÃŸere Planaktualisierungen, die einen gestaffelten Rollout und einen Audit-Trail benÃ¶tigen.

## API-Endpunkte

Der Editions-Controller stellt 11 Endpunkte zur Verwaltung von Editionen, deren Funktionen und dem Versionslebenszyklus bereit:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | Alle Editionen auflisten (paginiert, filterbar) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Editionsdetails nach ID abrufen | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Eine neue Edition erstellen | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Editions-Metadaten aktualisieren | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Eine Edition weich lÃ¶schen (Soft-Delete) | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | FÃ¼r diese Edition konfigurierte Funktionen auflisten | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Funktionen fÃ¼r diese Edition festlegen/aktualisieren | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | FunktionsÃ¤nderungen sofort anwenden (keine Versionierung) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | Alle Versionen fÃ¼r diese Edition auflisten | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Eine neue Entwurfsversion mit Funktions-Snapshot erstellen | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Eine Entwurfsversion mit gewÃ¤hlter Rollout-Strategie verÃ¶ffentlichen | JWT | `editions.update` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Funktionen (Features)](../../technical-docs/09-modules/entitlements)

