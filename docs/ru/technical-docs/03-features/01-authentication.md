# Аутентификация

Двойная аутентификация (Админ + Пользователь), маршрутизация между рабочими областями, JWT-токены, 2FA с резервными кодами, принудительное изменение пароля, بوابة تعليق SSO и политики паролей для тенантов.

SCRIPE предоставляет безопасную систему аутентификации с JWT access-токенами, ротацией refresh-токенов, опциональной двухфакторной аутентификацией, автоопределением рабочей области, принудительной сменой пароля и полным лимитированием запросов. Система поддерживает отдельные конвейеры для администраторов и пользователей с различными наборами JWT-утверждений и разрешений.

## Процесс аутентификации

**Login & Workspace Routing Flow**

```mermaid
graph TD
    login_start["POST /api/v1/auth/admin/login"]
    check_lockout["Is Account Locked Out? (LockoutEnd > UtcNow)"]
    lockout_reject["Reject Login: auth.accountLocked"]
    check_tenant(["Is TenantId / isPlatformAdmin provided?"])
    tenant_scoped(["Case A: Decrypt TenantId & Query Candidate"])
    platform_scoped(["Case A': Query TenantId = null"])
    discovery{{"Case B: Cross-Tenant Email Discovery"}}
    verify_pw{{"Verify Password via BCrypt"}}
    pw_candidates{{"Verify Candidates (Password Verified?)"}}
    workspace_count(["Workspace Matches Count?"])
    picker(["Return: RequiresWorkspaceSelection"])
    direct_login(["Proceed to Post-Login Checks"])
    login_start --> check_lockout
    check_lockout -->|"Yes"| lockout_reject
    check_lockout -->|"No"| check_tenant
    check_tenant -->|"Has TenantId"| tenant_scoped
    check_tenant -->|"isPlatformAdmin"| platform_scoped
    check_tenant -->|"Neither"| discovery
    tenant_scoped --> verify_pw
    platform_scoped --> verify_pw
    discovery --> pw_candidates
    pw_candidates --> workspace_count
    workspace_count -->|"N > 1 workspaces"| picker
    workspace_count -->|"1 workspace"| direct_login
    verify_pw -->|"Success"| direct_login
```

## Двухфакторная аутентификация (2FA)

**Post-Login Security Gates & 2FA Flow**

```mermaid
graph TD
    gate_start["Post-Login Security Gate"]
    tenant_status{{"Is Tenant Suspended / Deactivated?"}}
    tenant_blocked["Block login: tenantSuspended / tenantDeactivated"]
    pw_expiry{{"ITenantPasswordValidator: Password Expired?"}}
    mcp_active{{"Set MustChangePassword = true, JWT has mcp:true"}}
    check_2fa(["Is 2FA enabled on Admin?"])
    temp_token(["Issue Temporary 2FA Token"])
    verify_2fa["POST /api/v1/auth/admin/2fa/verify"]
    anti_replay["Check 60s Window & SHA256 Code Match"]
    replay_reject["Reject: 2FA Code Already Used"]
    backup_code{{"Backup Code Used? Consume One-Time Code"}}
    issue_jwt(["Issue Final JWT Access & Refresh Tokens"])
    gate_start --> tenant_status
    tenant_status -->|"Yes"| tenant_blocked
    tenant_status -->|"No"| pw_expiry
    pw_expiry -->|"Yes"| mcp_active
    mcp_active --> check_2fa
    pw_expiry -->|"No"| check_2fa
    check_2fa -->|"No"| issue_jwt
    check_2fa -->|"Yes"| temp_token
    temp_token --> verify_2fa
    verify_2fa --> anti_replay
    anti_replay -->|"Replayed"| replay_reject
    anti_replay -->|"Not Replayed"| backup_code
    backup_code -->|"Valid OTP/Backup"| issue_jwt
```

## Автоопределение рабочей области при входе

При входе администратора с домена платформы (без предустановленного тенанта) бэкенд выполняет алгоритм маршрутизации, разделенный на 3 случая. Случай А использует предоставленный tenantId для строгой изоляции домена. Случай A' срабатывает при установленном флаге isPlatformAdmin — при этом происходит прямой поиск системного администратора (TenantId = null) в обход шага автоопределения, что предотвращает бесконечный цикл. Случай B выполняет автоопределение рабочих пространств: сначала проверяется наличие администратора платформы, затем выполняется поиск по всем тенантам по адресу электронной почты — с возвратом списка выбора, если найдено несколько совпадений.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> Флаг isPlatformAdmin был введен для решения критической проблемы зацикливания: когда администратор платформы выбирал 'Администрирование платформы' в списке выбора рабочих областей, это снова запускало процесс автоопределения (так как у платформы нет tenantId). Теперь флаг сигнализирует бэкенду пропустить автоопределение и выполнить аутентификацию непосредственно с записью администратора платформы.

## Обратный вызов OIDC/SSO и выбор рабочего пространства

Для обратных вызовов единого входа (OIDC/SAML) система разрешает адрес электронной почты и проверяет, связано ли с ним несколько рабочих пространств. Если существует несколько возможных рабочих пространств, генерируется временный токен выбора рабочего пространства и сохраняется в кэше под ключом `sso-login-selection:{token}`. Пользователь перенаправляется для выбора рабочего пространства, после чего отправляется команда `CompleteOidcWorkspaceSelectionCommand` для расшифровки выбранного идентификатора арендатора и выдачи окончательных JWT.

<!-- SSO Callback & Selection Cache -->
```csharp
// Temporary selection cache setup in OIDC Callback:
var token = Guid.NewGuid().ToString("N");
await _cache.SetAsync($"sso-login-selection:{token}", new SsoTempLoginData
{
    Email = email,
    Provider = provider
}, TimeSpan.FromMinutes(10));

// Complete Workspace Selection command handler:
var loginData = await _cache.GetAsync<SsoTempLoginData>($"sso-login-selection:{request.Token}");
var targetTenantId = _idEncryption.Decrypt(request.TenantId);
var admin = allMatchingAdmins.FirstOrDefault(a => a.IsActive && a.TenantId == targetTenantId);
```

## Принудительное изменение истекших паролей

В процессе входа после проверки BCrypt и блокировок обработчик вызывает ITenantPasswordValidator, чтобы проверить, не превысил ли пароль администратора установленный лимит PasswordExpiryDays. В случае истечения ответа возвращается MustChangePassword = true, что заставляет фронтенд перенаправить пользователя на страницу смены пароля. Администратор получает валидный JWT, но доступ к панели управления блокируется до обновления пароля.

## Промежуточное ПО MustChangePassword и белый список

Когда срок действия пароля истекает, JWT пользователя получает утверждение `mcp: true`. Промежуточное ПО `MustChangePasswordMiddleware` блокирует все входящие запросы с ошибкой 403 Forbidden, если запрос не соответствует белому списку: конечной точке смены пароля `/api/v1/admins/{adminId}/change-password`, деталям профиля `/api/v1/auth/admin/me`, обновлению токена `/api/v1/auth/admin/refresh`, выходу из сеанса `/api/v1/auth/admin/logout` или `/api/v1/auth/admin/revoke`, а также конечной точке диагностики системы `/health`.

<!-- MustChangePasswordMiddleware.cs Whitelist Enforcement -->
```csharp
public async Task InvokeAsync(HttpContext context)
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        var mcpClaim = context.User.FindFirst("mcp")?.Value;
        if (mcpClaim == "true")
        {
            var path = context.Request.Path.Value ?? "";
            var isAllowed = AllowedPatterns.Any(pattern => pattern.IsMatch(path));

            if (!isAllowed)
            {
                context.Response.StatusCode = (int)HttpStatusCode.Forbidden;
                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync("{\"error\":\"Password change required.\",\"code\":\"MustChangePassword\"}");
                return;
            }
        }
    }
    await _next(context);
}
```

## Блокировка входа SSO для приостановленных тенантов

Обработчик ExternalLoginCommandHandler включает в себя проверку статуса тенанта. После успешной валидации SSO-токена и привязки учетной записи система проверяет статус тенанта администратора. Если тенант приостановлен (Suspended) или отменен (Cancelled), вход блокируется с локализованной ошибкой. Это предотвращает обход стандартных проверок отключенными пользователями через внешние провайдеры SSO, такие как Google или Azure AD.

> [!WARNING]
> Без этой проверки пользователи SSO могли бы аутентифицироваться через внешнего провайдера и получать рабочий JWT-токен SCRIPE даже при приостановленном тенанте. Все пути входа SSO теперь выполняют те же проверки статуса тенанта, что и стандартная авторизация по паролю.

## Конфигурация JWT

Используются короткоживущие access-токены (15 минут) и долгоживущие refresh-токены (7 дней). Refresh-токены ротируются при каждом использовании для предотвращения атак повторного воспроизведения.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### Валидация токенов и проверка утверждений (Claims)

Оба конвейера аутентификации используют один и тот же процесс валидации токенов JWT. Промежуточное ПО проверяет утверждения идентификатора имени, проверяет флаг 'admin' и опрашивает базу данных в обход глобальных фильтров запросов с помощью `IgnoreQueryFilters()`, чтобы убедиться, что учетная запись администратора или пользователя все еще активна и не была удалена виртуально.

<!-- JwtBearerEvents.OnTokenValidated Pipeline Enforcement -->
```csharp
OnTokenValidated = async context =>
{
    var idClaim = context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var isAdmin = context.Principal?.FindFirst("admin")?.Value == "true";

    if (string.IsNullOrEmpty(idClaim) || !Guid.TryParse(idClaim, out var id))
    {
        context.Fail("Invalid token: missing or invalid ID claim");
        return;
    }

    using var scope = context.HttpContext.RequestServices.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();

    if (isAdmin)
    {
        var admin = await dbContext.Admins
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(a => a.Id == id && !a.IsDeleted, context.HttpContext.RequestAborted);

        if (admin == null || !admin.IsActive)
        {
            context.Fail("Admin no longer exists or is inactive");
        }
    }
    else
    {
        var user = await dbContext.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted, context.HttpContext.RequestAborted);

        if (user == null || !user.IsActive)
        {
            context.Fail("User no longer exists or is inactive");
        }
    }
}
```

## Двойная аутентификация (Админ и Пользователь)

SCRIPE имеет два независимых конвейера аутентификации. Админский (AdminAuthController) выпускает JWT с админскими утверждениями (TenantId, IsSuperAdmin, Roles). Пользовательский (UserAuthController) выпускает JWT с утверждениями клиента (NationalId, Gender, Country). Каждый имеет свои конечные точки входа, регистрации и обновления токенов.

| Dimension | Admin Authentication | User (Client) Authentication |
| --- | --- | --- |
| API Route Prefix | /api/v1/auth/admin | /api/v1/auth/user |
| Controller File | AdminAuthController.cs | UserAuthController.cs |
| Primary Command | AdminLoginCommand | UserLoginCommand |
| Domain Entity | Admin | User |
| Token Claims | Sub (Id), Username, TenantId, HierarchyPath, MCP | Sub (Id), Username, TenantId |
| Permission Scheme | Server-side cache IAdminPermissionCache | Lean JWT (implied tenant scopes, no cache) |
| 2FA Support | Yes (TOTP + Backup Codes) | Yes (TOTP + Backup Codes) |
| Lockout Policy | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |

## Сущность Admin (Особенности безопасности)

Сущность Admin содержит ряд критически важных для безопасности полей, контролирующих поведение учетной записи и защиту.

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool | Safety flag; blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| IsTwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: hash of last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## Окно защиты от повторного воспроизведения и безопасность TOTP

Для предотвращения атак с повторным использованием токенов обработчик `Verify2FACommandHandler` реализует строгое 60-секундное окно защиты от повторного воспроизведения. Он вычисляет хэш SHA256 проверочного кода, сравнивает его с `LastTwoFactorCodeUsed` и проверяет временную метку `LastTwoFactorCodeUsedAt`. Если тот же код используется снова в течение 60 секунд, он отклоняется.

<!-- CheckAndTrackTotpReplay Implementation -->
```csharp
public bool CheckAndTrackTotpReplay(string code, Func<string, string> hashCode)
{
    var hashedCode = hashCode(code);
    if (LastTwoFactorCodeUsedAt.HasValue)
    {
        var timeSinceLastUse = DateTime.UtcNow - LastTwoFactorCodeUsedAt.Value;
        if (timeSinceLastUse.TotalSeconds < 60 && LastTwoFactorCodeUsed == hashedCode)
        {
            return false; // Code replayed within the 60-second window
        }
    }

    LastTwoFactorCodeUsed = hashedCode;
    LastTwoFactorCodeUsedAt = DateTime.UtcNow;
    return true;
}
```

## Политика паролей тенанта

Требования к паролям настраиваются для каждого тенанта через TenantSettings. Каждый тенант может определить минимальную длину, требования к регистру, цифрам, спецсимволам и сроку действия. Поле PasswordLastChanged сущности Admin сверяется с PasswordExpiryDays тенанта для принудительной ротации.

| Setting | Default | Description |
| --- | --- | --- |
| MinPasswordLength | 8 | Minimum characters |
| RequireUppercase | true | Must contain A-Z |
| RequireNumber | true | Must contain 0-9 |
| RequireSpecialCharacter | true | Must contain !@#$%... |
| PasswordExpiryDays | 90 | 0 = never expire |
| LockoutThreshold | 5 | Failed attempts before lockout |
| LockoutDurationMinutes | 30 | Lockout duration |
| Require2FA | false | Force 2FA for all admins in tenant |

## Эндпоинты аутентификации админов

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | [Username + password login with discovery option] | Public | -- |
| `POST` | `/api/v1/auth/admin/refresh` | [Rotate refresh token and issue new JWT] | Refresh Token | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | [Discover all workspaces associated with email] | Public | -- |
| `POST` | `/api/v1/auth/admin/logout` | [Revoke current refresh token and clear session] | Public | -- |
| `GET` | `/api/v1/auth/admin/sessions` | [List all active sessions for current admin] | JWT | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | [Revoke specific active session by ID] | JWT | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | [Revoke all sessions except the current one] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/enable` | [Generate TOTP secret and QR code for activation] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | [Confirm 2FA setup by verifying code from authenticator] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | [Verify 2FA code during login process] | Public | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | [Disable 2FA for the account] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | [Regenerate a new set of backup codes] | JWT | -- |
| `GET` | `/api/v1/auth/admin/security-log` | [Get security activity log for the current admin] | JWT | -- |

## Эндпоинты аутентификации пользователей

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | [External provider login (Google, Facebook, Apple, Microsoft)] | Public | -- |
| `POST` | `/api/v1/auth/user/register` | [Self-registration using TenantCode] | Public | -- |
| `POST` | `/api/v1/auth/user/verify-email` | [Verify email address with OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | [Verify phone number with OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | [Send or resend email verification OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | [Send or resend phone verification OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/request-password-reset` | [Request password reset via email OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/reset-password` | [Reset password using OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/refresh` | [Rotate refresh token and issue new JWT] | Public | -- |
| `POST` | `/api/v1/auth/user/logout` | [Revoke current refresh token and log out] | JWT | -- |

## Лимитирование запросов (Rate Limiting)

Защита от брутфорса и злоупотреблений с помощью строгих политик лимитирования на различных уровнях.

| Policy Name | Window Type | Limit Threshold | Scope / Partition Key |
| --- | --- | --- | --- |
| Global | Fixed Window | 1000 requests per minute | Server-wide global DDoS ceiling |
| PerIp | Fixed Window | 200 requests per minute | Client IP Address |
| Login | Fixed Window | 10 requests per 5 minutes | Brute-force protection: login:{IP} |
| read-api | Sliding Window | 200 requests per minute | Infinite loop/scraping protection: read:{UserId/IP} |
| mutation-api | Sliding Window | 30 requests per minute | Automated modification abuse: mutation:{UserId/IP} |
| per-user | Sliding Window | 100 requests per minute | User-session activity ceiling: user:{UserId/IP} |
| export-heavy | Fixed Window | 5 requests per minute | High CPU reports/exports: export:{UserId/IP} |
| webhook | Sliding Window | 500 requests per minute | Webhook delivery burster: webhook:{IP} |
| signup | Fixed Window | 3 requests per hour | Registration/Tenant creation spam: signup:{IP} |
| phone-otp-send | Fixed Window | 3 requests per 15 minutes | SMS billing bombing prevention: phone-otp:{IP} |
| passkey-auth | Fixed Window | 5 requests per 15 minutes | WebAuthn brute-force protection: passkey:{IP} |
| qr-poll | Sliding Window | 60 requests per minute | Session polling limits: qr-poll:{IP} |
| password-reset | Fixed Window | 5 requests per 15 minutes | Recovery enumeration protection: password-reset:{IP} |
| token-refresh | Sliding Window | 20 requests per minute | Refresh farming prevention: token-refresh:{IP} |

## Политики блокировки и лимиты брутфорса

Защита от подбора пароля устанавливает `MaxFailedAttempts = 5` и продолжительность блокировки `LockoutMinutes = 15`. Во время блокировки проверка пароля полностью пропускается во избежание атак по времени и перегрузки процессора, возвращая немедленную ошибку заблокированной учетной записи.

> [!WARNING]
> После 5 неудачных попыток входа учетная запись временно блокируется на 15 минут. Счетчик сбрасывается после успешного входа. Администраторы могут вручную разблокировать учетные записи из панели управления.

---

## See Also

- [Роли и права (RBAC)](../../technical-docs/03-features)
- [Система аудита](../../technical-docs/03-features)
- [Углубленная аутентификация](../../technical-docs/04-security)

