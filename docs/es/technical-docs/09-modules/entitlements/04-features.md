# Funciones (Features)

Capacidades de la plataforma controlables con tipos de valor Booleanos, Numéricos y de Cadena (String).

Las Funciones son los bloques de construcción básicos del sistema de Derechos. Cada función representa una capacidad controlable: un interruptor booleano, una cuota numérica o una configuración de cadena. Las funciones tienen una clave de sistema estable (Name) que nunca cambia, lo que las hace seguras para referenciarlas en el código.

## Entidad de Función

Una Función define una capacidad controlable de la plataforma. El campo Name es una clave de sistema estable utilizada en el código; DisplayNameEn/DisplayNameAr son etiquetas orientadas al usuario.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Unique system key (e.g. 'Chat.Enabled', 'MaxAdmins') |
| DisplayName | string | Human-readable name for UI display |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g. 'Communication', 'Security', 'Limits') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted) |
| IsVisible | bool | Whether to show this feature in the admin UI |
| MinValue | string? | Minimum allowed value (for Numeric type) |
| MaxValue | string? | Maximum allowed value (for Numeric type, -1 = unlimited) |
| AllowedValues | string? | Comma-separated valid values (for String type) |
| SortOrder | int | Display order in feature list |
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

## Tipos de Valor

Los valores de las funciones se almacenan como cadenas (strings) pero se interpretan según su ValueType. El sistema valida los valores frente al tipo esperado en el momento de la creación y actualización.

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
> Para funciones Numéricas, use -1 para representar 'ilimitado'. FeatureCheckBehavior reconoce -1 como un valor especial y nunca bloquea las solicitudes de funciones con una cuota ilimitada.

## Funciones del Sistema vs Personalizadas

NEXORA distingue entre funciones del sistema (creadas al inicio, de solo lectura) y funciones personalizadas (creadas por los administradores a través de la API):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Sembrado de Funciones (Seeding)

Las funciones del sistema se siembran automáticamente al inicio de la aplicación mediante EntitlementsStartupSeeder. El sembrador verifica si cada función del sistema ya existe (por Nombre) y solo crea las que faltan: las funciones existentes nunca se sobrescriben.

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

## Seguimiento de Cuotas (QuotaCounter)

Las funciones numéricas admiten la aplicación automática de cuotas a través de la entidad QuotaCounter. El FeatureCheckBehavior verifica el uso actual frente al límite resuelto para cada comando IRequireFeature que se dirija a una función numérica.

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| FeatureName | string | The numeric feature being tracked |
| CurrentUsage | int | Current resource count |
| LastUpdated | DateTime | When usage was last updated |

<!-- Quota Enforcement Flow -->
```csharp
// Inside FeatureCheckBehavior for Numeric features:
if (resolved.ValueType == FeatureValueType.Numeric)
{
    var limit = int.Parse(resolved.Value);
    
    if (limit == -1) 
        return await next(); // -1 = unlimited, skip check
    
    var counter = await _quotaCounterProvider.GetCounter(tenantId, featureName);
    
    if (counter.CurrentUsage >= limit)
    {
        return Result.Forbidden(
            $"Quota exceeded: {featureName} " +
            $"(usage: {counter.CurrentUsage}, limit: {limit})");
    }
    
    // Increment counter after successful operation
    await _quotaCounterProvider.Increment(tenantId, featureName);
    
    return await next();
}
```

## Caché de Funciones

Los valores de las funciones resueltas se almacenan en caché en IFeatureCache para evitar consultas a la base de datos en cada solicitud. La caché se invalida cada vez que cambian las funciones de una edición, se modifica una suscripción o se establece/elimina una sobreescritura. En implementaciones de microservicios sin el módulo de Derechos, un NoOpFeatureCache trata todas las funciones como habilitadas.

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
> La caché se invalida automáticamente cuando: (1) se modifican las funciones de una edición, (2) se asigna/cambia una suscripción, (3) se establece/elimina una sobreescritura. No se necesita limpieza manual de caché.

## Patrón IRequireFeature

Para restringir cualquier comando CQRS detrás de una verificación de función, simplemente implemente la interfaz de marcado IRequireFeature. El FeatureCheckBehavior intercepta automáticamente la solicitud, resuelve el valor de la función del inquilino y la rechaza si está deshabilitada o supera la cuota.

<!-- Using IRequireFeature -->
```csharp
// Step 1: Mark your command
public class SendBulkEmailCommand : IRequest<Result>, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is false for the tenant → 403 Forbidden
// If "BulkEmail.Enabled" is true → command proceeds normally

// For numeric features with quotas:
public class CreateProjectCommand : IRequest<Result<Guid>>, IRequireFeature
{
    public string RequiredFeatureName => "MaxProjects";
    
    // FeatureCheckBehavior checks: current_projects < MaxProjects limit
    // If over limit → 403 "Quota exceeded"
    // If under limit → auto-increment QuotaCounter + proceed
}
```

## Puntos de Conexión API (Endpoints)

El controlador de Funciones expone 5 endpoints CRUD. Las funciones del sistema no se pueden eliminar:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | Listar todas las funciones (paginado, filtrable por categoría/tipo) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Obtener detalles de la función por ID | JWT | `features.view` |
| `POST` | `/api/v1/features` | Crear una nueva función personalizada | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Actualizar metadatos de la función (funciones del sistema: solo DefaultValue/Description) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Eliminado lógico de una función personalizada (las funciones del sistema no se pueden eliminar) | JWT | `features.delete` |

---

## See Also

- [Resumen de Derechos](../../technical-docs/09-modules/entitlements)
- [Ediciones](../../technical-docs/09-modules/entitlements)
- [Sobreescritura de Funciones (Overrides)](../../technical-docs/09-modules/entitlements)

