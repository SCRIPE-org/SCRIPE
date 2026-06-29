# Регистрация самообслуживания и онбординг B2B2C

Автоматизированная сага онбординга нескольких арендаторов с верификацией по OTP, региональным выбором валюты и интеграцией Stripe.

SCRIPE имеет комплексный движок самообслуживания для онбординга арендаторов B2B2C, координируемый через надежную двухфазную сагу. Он управляет транзакциями базы данных, настройкой подписки, платежными шлюзами и обеспечивает автоматический откат компенсаций при отказе от оплаты.

## Процесс онбординга

**Self-Service Tenant Onboarding Saga**

```mermaid
graph TD
    start["POST /api/v1/auth/signup/self-service"]
    verify_token{{"Verify Signed OTP Verification Token"}}
    check_subdomain(["Validate Subdomain Uniqueness & Format"])
    provision_tenant(["Provision Tenant, Auto-Domain & Eager Settings"])
    scaffold_roles(["Scaffold Tenant Super Admin & Default Roles"])
    create_owner(["Create Owner Admin User (Pre-Activated)"])
    resolve_mode(["Resolve Checkout Mode from EditionId"])
    mode_free(["Checkout Mode: Free?"])
    free_active(["Generate JWT & Prime Permission Cache"])
    trial_paid(["Checkout Mode: Trial / Paid?"])
    create_session{{"Create SignupSession (AwaitingPayment)"}}
    init_stripe{{"Dispatch AssignEditionSelfService (Stripe Connect)"}}
    stripe_ok(["Stripe Session Created?"])
    attach_checkout(["Attach Session to SignupSession & Return URL"])
    compensate["Abandon Signup Session (Compensate Phase 1)"]
    start --> verify_token
    verify_token --> check_subdomain
    check_subdomain --> provision_tenant
    provision_tenant --> scaffold_roles
    scaffold_roles --> create_owner
    create_owner --> resolve_mode
    resolve_mode --> mode_free
    mode_free -->|"Yes (Free)"| free_active
    mode_free -->|"No"| trial_paid
    trial_paid -->|"Yes (Trial/Paid)"| create_session
    create_session --> init_stripe
    init_stripe --> stripe_ok
    stripe_ok -->|"Yes"| attach_checkout
    stripe_ok -->|"No (Stripe Fail)"| compensate
```

## Фаза 1: Транзакция идентификации и инициализации

Фаза 1 выполняется в рамках одной транзакции базы данных. Она генерирует рабочее пространство арендатора, подключает домен по умолчанию, инициализирует настройки, создает роли безопасности и учетную запись владельца-администратора.

```csharp
// Provisioning entities dynamically within RegisterTenantSelfServiceCommandHandler
await _unitOfWork.ExecuteInTransactionAsync(async (cancellationToken) =>
{
    // 1. Create Tenant
    var tenant = new Tenant
    {
        Id = tenantId,
        Name = request.WorkspaceName.Trim(),
        Code = tenantCode,
        IsActive = true,
        HierarchyLevel = 0,
        HierarchyPath = "/"
    };
    await _tenantRepository.AddAsync(tenant, cancellationToken);

    // 2. Provision TenantDomain (subdomain.platform.com)
    var autoDomain = new TenantDomain
    {
        Id = Guid.NewGuid(),
        TenantId = tenantId,
        Domain = $"\{subdomain}.\{platformDomain}",
        Type = "auto",
        IsPrimary = true,
        IsVerified = true,
        VerifiedAt = DateTime.UtcNow
    };
    tenant.Domains.Add(autoDomain);

    // 3. Eagerly provision TenantSettings (prevents null reference issues)
    var tenantSettings = new TenantSettings { Id = Guid.NewGuid(), TenantId = tenantId };
    tenant.Settings = tenantSettings;

    // 4. Create Roles
    var superAdminRole = new Role
    {
        Id = superAdminRoleId,
        Code = $"\{tenantCode}_SUPER_ADMIN",
        NameEn = $"\{request.WorkspaceName} Super Admin",
        TenantId = tenantId,
        Priority = 1,
        IsSystem = true,
        IsTenantSuperAdmin = true,
        IsPermissionLocked = false // UNLOCKED for subsequent feature assignment
    };
    await _roleRepository.AddAsync(superAdminRole, cancellationToken);

    // 5. Create pre-activated Owner user
    var admin = new Admin
    {
        Id = adminId,
        Username = $"\{tenantCode}_\{resolvedUsername}",
        PasswordHash = _passwordHasher.Hash(request.Password),
        Email = email,
        TenantId = tenantId,
        IsActive = true,
        IsAccountActivated = true // Pre-verified via OTP
    };
    admin.AdminRoles.Add(new AdminRole { RoleId = superAdminRoleId, TenantId = tenantId });
    await _adminRepository.AddAsync(admin, cancellationToken);

    await _unitOfWork.SaveChangesAsync(cancellationToken);
});
```

## Проверка поддомена и идентификации

Для обеспечения безопасности и предотвращения конфликтов маршрутизации система применяет строгие правила формата и проверяет доступность поддомена по черному списку зарезервированных слов.

| Ограничение | Правило / Шаблон | Обоснование безопасности |
| --- | --- | --- |
| Subdomain Format | lowercase alphanumeric, hyphens allowed, length 3-63 chars | Standard DNS routing compliance |
| Reserved Subdomains | api, admin, portal, studio, dev, system, auth, scripe, blog | Prevents phishing and routing conflicts |
| Database Uniqueness | Case-insensitive check against Tenant.Code (subdomain in uppercase) | Ensures absolute isolation and distinct workspaces |

## Токены верификации почты

Перед запуском саги необходимо подтвердить почту лида. Система генерирует криптографически подписанный HMAC-SHA256 токен со сроком действия 15 минут.

```csharp
// HMAC-SHA256 Token Signature Validation
public static bool ValidateVerificationToken(string token, string email, string secret)
{
    if (string.IsNullOrEmpty(token) || !token.Contains('.')) return false;
    var parts = token.Split('.');
    if (parts.Length != 3) return false;

    var payload = parts[0]; // base64url(email + ":" + expires)
    var signature = parts[1]; // base64url(HMAC-SHA256)

    // Verify token expiry (TTL 15 minutes)
    var decodedPayload = Encoding.UTF8.GetString(Base64UrlDecode(payload));
    var payloadParts = decodedPayload.Split(':');
    if (payloadParts.Length != 2 || payloadParts[0] != email) return false;

    if (!long.TryParse(payloadParts[1], out var expiryTicks) || DateTime.UtcNow.Ticks > expiryTicks)
    {
        return false; // Expired
    }

    // Verify cryptographic signature integrity
    var expectedSig = GenerateHmacSignature(payload, secret);
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(signature),
        Encoding.UTF8.GetBytes(expectedSig)
    );
}
```

## Фаза 2: Тарифы и оплата

Фаза 2 связывает созданного арендатора с модулем тарифов. Если выбран платный тариф, система создает сессию Stripe и перенаправляет пользователя.

> [!WARNING]
> Если оплата отменена пользователем или произошел сбой, запускается автоматическая компенсация (CompensatePhase1Async) для отката создания арендатора и администратора, предотвращая появление сиротских записей.

---

## See Also

- [Аутентификация](../../technical-docs/03-features)
- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-features)
- [modules/entitlements/entitlements-overview](../../modules/entitlements/entitlements-overview)

