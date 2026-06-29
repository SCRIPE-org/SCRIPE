# FonctionnalitÃ©s (Features)

CapacitÃ©s contrÃ´lables de la plateforme avec des types de valeurs BoolÃ©en, NumÃ©rique et ChaÃ®ne de caractÃ¨res.

Les fonctionnalitÃ©s sont les Ã©lÃ©ments de base atomiques du systÃ¨me de Droits. Chaque fonctionnalitÃ© reprÃ©sente une capacitÃ© contrÃ´lable â€” un commutateur boolÃ©en, un quota numÃ©rique ou une configuration textuelle. Les fonctionnalitÃ©s ont une clÃ© systÃ¨me stable (Name) qui ne change jamais, ce qui permet de les rÃ©fÃ©rencer en toute sÃ©curitÃ© dans le code.

## EntitÃ© FonctionnalitÃ©

Une FonctionnalitÃ© (Feature) dÃ©finit une capacitÃ© contrÃ´lable de la plateforme. Le champ Name est une clÃ© systÃ¨me stable utilisÃ©e dans le code ; DisplayNameEn/DisplayNameAr sont des libellÃ©s destinÃ©s aux utilisateurs.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| Name | string | Unique system key (e.g., 'Identity.MaxAdminsPerTenant') |
| DisplayNameEn / DisplayNameAr | string | Localized titles for display in the UI |
| Module | string | Which module owns this feature (e.g., 'Identity', 'Chat', 'ERP') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g., 'Security', 'Limits') |
| SortOrder | int | Display order in the feature list |
| IsVisibleInUI | bool | If false, hidden from edition management UI (internal-only) |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted via API) |
| IsMarketingOnly | bool | If true, shown on pricing cards but not enforced by runtime checks |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## Types de Valeurs

Les valeurs des fonctionnalitÃ©s sont stockÃ©es sous forme de chaÃ®nes (strings) mais interprÃ©tÃ©es selon leur ValueType. Le systÃ¨me valide les valeurs par rapport au type attendu lors de la crÃ©ation et de la mise Ã  jour.

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> Pour les fonctionnalitÃ©s NumÃ©riques, utilisez -1 pour reprÃ©senter 'illimitÃ©'. Le FeatureCheckBehavior reconnaÃ®t -1 comme une valeur spÃ©ciale et ne bloque jamais les requÃªtes pour les fonctionnalitÃ©s ayant un quota illimitÃ©.

## FonctionnalitÃ©s SystÃ¨me vs PersonnalisÃ©es

SCRIPE fait la distinction entre les fonctionnalitÃ©s systÃ¨me (insÃ©rÃ©es au dÃ©marrage, en lecture seule) et les fonctionnalitÃ©s personnalisÃ©es (crÃ©Ã©es par les administrateurs via l'API) :

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Initialisation des FonctionnalitÃ©s (Seeding)

Les fonctionnalitÃ©s systÃ¨me sont automatiquement initialisÃ©es (seeded) au dÃ©marrage de l'application par EntitlementsStartupSeeder. L'initialiseur vÃ©rifie si chaque fonctionnalitÃ© systÃ¨me existe dÃ©jÃ  (par son Nom) et ne crÃ©e que celles qui manquent â€” les fonctionnalitÃ©s existantes ne sont jamais Ã©crasÃ©es.

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## Suivi des Quotas (QuotaCounter)

Les fonctionnalitÃ©s numÃ©riques prennent en charge l'application automatique des quotas via l'entitÃ© QuotaCounter. Le FeatureCheckBehavior vÃ©rifie l'utilisation actuelle par rapport Ã  la limite rÃ©solue pour chaque commande IRequireFeature ciblant une fonctionnalitÃ© numÃ©rique.

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| ResourceType | string | The feature/resource type being tracked (e.g. Identity.MaxAdminsPerTenant) |
| Used | int | Current confirmed resource count in the database |
| Reserved | int | Active slot reservations for in-flight requests |
| Max | int | Specific tenant limit resolved from plans or settings (-1 = unlimited) |
| PoolRootTenantId | Guid? | Root tenant ID if this resource is shared across sibling tenants in a pool |
| PoolMax | int | Maximum total limit allowed across the entire pool (-1 = unlimited) |

<!-- TenantQuotaService Gating Flow -->
```csharp
// Inside TenantQuotaService.cs:
public async Task<bool> IsQuotaAvailableAsync(
    Guid tenantId, 
    string featureName, 
    int currentUsage, 
    CancellationToken ct = default)
{
    // Concurrency Protection: acquire row-level lock on the tenant
    await _tenantRepository.LockTenantForQuotaAsync(tenantId, ct);

    // Resolve: 1. IFeatureChecker limit, 2. Fallback to legacy TenantSettings, 3. -1 fallback
    var limit = await GetEffectiveLimitAsync(tenantId, featureName, ct);
    if (limit == -1) 
        return true; 
        
    return currentUsage < limit;
}
```

## Cache des FonctionnalitÃ©s

Les valeurs de fonctionnalitÃ©s rÃ©solues sont mises en cache dans le IFeatureCache pour Ã©viter des requÃªtes Ã  la base de donnÃ©es Ã  chaque demande. Le cache est invalidÃ© chaque fois que les fonctionnalitÃ©s d'une Ã©dition changent, qu'un abonnement est modifiÃ© ou qu'une surcharge est dÃ©finie/supprimÃ©e. Dans les dÃ©ploiements de microservices sans le module des Droits, un NoOpFeatureCache traite toutes les fonctionnalitÃ©s comme activÃ©es.

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> Le cache est automatiquement invalidÃ© lorsque : (1) les fonctionnalitÃ©s d'une Ã©dition sont modifiÃ©es, (2) un abonnement est attribuÃ©/modifiÃ©, (3) une surcharge est dÃ©finie/supprimÃ©e. Aucune purge manuelle du cache n'est nÃ©cessaire.

## ModÃ¨le IRequireFeature

Pour conditionner n'importe quelle commande CQRS derriÃ¨re une vÃ©rification de fonctionnalitÃ©, implÃ©mentez simplement l'interface de marquage IRequireFeature. Le FeatureCheckBehavior intercepte automatiquement la requÃªte, rÃ©sout la valeur de la fonctionnalitÃ© pour le locataire, et la rejette si elle est dÃ©sactivÃ©e ou si le quota est dÃ©passÃ©.

<!-- Using Feature Gates & Quota Gating -->
```csharp
// ─── Boolean Feature Gate (IRequireFeature) ───
// Step 1: Mark your command
public class SendBulkEmailCommand : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is resolved to false → returns 403 Forbidden
// If resolved to true → command proceeds normally to the handler


// ─── Numeric Feature Quota (Handler Enforcement) ───
// For numeric features with resource limits, validate quotas in the handler:
public class CreateAdminCommandHandler : IRequestHandler<CreateAdminCommand, Result<Guid>>
{
    private readonly ITenantQuotaService _quotaService;
    private readonly IQuotaCounterRepository _quotaCounterRepository;

    public async Task<Result<Guid>> Handle(CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Validate quota availability (concurrency-safe via LockTenantForQuotaAsync)
        var isAvailable = await _quotaService.IsQuotaAvailableAsync(request.TenantId, "Identity.MaxAdminsPerTenant", currentUsage, ct);
        if (!isAvailable) 
            return Result.Failure(Error.Forbidden("Admin limit exceeded"));

        // 2. Atomically reserve slot in repository
        var reserved = await _quotaCounterRepository.TryReserveSlotAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
        if (!reserved) 
            return Result.Failure(Error.Forbidden("Admin limit exceeded"));

        try
        {
            // Provision resource...
            await _quotaCounterRepository.ConfirmReservationAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
            return Result.Success(adminId);
        }
        catch
        {
            // Rollback reservation on failure
            await _quotaCounterRepository.ReleaseReservationAsync(request.TenantId, "Identity.MaxAdminsPerTenant", ct);
            throw;
        }
    }
}
```

## Points de terminaison API (Endpoints)

Le contrÃ´leur des FonctionnalitÃ©s expose 5 endpoints CRUD. Les fonctionnalitÃ©s systÃ¨me ne peuvent pas Ãªtre supprimÃ©es :

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | Lister toutes les fonctionnalitÃ©s (paginÃ©, filtrable par catÃ©gorie/type) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Obtenir les dÃ©tails de la fonctionnalitÃ© par ID | JWT | `features.view` |
| `POST` | `/api/v1/features` | CrÃ©er une nouvelle fonctionnalitÃ© personnalisÃ©e | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Mettre Ã  jour les mÃ©tadonnÃ©es de la fonctionnalitÃ© (fonctionnalitÃ©s systÃ¨me : DefaultValue/Description uniquement) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Suppression logique d'une fonctionnalitÃ© personnalisÃ©e (les fonctionnalitÃ©s systÃ¨me ne peuvent pas Ãªtre supprimÃ©es) | JWT | `features.delete` |

---

## See Also

- [AperÃ§u des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [Ã‰ditions](../../technical-docs/09-modules/entitlements)
- [Surcharges de FonctionnalitÃ©s (Overrides)](../../technical-docs/09-modules/entitlements)

