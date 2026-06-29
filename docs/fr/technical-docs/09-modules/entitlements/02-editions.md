# Ã‰ditions

Plans d'abonnement nommÃ©s avec regroupements de fonctionnalitÃ©s, politiques de dÃ©passement (overflow), versionnage et stratÃ©gies de dÃ©ploiement.

Les Ã‰ditions sont des plans nommÃ©s (ex. Basic, Pro, Enterprise) qui regroupent des valeurs de fonctionnalitÃ©s. Chaque locataire souscrit Ã  une Ã©dition, ce qui dÃ©termine son accÃ¨s aux fonctionnalitÃ©s. Les Ã©ditions prennent en charge le versionnage avec des stratÃ©gies de dÃ©ploiement contrÃ´lÃ©es pour une mise en production sÃ©curisÃ©e des changements.

## EntitÃ© Ã‰dition

Une Ã‰dition est un plan nommÃ© qui regroupe des valeurs de fonctionnalitÃ©s. Les Ã©ditions systÃ¨me sont crÃ©Ã©es par les administrateurs de la plateforme ; les Ã©ditions de dÃ©tail (retail) sont crÃ©Ã©es par les locataires revendeurs pour leurs sous-locataires.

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

## Ã‰ditions SystÃ¨me vs DÃ©tail (Retail)

SCRIPE prend en charge deux types d'Ã©ditions : Les Ã©ditions SystÃ¨me, crÃ©Ã©es par les administrateurs de la plateforme et visibles par tous les locataires, et les Ã©ditions de DÃ©tail (Retail), crÃ©Ã©es par les locataires revendeurs uniquement pour leurs sous-locataires.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Les administrateurs de locataires ne voient que les Ã©ditions systÃ¨me plus leurs propres Ã©ditions de dÃ©tail. Cela garantit l'isolation des Ã©ditions entre les locataires revendeurs.

## Éditions système prédéfinies

La plateforme initialise deux éditions système standard au démarrage via EditionSeeder, établissant les limites par défaut des fonctionnalités.

| Edition | Description | Included Features & Limits |
| --- | --- | --- |
| Free | TierLevel = 0. Default fallback plan for all tenants upon subscription expiry. Permanent $0 plan. | 5 Admins, 3 Roles, 1 User Group, 0 child tenants, 256MB storage, 10MB upload limit. Two-Factor Authentication and External Auth are disabled. |
| Standard | TierLevel = 1. Premium plan enabling advanced administrative and organization capabilities. | 50 Admins, 10 Roles, 5 User Groups, 5 child tenants, 5GB storage, 25MB upload limit. Two-Factor Authentication and External Auth are enabled. |

## Politique de DÃ©passement (Overflow Policy)

Lorsqu'un locataire passe Ã  une Ã©dition avec des limites infÃ©rieures (rÃ©trogradation), ses ressources existantes peuvent dÃ©passer les nouvelles limites. La politique de dÃ©passement dÃ©termine ce qui se passe :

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

## FonctionnalitÃ©s de l'Ã‰dition

Chaque Ã©dition contient un ensemble d'enregistrements EditionFeature qui associent les fonctionnalitÃ©s Ã  leurs valeurs au sein de ce plan. Les fonctionnalitÃ©s qui ne sont pas explicitement dÃ©finies dans une Ã©dition reviennent Ã  Feature.DefaultValue.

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
> Les fonctionnalitÃ©s non dÃ©finies explicitement dans une Ã©dition reviennent Ã  Feature.DefaultValue. Vous n'avez besoin de configurer que les fonctionnalitÃ©s qui diffÃ¨rent de la valeur par dÃ©faut globale.

## Versions de l'Ã‰dition

Les Versions d'Ã‰dition fournissent un systÃ¨me de versionnage et de dÃ©ploiement pour les changements de fonctionnalitÃ©s. Au lieu de modifier les fonctionnalitÃ©s directement, les administrateurs peuvent crÃ©er une nouvelle version (instantanÃ©), choisir une stratÃ©gie de dÃ©ploiement et la publier.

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

## StratÃ©gies de DÃ©ploiement

Lors de la publication d'une version d'Ã©dition, les administrateurs choisissent comment les changements sont dÃ©ployÃ©s pour les locataires abonnÃ©s :

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## Appliquer Maintenant vs Enregistrer comme Version

SCRIPE offre deux faÃ§ons de mettre Ã  jour les fonctionnalitÃ©s d'une Ã©dition, chacune adaptÃ©e Ã  des scÃ©narios diffÃ©rents :

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> Utilisez 'Appliquer Maintenant' pour les correctifs urgents et les petits changements. Utilisez 'Enregistrer comme Version' pour les mises Ã  jour majeures du plan qui nÃ©cessitent un dÃ©ploiement progressif et une piste d'audit.

## Points de terminaison API (Endpoints)

Le contrÃ´leur des Ã‰ditions expose 11 endpoints pour gÃ©rer les Ã©ditions, leurs fonctionnalitÃ©s et le cycle de vie des versions :

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | Lister toutes les Ã©ditions (paginÃ©, filtrable) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Obtenir les dÃ©tails de l'Ã©dition par ID | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | CrÃ©er une nouvelle Ã©dition | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Mettre Ã  jour les mÃ©tadonnÃ©es de l'Ã©dition | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Suppression logique (soft-delete) d'une Ã©dition | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | Lister les fonctionnalitÃ©s configurÃ©es pour cette Ã©dition | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | DÃ©finir/mettre Ã  jour les fonctionnalitÃ©s pour cette Ã©dition | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Appliquer les changements de fonctionnalitÃ©s immÃ©diatement (sans versionnage) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | Lister toutes les versions pour cette Ã©dition | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | CrÃ©er un nouveau brouillon de version avec un instantanÃ© des fonctionnalitÃ©s | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Publier une version brouillon avec la stratÃ©gie de dÃ©ploiement choisie | JWT | `editions.update` |

---

## See Also

- [AperÃ§u des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [FonctionnalitÃ©s (Features)](../../technical-docs/09-modules/entitlements)

