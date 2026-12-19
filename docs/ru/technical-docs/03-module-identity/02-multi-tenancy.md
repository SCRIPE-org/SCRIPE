# Мультитенантность (Multi-Tenancy)

Изоляция данных на уровне строк, иерархия тенантов, настройки каждого тенанта и брендирование.

SCRIPE поддерживает полную мультитенантность с изоляцией данных на уровне строк с использованием глобальных фильтров запросов EF Core.

## Архитектура

Изоляция данных на уровне строк достигается динамически с помощью глобальных фильтров запросов EF Core. Базовый контекст базы данных динамически создает фильтры запросов, ограничивающие доступ текущим активным тенантом (`CurrentTenantId`) или общесистемными записями (`TenantId == null`). Вместо фиксации статического значения во время компиляции, EF Core динамически оценивает контекст активного тенанта при каждом выполнении запроса.

<!-- BaseDbContext.cs (EF Core Global Filters) -->
```csharp
protected void ApplyTenantFilters(ModelBuilder modelBuilder)
{
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        var tenantIdProperty = entityType.FindProperty("TenantId");
        var tenantIdClrType = tenantIdProperty?.ClrType;

        if (tenantIdClrType == typeof(Guid) || tenantIdClrType == typeof(Guid?))
        {
            var method = typeof(BaseDbContext)
                .GetMethod(
                    nameof(ApplyTenantFilterForEntity),
                    System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance
                )!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(this, new object[] { modelBuilder, tenantIdClrType });
        }
    }
}

private void ApplyTenantFilterForEntity<TEntity>(ModelBuilder modelBuilder, Type tenantIdClrType)
    where TEntity : class
{
    var parameter = Expression.Parameter(typeof(TEntity), "e");
    var tenantId = CreateTenantIdExpression(parameter, tenantIdClrType);
    var currentTenantId = Expression.Property(
        Expression.Constant(this),
        typeof(BaseDbContext).GetProperty(
            nameof(CurrentTenantId),
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic
        )!
    );

    // e.TenantId == null || e.TenantId == this.CurrentTenantId
    var tenantFilterBody = Expression.OrElse(
        Expression.Equal(tenantId, Expression.Constant(null, typeof(Guid?))),
        Expression.Equal(tenantId, currentTenantId)
    );

    var entityBuilder = modelBuilder.Entity<TEntity>();

    foreach (var existingFilter in entityBuilder.Metadata.GetDeclaredQueryFilters())
    {
        var existingExpression = existingFilter.Expression;
        if (existingExpression is null) continue;

        var existingBody = new ParameterReplaceVisitor(
            existingExpression.Parameters[0],
            parameter
        ).Visit(existingExpression.Body)!;

        tenantFilterBody = Expression.AndAlso(existingBody, tenantFilterBody);
    }

    entityBuilder.HasQueryFilter(
        Expression.Lambda<Func<TEntity, bool>>(tenantFilterBody, parameter)
    );
}
```

**Multi-Tenant Data Isolation & Context Resolution**

```mermaid
graph TD
    req["Incoming Request"]
    context(["X-Tenant-Context Header?"])
    perm{{"Verify tenants.drill_down Permission"}}
    decrypt(["AES Decrypt & Overwrite CurrentTenantId"])
    jwt(["Extract TenantId from JWT Claims"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @CurrentTenantId OR TenantId IS NULL"])
    req --> context
    context -->|"Header Present"| perm
    perm -->|"Permitted"| decrypt
    context -->|"Header Absent"| jwt
    jwt --> filter
    decrypt --> filter
    filter --> db
```

Системные администраторы не обходят границы данных тенанта неявно. Для обхода требуется действие детализации (drill-down), при котором клиентское приложение прикрепляет зашифрованный ID целевого тенанта в заголовке `X-Tenant-Context`. Брандмауэр промежуточного ПО перехватывает запрос, проверяет наличие разрешения `tenants.drill_down`, расшифровывает заголовок с помощью AES и переопределяет контекст ID активного тенанта на время выполнения запроса.

<!-- CurrentUserService.cs (Admin Drill-Down Scoping) -->
```csharp
public Guid? ContextTenantId
{
    get
    {
        if (!HasPermission("tenants.drill_down")) return null;

        var header = _httpContextAccessor.HttpContext?.Request.Headers["X-Tenant-Context"];
        var contextTenantStr = header?.ToString();
        if (string.IsNullOrEmpty(contextTenantStr)) return null;

        var decryptedId = _idEncryptionService.TryDecrypt(contextTenantStr) ?? Guid.Empty;
        return decryptedId != Guid.Empty ? decryptedId : null;
    }
}

public Guid? TenantId => ContextTenantId.HasValue ? ContextTenantId.Value : _claimTenantId;
```

<!-- TenantContextMiddleware.cs (Middleware Firewall) -->
```csharp
var tenantContextHeader = context.Request.Headers["X-Tenant-Context"].FirstOrDefault();
if (!string.IsNullOrEmpty(tenantContextHeader))
{
    if (!currentUser.HasPermission("tenants.drill_down"))
    {
        context.Response.StatusCode = 403;
        await context.Response.WriteAsJsonAsync(new {
            error = "TENANT_CONTEXT_FORBIDDEN",
            message = "You do not have permission to switch tenant context. Missing: tenants.drill_down"
        });
        return;
    }
}
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Иерархия тенантов

Тенанты формируют древовидную структуру (ParentTenantId), что позволяет создавать филиалы и дочерние компании.

<!-- Tenant.cs Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK -> tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

Вместо использования сложных рекурсивных CTE-запросов, зависящих от конкретной СУБД, SCRIPE выстраивает иерархию тенантов при создании дочернего тенанта путем конкатенации материализованных путей (`HierarchyPath`) в формате `/{grandparent-id}/{parent-id}/`. Проверки происхождения и запросы поддерева потомков выполняются за константное время с использованием индексированных проверок строк (starts-with/contains), которые компилируются в высокопроизводительные SQL-запросы `LIKE`.

<!-- TenantHierarchyService.cs (Constant-Time Queries) -->
```csharp
// Descendant Verification (StartsWith path matching utilizes indexes)
public async Task<bool> IsDescendantOrSameAsync(Guid parentTenantId, Guid targetTenantId, CancellationToken ct = default)
{
    if (parentTenantId == targetTenantId) return true;

    var targetPath = await GetHierarchyPathAsync(targetTenantId, ct);
    if (string.IsNullOrEmpty(targetPath)) return false;

    return targetPath.Contains($"/{parentTenantId}/");
}

// Sub-tree Retrieval using StartsWith (LIKE 'path%')
public async Task<IReadOnlyList<Guid>> GetDescendantIdsAsync(Guid parentTenantId, CancellationToken ct = default)
{
    var parentPath = await GetHierarchyPathAsync(parentTenantId, ct);
    if (string.IsNullOrEmpty(parentPath)) return Array.Empty<Guid>();

    var descendants = await _tenantRepository.GetDescendantsAsync(parentPath, ct);
    return descendants.Select(t => t.Id).ToList();
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Возможности тенанта

### shield Изоляция данных

Изоляция на уровне строк: к каждому запросу автоматически добавляется условие WHERE TenantId = @CurrentTenant.

### settings Настройки тенанта

Независимая конфигурация: квоты, политики безопасности, настройки аудита и брендирование.

### image Брендирование

Загрузка логотипов тенанта, настройка основных цветов и названия компании.

### users Скоупинг пользователей

Администраторы тенанта могут видеть и управлять только своими пользователями.

### key Скоупинг ролей

Роли создаются и действуют в рамках конкретного тенанта.

### database Скоупинг данных

Все бизнес-данные автоматически ограничиваются текущим тенантом без риска утечек.

## Настройки тенанта (TenantSettings)

Каждый тенант имеет сущность TenantSettings 1:1 с 4 группами настроек. Значение -1 означает отсутствие ограничений.

#### Quota Settings

```csharp
// TenantSettings.cs Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Автоматическое создание ролей

Создание тенанта динамически инициализирует роли и учетную запись администратора в рамках атомарной транзакции. Создаются роли `{CODE}_SUPER_ADMIN` и `{CODE}_DEFAULT`. Роль Super Admin следует за переходом состояния блокировки: во время создания она разблокирована (`IsPermissionLocked = false`) для настройки начальных разрешений через назначение редакции плана подписки перед переходом в заблокированное состояние (`IsPermissionLocked = true`), предотвращающее дальнейшие изменения.

<!-- CreateTenantCommandHandler.cs (Auto-Role Scaffolding) -->
```csharp
// Provisioning Super Admin & Default Roles within an atomic database transaction
var superAdminRole = Role.Create("${tenant.Code}_SUPER_ADMIN", "Super Administrator", tenant.Id);
superAdminRole.IsSystem = true;
superAdminRole.IsDeletable = false;
superAdminRole.IsTenantSuperAdmin = true;
superAdminRole.IsPermissionLocked = false; // Unlocked for scaffolding

var defaultRole = Role.Create("${tenant.Code}_DEFAULT", "Default User Role", tenant.Id);
defaultRole.IsSystem = true;
defaultRole.IsDeletable = false;
defaultRole.IsDefaultRole = true;

await _roleRepository.AddAsync(superAdminRole, ct);
await _roleRepository.AddAsync(defaultRole, ct);

// Lock transition phase:
// 1. AssignEditionCommand executes post-creation, raising SubscriptionChangedEvent.
// 2. SyncSuperAdminRolePermissionsAsync copies edition permissions to SUPER_ADMIN.
// 3. SUPER_ADMIN is set to IsPermissionLocked = true, freezing permissions.
```

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant via plan edition |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=false, Priority=100 | Basic read-only permissions |

## Защита от каскадного удаления

Удаление тенанта требует строгих проверок безопасности. Если существуют потомки, удаление блокируется, если в запросе для параметра `CascadeChildren` не установлено значение `true`. Выполнение проверяет ограничение плана `Identity.CascadeDelete.Enabled`, проверку прав RBAC `tenants.cascade_delete` и выполняет каскадное удаление снизу вверх в обратном порядке иерархических путей (сначала самые глубокие потомки), наряду с групповым мягким удалением и немедленной очисткой таблиц связей (доменов, прямых прав) для предотвращения удержания доменов, с последующим перерасчетом квот родительского тенанта.

**Cascade Delete Dependency Check Flow**

```mermaid
graph TD
    start["Delete Tenant Request"]
    checkChild(["Has Child Tenants?"])
    cascadeFlag{{"CascadeChildren Parameter == true?"}}
    blockDelete["Block Deletion (Validation Error)"]
    planGate(["Verify Plan Gate: Identity.CascadeDelete.Enabled"])
    permCheck{{"Verify tenants.cascade_delete Permission"}}
    execCascade(["Execute Bottom-Up Cascade Deletion"])
    bulkUser(["Bulk Soft Delete Users & Roles"])
    junctionClean(["Clean Permissions & Domains"])
    auditQuota(["Log Audit Event & Reconcile Quotas"])
    start --> checkChild
    checkChild -->|"No Children"| planGate
    checkChild -->|"Has Children"| cascadeFlag
    cascadeFlag -->|"No"| blockDelete
    cascadeFlag -->|"Yes"| planGate
    planGate --> permCheck
    permCheck --> execCascade
    execCascade --> bulkUser
    bulkUser --> junctionClean
    junctionClean --> auditQuota
```

<!-- DeleteTenantCommandHandler.cs (Cascade Gates & Bottom-Up Deletion) -->
```csharp
// 1. Descendant check gate
if (tenant.ChildTenants?.Count > 0 && !request.CascadeChildren)
{
    var childCount = await _tenantRepository.GetDescendantCountAsync(tenant.Id, ct);
    return Error.Validation(
        ErrorCodes.ValidationFailed,
        _l["tenant.cannotDeleteWithDescendants", new { count = childCount }]
    );
}

// 2. Plan feature check & permissions validation
var cascadeEnabled = await _featureChecker.IsEnabledAsync(_currentUser.TenantId.Value, "Identity.CascadeDelete.Enabled", ct);
if (!cascadeEnabled) return Error.Forbidden(ErrorCodes.Forbidden, _l["feature.notAvailable"]);

if (!_currentUser.HasPermission("tenants.cascade_delete")) return Error.Forbidden(ErrorCodes.Forbidden, _l["permission.missing"]);

// 3. Bottom-up deletion ordering (deepest children soft-deleted first)
var descendantIds = await _tenantRepository.GetDescendantIdsAsync(tenant.Id, ct);
foreach (var descendantId in descendantIds.Reverse())
{
    var descendant = await _tenantRepository.GetByIdAsync(descendantId, ct);
    if (descendant != null && !descendant.IsDeleted)
    {
        _tenantRepository.Delete(descendant);
    }
}

// 4. Bulk soft deletes and junction cleanups
await _adminRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);
await _roleRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);

foreach (var tenantId in targetTenantIds)
{
    await _tenantPermissionRepository.RemoveAllDirectAsync(tenantId, ct);
    await _tenantDomainRepository.SoftDeleteAllForTenantAsync(tenantId, ct);
}

// 5. Auditing & Quota Reconciliation
await _auditService.LogEntityChangeAsync(
    targetTenantIds.Count > 1 ? AuditEventTypes.BulkTenantCascadeDelete : AuditEventTypes.Delete,
    "Tenant", tenant.Id.ToString(), auditDetails, null, null, ct
);

if (tenant.ParentTenantId.HasValue)
    await _quotaService.OnResourceDeletedAsync(tenant.ParentTenantId.Value, "subtenant", ct);
```

## Наследование прав (Permissions)

При создании дочернего тенанта родитель может передать только те права, которыми обладает сам.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## API-эндпоинты тенантов

### CRUD эндпоинты

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

### Эндпоинты иерархии

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

### Эндпоинты настроек

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

### Эндпоинты прав

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

### Эндпоинты детализации (Drill-Down)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> Логотипы раздаются через middleware статических файлов по пути /storage/tenants/{tenantId}/logo.{ext}.

## Управление доменами

Каждый арендатор может иметь несколько доменов — один автоматически сгенерированный поддомен, создаваемый при создании арендатора, плюс необязательные пользовательские домены, добавляемые администраторами. Система поддерживает верификацию домена на основе DNS для подтверждения владения пользовательскими доменами перед их активацией. Вся конфигурация, связанная с доменами, полностью вынесена в appsettings.json, что обеспечивает гибкий ребрендинг и настройки мульти-развёртывания.

### Типы доменов

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### Архитектура разрешения доменов

Входящие запросы разрешают контекст тенанта через клиентский хук `useTenantResolution` и серверный обработчик запросов `ResolveTenantByDomainQueryHandler`. Клиент проверяет, является ли хост локальным доменом или доменом платформы, в противном случае запрашивает API. Сервер ищет хост в таблице TenantDomain, проверяет `IsVerified == true`, глубоко объединяет настройки брендинга авторизации тенанта или возвращается к параметрам запроса `?code=` в режиме разработки.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Host Sniffer (useTenantResolution Hook)"])
    checkPlatform(["Is Localhost or Platform Domain?"])
    platBranding(["Load Platform Branding"])
    resolveQuery{{"ResolveTenantByDomain Query"}}
    domainLookup(["Query TenantDomain (IsVerified == true)"])
    mergeBranding(["Deep-Merge LoginBranding (Safe Mode Checked)"])
    fallback["Dev Fallback (?code= / ?_tenant=)"]
    req --> host
    host --> checkPlatform
    checkPlatform -->|"Yes"| platBranding
    checkPlatform -->|"No"| resolveQuery
    resolveQuery --> domainLookup
    domainLookup -->|"Found"| mergeBranding
    domainLookup -->|"Not Found"| fallback
```

<!-- useTenantResolution.ts (Client Domain Sniffer) -->
```typescript
const hostname = window.location.hostname;
const isPlatform = hostname === "localhost" || hostname === new URL(import.meta.env.VITE_APP_URL || window.location.origin).hostname;

if (isPlatform) {
  loadPlatformBranding();
} else {
  const resolved = await resolveTenantApi(hostname);
  loadTenantBranding(resolved);
}
```

<!-- ResolveTenantByDomainQueryHandler.cs (Server Resolution) -->
```csharp
public async Task<Result<TenantResolutionResponse>> Handle(ResolveTenantByDomainQuery request, CancellationToken ct)
{
    // Query verified domain from TenantDomain table
    var domain = await _tenantDomainRepository.GetByDomainAsync(request.Host, ct);
    if (domain == null || !domain.IsVerified)
    {
        // Dev Mode Fallback: query by ?code= parameter
        return await ResolveByCodeAsync(request.Code, ct);
    }
    
    var tenant = await _tenantRepository.GetByIdAsync(domain.TenantId, ct);
    var settings = tenant.Settings;
    
    // Deep-merge login branding override on top of default platform settings
    var branding = settings?.IsSafeMode == true ? null 
        : (settings?.LoginBrandingJson ?? sys?.LoginBrandingJson);
}
```

### Процесс DNS-верификации

Пользовательские домены должны быть валидированы по RFC 1123, списку зарезервированных поддоменов и лимиту квоты тенанта `Tenancy.MaxCustomDomains`. Владение подтверждается генерацией токена верификации (префикс `scr_`) и проверкой наличия целевого сопоставления CNAME и соответствующей записи TXT (`_scr-verify.{domain}`) с помощью DNS-запросов.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin Adds Custom Domain (RFC 1123 & Quota Checked)"]
    token(["System Generates scr_ Verification Token"])
    dns{{"Admin Configures DNS Records"}}
    cname(["CNAME: domain.com -> app.scripe.com"])
    txt(["TXT: _scr-verify.domain.com = scr_{token}"])
    verify(["Click Verify -> DnsClient.NET Query TXT"])
    isMatch(["Token Found in DNS TXT Records?"])
    active(["Set IsVerified = true & Activate Domain"])
    fail["Show Verification Error"]
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
    verify --> isMatch
    isMatch -->|"Yes"| active
    isMatch -->|"No"| fail
```

<!-- VerifyTenantDomainCommandHandler.cs (DNS lookup validation) -->
```csharp
// Verify custom domain using DnsClient.NET TXT record checking
var domain = await _tenantDomainRepository.GetByIdAsync(request.DomainId, ct);
var expectedHost = $"\{_tenancySettings.VerificationPrefix\}.\{domain.Domain\}";
var result = await lookup.QueryAsync(expectedHost, QueryType.TXT, ct);

// Checks if TXT record includes the verification token
var verified = result.Answers.TxtRecords().Any(r => r.Text.Contains(domain.VerificationToken));
if (verified)
{
    domain.IsVerified = true;
    await _unitOfWork.SaveChangesAsync(ct);
}
```

> [!NOTE]
> DNS-верификация в настоящее время является процессом, управляемым через UI, где администратор нажимает 'Проверить' для запуска проверки. Бэкенд-заглушка готова к полной интеграции DNS-разрешения. Автоматически сгенерированные домены полностью пропускают верификацию — они всегда доверены.

### Настраиваемый домен платформы

Каждое значение, связанное с доменами, настраивается через секцию Tenancy в appsettings.json. Это означает, что вы можете полностью провести ребрендинг платформы — изменить базовый домен, цель CNAME, префикс верификации и префикс токена — отредактировав один блок конфигурации. Изменений кода не требуется. Бэкенд инжектирует TenancySettings через IOptions<T>, а фронтенд получает цель CNAME и префикс верификации из ответа API GET /domains.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
{
  "Tenancy": {
    "PlatformDomain": "scripe.com",       // Auto-subdomains: {code}.scripe.com
    "CnameTarget": "app.scripe.com",      // DNS instruction: CNAME -> this
    "VerificationPrefix": "_scr-verify",  // TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.com";
    public string CnameTarget { get; init; } = "app.scripe.com";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.com | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [app.scripe.com] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _custom-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | verify_ |

> [!TIP]
> Для развёртывания на совершенно другом домене (например myplatform.io вместо scripe.com) просто обновите 4 значения в appsettings.json. Все автоматически сгенерированные поддомены, DNS-инструкции и токены верификации автоматически будут использовать новые значения.

### API-эндпоинты доменов

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [Аутентификация](../../technical-docs/03-module-identity)
- [Роли и права (RBAC)](../../technical-docs/03-module-identity)

