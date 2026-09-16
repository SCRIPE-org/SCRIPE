# Autenticación

Autenticación dual (Admin + Usuario), enrutamiento multi-espacio de trabajo, tokens JWT, 2FA con códigos de respaldo, aplicación de expiración de contraseña, puerta de suspensión SSO y política de contraseñas por inquilino.

SCRIPE proporciona un sistema de autenticación seguro con tokens de acceso JWT, rotación de tokens de refresco, autenticación de dos factores opcional, descubrimiento de inicio de sesión multi-espacio de trabajo, aplicación de expiración de contraseña y limitación de tasa integral. El sistema admite canales de autenticación independientes para administradores y usuarios con diferentes reclamaciones JWT y permisos.

## Flujo de Autenticación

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

## Autenticación de Dos Factores (2FA)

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

## Descubrimiento de Inicio de Sesión Multi-Espacio de Trabajo

Cuando un administrador inicia sesión desde el dominio de la plataforma (sin inquilino pre-resuelto), el backend ejecuta un algoritmo de enrutamiento de 3 casos. El caso A utiliza un tenantId proporcionado para un aislamiento estricto del dominio. El caso A' se activa cuando se establece la bandera isPlatformAdmin; esto busca directamente al administrador de la plataforma (TenantId = null) y omite el descubrimiento de espacios de trabajo por completo, evitando un bucle infinito. El caso B realiza el descubrimiento de espacios de trabajo: primero verifica si hay un administrador de la plataforma, luego busca en todos los inquilinos por correo electrónico, devolviendo un selector de espacio de trabajo si se encuentran múltiples coincidencias.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> La bandera isPlatformAdmin se introdujo para resolver un bucle crítico: cuando un administrador de la plataforma seleccionaba 'Administración de la plataforma' del selector de espacios de trabajo, volvía a activar el descubrimiento (ya que no hay tenantId para la plataforma). La bandera ahora le indica al backend que omita el descubrimiento y se autentique directamente contra el registro del administrador de la plataforma.

## Callback OIDC/SSO y Selección de Espacio de Trabajo

Para los callbacks de inicio de sesión único (OIDC/SAML), el sistema resuelve el correo electrónico y comprueba si hay múltiples espacios de trabajo asociados. Si existen múltiples espacios de trabajo candidatos, se genera un token temporal de selección de espacio de trabajo y se almacena en caché bajo `sso-login-selection:{token}`. El usuario es redirigido para seleccionar un espacio de trabajo, lo que luego despacha `CompleteOidcWorkspaceSelectionCommand` para descifrar el ID del inquilino seleccionado y emitir los JWT finales.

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

## Aplicación de Expiración de Contraseña

Durante el inicio de sesión, después de la verificación de BCrypt y los controles de bloqueo, el controlador invoca ITenantPasswordValidator para verificar si la contraseña del administrador ha superado la configuración PasswordExpiryDays del inquilino. Si ha expirado, la respuesta incluye MustChangePassword = true, lo que obliga al frontend a redirigir al administrador a la página de cambio de contraseña. El administrador recibe un JWT válido pero no puede acceder al panel hasta que se actualice la contraseña.

## Middleware MustChangePassword y Lista Blanca

Cuando expira una contraseña, el JWT del usuario recibe la reclamación `mcp: true`. El `MustChangePasswordMiddleware` bloquea todas las solicitudes entrantes con 403 Forbidden, a menos que la solicitud coincida con la lista blanca: el endpoint de cambio de contraseña `/api/v1/admins/{adminId}/change-password`, los detalles del perfil `/api/v1/auth/admin/me`, la actualización del token `/api/v1/auth/admin/refresh`, los cierres de sesión `/api/v1/auth/admin/logout` o `/api/v1/auth/admin/revoke`, y el endpoint de diagnóstico del sistema `/health`.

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

## Puerta de Suspensión de Inquilinos SSO

El ExternalLoginCommandHandler incluye una puerta de seguridad para la suspensión de inquilinos. Después de la validación del token SSO y la vinculación de la cuenta, el controlador verifica el estado del inquilino del administrador. Si el inquilino está suspendido o cancelado, el inicio de sesión se rechaza con un error localizado, lo que evita que los usuarios desactivados omitan los controles de inicio de sesión estándar a través de proveedores de SSO como Google o Azure AD.

> [!WARNING]
> Sin esta puerta, los usuarios de SSO podrían autenticarse a través de un proveedor de identidad externo y recibir un JWT de SCRIPE válido incluso si su inquilino ha sido suspendido. Todas las rutas de inicio de sesión de SSO ahora aplican las mismas verificaciones de estado del inquilino que el inicio de sesión de contraseña estándar.

## Configuración de Tokens JWT

El sistema utiliza tokens de acceso de corta duración (15 minutos) con tokens de refresco de larga duración (7 días). Los tokens de refresco se rotan en cada uso para evitar ataques de repetición.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### Validación de Tokens y Verificación de Reclamaciones

Ambos canales de autenticación comparten el mismo proceso de validación de tokens JWT. El middleware verifica las reclamaciones del identificador de nombre, comprueba la bandera 'admin' y realiza consultas en la base de datos omitiendo los filtros globales mediante `IgnoreQueryFilters()` para verificar que la cuenta de administrador o usuario siga activa y no haya sido eliminada lógicamente.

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

## Autenticación Dual (Admin y Usuario)

SCRIPE tiene dos pipelines de autenticación separados. La autenticación de administrador (AdminAuthController) emite JWT con reclamaciones específicas de administrador (TenantId, IsSuperAdmin, Roles). La autenticación de usuario (UserAuthController) emite JWT con reclamaciones específicas de usuario (NationalId, Gender, Country). Cada uno tiene sus propios endpoints de inicio de sesión, registro y actualización de tokens.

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

## Entidad Admin (Características de Seguridad)

La entidad Admin tiene varios campos críticos de seguridad que controlan el comportamiento y la protección de la cuenta.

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

## Ventana Anti-Repetición y Seguridad TOTP

Para evitar ataques de reutilización de tokens, el `Verify2FACommandHandler` implementa una estricta ventana anti-repetición de 60 segundos. Calcula un hash SHA256 del código de verificación, lo compara con `LastTwoFactorCodeUsed` y comprueba la marca de tiempo de `LastTwoFactorCodeUsedAt`. Si se vuelve a utilizar el mismo código dentro de los 60 segundos, se rechaza.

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

## Política de Contraseñas por Inquilino

Los requisitos de la contraseña son configurables por inquilino a través de TenantSettings. Cada inquilino puede establecer la longitud mínima, requisitos de mayúsculas, números, caracteres especiales y duración de vencimiento. El campo PasswordLastChanged en la entidad Admin se verifica con PasswordExpiryDays del inquilino para exigir la rotación de contraseñas.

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

## Endpoints de Auth para Admin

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

## Endpoints de Auth para Usuario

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

## Limitación de Tasa (Rate Limiting)

Los endpoints de autenticación están protegidos por múltiples políticas de limitación de tasa para prevenir ataques de fuerza bruta y abusos.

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

## Políticas de Bloqueo y Límites de Fuerza Bruta

La protección contra fuerza bruta establece `MaxFailedAttempts = 5` y una duración de bloqueo de `LockoutMinutes = 15`. Durante un bloqueo, la validación de la contraseña se omite por completo para evitar ataques de temporización y el agotamiento del CPU, devolviendo un error inmediato de cuenta bloqueada.

> [!WARNING]
> Después de 5 intentos fallidos de inicio de sesión, la cuenta se bloquea durante 15 minutos. El contador de bloqueo se restablece después de un inicio de sesión exitoso. Los administradores pueden desbloquear cuentas manualmente desde el panel de administración.

---

## See Also

- [Roles y Permisos (RBAC)](../../technical-docs/03-features)
- [Sistema de Auditoría](../../technical-docs/03-features)
- [Autenticación a Fondo](../../technical-docs/04-security)

