# Funktionen (Features)

Steuerbare PlattformfÃ¤higkeiten mit Booleschen, Numerischen und String-Wertetypen.

Funktionen sind die atomaren Bausteine des Berechtigungssystems. Jede Funktion reprÃ¤sentiert eine steuerbare FÃ¤higkeit â€” einen booleschen Schalter, ein numerisches Kontingent (Quota) oder eine String-Konfiguration. Funktionen haben einen stabilen SystemschlÃ¼ssel (Name), der sich nie Ã¤ndert, sodass sie sicher im Code referenziert werden kÃ¶nnen.

## Funktions-EntitÃ¤t

Eine Funktion (Feature) definiert eine steuerbare PlattformfÃ¤higkeit. Das Feld Name ist ein stabiler SystemschlÃ¼ssel, der im Code verwendet wird; DisplayNameEn/DisplayNameAr sind benutzerorientierte Bezeichnungen.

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

## Wertetypen

Funktionswerte werden als Strings gespeichert, aber gemÃ¤ÃŸ ihrem ValueType interpretiert. Das System validiert Werte bei der Erstellung und Aktualisierung gegen den erwarteten Typ.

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
> Verwenden Sie fÃ¼r numerische Funktionen -1, um 'unbegrenzt' darzustellen. Das FeatureCheckBehavior erkennt -1 als Spezialwert und blockiert niemals Anfragen fÃ¼r Funktionen mit einem unbegrenzten Kontingent.

## System- vs. Benutzerdefinierte Funktionen

SCRIPE unterscheidet zwischen Systemfunktionen (beim Start geseeded, schreibgeschÃ¼tzt) und benutzerdefinierten Funktionen (von Administratoren via API erstellt):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Feature-Seeding

Systemfunktionen werden beim Anwendungsstart automatisch vom EntitlementsStartupSeeder geseeded. Der Seeder prÃ¼ft, ob jede Systemfunktion bereits existiert (nach Name) und erstellt nur fehlende â€” vorhandene Funktionen werden niemals Ã¼berschrieben.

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

## Kontingentverfolgung (QuotaCounter)

Numerische Funktionen unterstÃ¼tzen die automatische Kontingentdurchsetzung Ã¼ber die QuotaCounter-EntitÃ¤t. Das FeatureCheckBehavior vergleicht die aktuelle Nutzung mit dem ermittelten Limit fÃ¼r jeden IRequireFeature-Befehl, der auf eine numerische Funktion abzielt.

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

## Feature-Cache

AufgelÃ¶ste Funktionswerte werden im IFeatureCache zwischengespeichert, um Datenbankabfragen bei jeder Anfrage zu vermeiden. Der Cache wird invalidiert, wenn sich die Funktionen einer Edition Ã¤ndern, ein Abonnement geÃ¤ndert wird oder eine Ãœberschreibung festgelegt/entfernt wird. In Microservice-Deployments ohne das Berechtigungsmodul behandelt ein NoOpFeatureCache alle Funktionen als aktiviert.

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
> Der Cache wird automatisch invalidiert, wenn: (1) die Funktionen einer Edition geÃ¤ndert werden, (2) ein Abonnement zugewiesen/geÃ¤ndert wird, (3) eine Ãœberschreibung festgelegt/entfernt wird. Ein manuelles Cache-Busting ist nicht erforderlich.

## IRequireFeature-Muster

Um einen beliebigen CQRS-Befehl hinter einer FunktionsprÃ¼fung zu verbergen, implementieren Sie einfach die IRequireFeature-Marker-Schnittstelle. Das FeatureCheckBehavior fÃ¤ngt die Anfrage automatisch ab, lÃ¶st den Funktionswert des Mandanten auf und lehnt sie ab, falls deaktiviert oder Ã¼ber dem Kontingent.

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

## API-Endpunkte

Der Features-Controller stellt 5 CRUD-Endpunkte bereit. Systemfunktionen kÃ¶nnen nicht gelÃ¶scht werden:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | Alle Funktionen auflisten (paginiert, filterbar nach Kategorie/Typ) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Funktionsdetails nach ID abrufen | JWT | `features.view` |
| `POST` | `/api/v1/features` | Eine neue benutzerdefinierte Funktion erstellen | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Funktions-Metadaten aktualisieren (Systemfunktionen: nur DefaultValue/Description) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Eine benutzerdefinierte Funktion weich lÃ¶schen (Systemfunktionen kÃ¶nnen nicht gelÃ¶scht werden) | JWT | `features.delete` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Editionen](../../technical-docs/09-modules/entitlements)
- [Funktions-Ãœberschreibungen (Overrides)](../../technical-docs/09-modules/entitlements)

