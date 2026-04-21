# Функции (Features)

Управляемые возможности платформы с логическими, числовыми и строковыми типами значений.

Функции — это атомарные строительные блоки системы прав доступа. Каждая функция представляет собой управляемую возможность — логический переключатель, числовую квоту или строковую конфигурацию. Функции имеют стабильный системный ключ (Name), который никогда не меняется, что делает их безопасными для использования в коде.

## Сущность 'Функция'

Функция определяет управляемую возможность платформы. Поле Name — это стабильный системный ключ, используемый в коде; DisplayNameEn/DisplayNameAr — это пользовательские метки.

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

## Типы значений

Значения функций хранятся как строки, но интерпретируются в соответствии с их ValueType. Система проверяет значения на соответствие ожидаемому типу во время создания и обновления.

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
> Для числовых функций используйте -1, чтобы обозначить 'без ограничений'. FeatureCheckBehavior распознает -1 как специальное значение и никогда не блокирует запросы для функций с безлимитной квотой.

## Системные vs Пользовательские функции

NEXORA различает системные функции (инициализируются при запуске, доступны только для чтения) и пользовательские функции (создаются администраторами через API):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Инициализация функций (Seeding)

Системные функции автоматически инициализируются при запуске приложения с помощью EntitlementsStartupSeeder. Сидер проверяет, существует ли уже каждая системная функция (по имени), и создает только недостающие — существующие функции никогда не перезаписываются.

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

## Отслеживание квот (QuotaCounter)

Числовые функции поддерживают автоматический контроль квот через сущность QuotaCounter. FeatureCheckBehavior проверяет текущее использование относительно разрешенного лимита для каждой команды IRequireFeature, нацеленной на числовую функцию.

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

## Кэш функций

Разрешенные значения функций кэшируются в IFeatureCache, чтобы избежать запросов к базе данных при каждом обращении. Кэш инвалидируется всякий раз, когда изменяются функции редакции, модифицируется подписка или устанавливается/удаляется переопределение. В развертываниях микросервисов без модуля прав доступа NoOpFeatureCache считает все функции включенными.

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
> Кэш автоматически инвалидируется, когда: (1) изменяются функции редакции, (2) назначается/изменяется подписка, (3) устанавливается/удаляется переопределение. Ручная очистка кэша не требуется.

## Паттерн IRequireFeature

Чтобы скрыть любую CQRS команду за проверкой функции, просто реализуйте маркерный интерфейс IRequireFeature. FeatureCheckBehavior автоматически перехватывает запрос, разрешает значение функции тэнанта и отклоняет его, если функция отключена или квота превышена.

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

## API Эндпоинты

Контроллер Features предоставляет 5 CRUD эндпоинтов. Системные функции не могут быть удалены:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | Получить список всех функций (с пагинацией, фильтрацией по категории/типу) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Получить детали функции по ID | JWT | `features.view` |
| `POST` | `/api/v1/features` | Создать новую пользовательскую функцию | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Обновить метаданные функции (системные функции: только DefaultValue/Description) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Мягкое удаление пользовательской функции (системные функции удалить нельзя) | JWT | `features.delete` |

---

## See Also

- [Обзор прав доступа](../../technical-docs/09-modules/entitlements)
- [Редакции](../../technical-docs/09-modules/entitlements)
- [Переопределения функций (Overrides)](../../technical-docs/09-modules/entitlements)

