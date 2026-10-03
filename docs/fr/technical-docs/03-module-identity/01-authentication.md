# Authentification

Authentification double (Admin + Utilisateur), routage multi-espace de travail, jetons JWT, 2FA avec codes de secours, expiration du mot de passe, porte de suspension SSO et politique de mot de passe par locataire.

SCRIPE fournit un système d'authentification sécurisé avec des jetons d'accès JWT, une rotation des jetons d'actualisation, une authentification à deux facteurs optionnelle, une détection de connexion multi-espace de travail, une application de l'expiration du mot de passe et une limitation de débit complète. Le système prend en charge des pipelines d'authentification distincts pour l'Admin et l'Utilisateur avec des revendications JWT et des autorisations différentes.

## Flux d'Authentification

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

## Authentification à Deux Facteurs (2FA)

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

## Découverte Multi-Espaces à la Connexion

Lors d'une connexion globale, un algorithme d'acheminement identifie les organisations liées à l'utilisateur et propose un sélecteur d'espace si nécessaire.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> L'indicateur isPlatformAdmin élimine les boucles infinies et oriente directement les administrateurs plateforme vers leur console.

## Traitement des Retours SSO

Échange sécurisé de jetons et association automatique de profils d'après les e-mails certifiés.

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

## Application de l'Expiration des Mots de Passe

Contrôle automatique du délai PasswordExpiryDays du locataire. À échéance, l'utilisateur doit renouveler son secret pour continuer.

## Middleware de Sécurité MCP

Encadrement et filtrage stricts des communications Model Context Protocol pour les fonctionnalités d'IA.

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

## Verrouillage des Locataires Suspendus en SSO

Après vérification du jeton SSO, l'état de l'organisation est contrôlé; si elle est suspendue, la connexion est immédiatement rejetée.

> [!WARNING]
> Empêche les membres d'organisations suspendues de contourner les restrictions via des tiers comme Google ou Azure AD.

## Configuration des Jetons JWT

Le système utilise des jetons d'accès de courte durée (15 minutes) avec des jetons d'actualisation de longue durée (7 jours). Les jetons d'actualisation sont pivotés à chaque utilisation pour empêcher les attaques par rejeu.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### Validation Cryptographique des Jetons

Contrôle des signatures, délais d'expiration et empreintes de périphériques contre le vol de sessions.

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

## Double Authentification (Admin et Utilisateur)

SCRIPE dispose de deux pipelines d'authentification distincts. L'authentification admin (AdminAuthController) émet des JWT avec des revendications spécifiques à l'admin (TenantId, IsSuperAdmin, Roles). L'authentification utilisateur (UserAuthController) émet des JWT avec des revendications spécifiques à l'utilisateur (NationalId, Gender, Country). Chacun a ses propres endpoints de connexion, d'inscription et de rafraîchissement de jeton.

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

## Entité Admin (Sécurité)

L'entité Admin possède plusieurs champs critiques pour la sécurité qui contrôlent le comportement et la protection du compte.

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

## Protection Contre le Rejeu (Anti-Replay)

Horodatage cryptographique et nonces à usage unique empêchant la réutilisation de jetons interceptés.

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

## Politique de Mot de Passe par Locataire

Les exigences de mot de passe sont configurables par locataire via TenantSettings. Chaque locataire peut définir la longueur minimale, les exigences de majuscules, de chiffres, de caractères spéciaux et la durée d'expiration. Le champ PasswordLastChanged sur l'entité Admin est vérifié par rapport aux PasswordExpiryDays du locataire pour imposer la rotation des mots de passe.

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

## Endpoints d'Authentification Admin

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

## Endpoints d'Authentification Utilisateur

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

## Limitation de Débit (Rate Limiting)

Les endpoints d'authentification sont protégés par plusieurs politiques de limitation de débit pour empêcher les attaques par force brute et les abus.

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

## Politique de Verrouillage Automatique

Verrouillage préventif de 15 minutes après 5 échecs consécutifs pour neutraliser les attaques par force brute.

> [!WARNING]
> Après 5 tentatives de connexion échouées, le compte est verrouillé pendant 15 minutes. Le compteur de verrouillage se réinitialise après une connexion réussie. Les administrateurs peuvent déverrouiller manuellement les comptes depuis le panneau d'administration.

---

## See Also

- [Rôles et Permissions (RBAC)](../../technical-docs/03-module-identity)
- [Système d'Audit](../../features/audit-system)
- [Authentification en Profondeur](../../technical-docs/03-module-identity)

