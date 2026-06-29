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

## Détection de Connexion Multi-Espace de Travail

Lorsqu'un administrateur se connecte à partir du domaine de la plateforme (sans locataire pré-résolu), le backend exécute un algorithme de routage à 3 cas. Le cas A utilise un tenantId fourni pour une isolation stricte du domaine. Le cas A' se déclenche lorsque l'indicateur isPlatformAdmin est défini — cela recherche directement l'admin de la plateforme (TenantId = null) et contourne complètement la détection de l'espace de travail, évitant ainsi une boucle infinie. Le cas B effectue la détection de l'espace de travail : il vérifie d'abord la présence d'un admin de la plateforme, puis recherche tous les locataires par e-mail — renvoyant un sélecteur d'espace de travail si plusieurs correspondances sont trouvées.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> L'indicateur isPlatformAdmin a été introduit pour résoudre une boucle critique : lorsqu'un administrateur de plateforme sélectionnait 'Administration de la Plateforme' dans le sélecteur d'espace de travail, cela déclenchait à nouveau la détection de l'espace de travail (car il n'y a pas de tenantId pour la plateforme). L'indicateur signale désormais au backend de sauter la détection et de s'authentifier directement par rapport à l'enregistrement admin de la plateforme.

## Rappel OIDC/SSO et Sélection de l'Espace de Travail

Pour les rappels d'authentification unique (OIDC/SAML), le système résout l'e-mail et vérifie si plusieurs espaces de travail sont liés. Si plusieurs espaces de travail candidats existent, un jeton temporaire de sélection d'espace de travail est généré et stocké dans le cache sous `sso-login-selection:{token}`. L'utilisateur est redirigé pour choisir un espace de travail, ce qui déclenche ensuite `CompleteOidcWorkspaceSelectionCommand` pour décrypter l'identifiant de locataire sélectionné et émettre les jetons JWT finaux.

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

## Application de l'Expiration du Mot de Passe

Lors de la connexion, après la vérification BCrypt et les contrôles de verrouillage, le gestionnaire invoque ITenantPasswordValidator to check if the admin's password has exceeded the tenant's PasswordExpiryDays setting. If expired, the response includes MustChangePassword = true, forcing the frontend to redirect the admin to the change-password page. The admin receives a valid JWT but cannot access the dashboard until the password is updated.

## Middleware MustChangePassword et Liste Blanche

Lorsqu'un mot de passe expire, le JWT de l'utilisateur reçoit la revendication `mcp: true`. Le middleware `MustChangePasswordMiddleware` bloque toutes les requêtes entrantes avec un statut 403 Forbidden, sauf si la requête correspond à la liste blanche : changement de mot de passe `/api/v1/admins/{adminId}/change-password`, profil `/api/v1/auth/admin/me`, rafraîchissement `/api/v1/auth/admin/refresh`, déconnexions `/api/v1/auth/admin/logout` ou `/api/v1/auth/admin/revoke`, et l'état du système `/health`.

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

## Porte de Suspension de Locataire SSO

L'ExternalLoginCommandHandler inclut une porte de sécurité pour la suspension des locataires. Après la validation du jeton SSO et la liaison du compte, le gestionnaire vérifie le statut du locataire de l'administrateur. Si le locataire est suspendu ou annulé, la connexion est rejetée avec une erreur localisée — empêchant les utilisateurs désactivés de contourner les contrôles de connexion standard via des fournisseurs SSO comme Google ou Azure AD.

> [!WARNING]
> Sans cette porte, les utilisateurs SSO pourraient s'authentifier via un fournisseur d'identité externe et recevoir un JWT SCRIPE valide même si leur locataire a été suspendu. Tous les chemins de connexion SSO imposent désormais les mêmes contrôles de statut de locataire que la connexion par mot de passe standard.

## Configuration des Jetons JWT

Le système utilise des jetons d'accès de courte durée (15 minutes) avec des jetons d'actualisation de longue durée (7 jours). Les jetons d'actualisation sont pivotés à chaque utilisation pour empêcher les attaques par rejeu.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### Validation des Jetons et Vérification des Revendications

Les deux pipelines d'authentification partagent le même processus de validation des jetons JWT. Le middleware vérifie les revendications de l'identifiant de nom, vérifie l'indicateur 'admin' et interroge la base de données en contournant les filtres de requête globaux via `IgnoreQueryFilters()` pour vérifier que le compte administrateur ou utilisateur est toujours actif et n'a pas été supprimé logiquement.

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

## Fenêtre Anti-Rejeu et Sécurité TOTP

Pour éviter les attaques par rejeu de jetons, le `Verify2FACommandHandler` applique une fenêtre anti-rejeu stricte de 60 secondes. Il calcule un hachage SHA256 du code de vérification, le compare à `LastTwoFactorCodeUsed` et vérifie le timestamp de `LastTwoFactorCodeUsedAt`. Si le même code est réutilisé dans les 60 secondes, il est rejeté.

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

## Politiques de Verrouillage et Limites de Brute-Force

La protection contre la force brute définit `MaxFailedAttempts = 5` et une durée de verrouillage de `LockoutMinutes = 15`. Pendant le verrouillage, la validation du mot de passe est entièrement contournée pour éviter les attaques temporelles et l'épuisement du CPU, renvoyant une erreur de compte verrouillé immédiate.

> [!WARNING]
> Après 5 tentatives de connexion échouées, le compte est verrouillé pendant 15 minutes. Le compteur de verrouillage se réinitialise après une connexion réussie. Les administrateurs peuvent déverrouiller manuellement les comptes depuis le panneau d'administration.

---

## See Also

- [Rôles et Permissions (RBAC)](../../technical-docs/03-features)
- [Système d'Audit](../../technical-docs/03-features)
- [Authentification en Profondeur](../../technical-docs/04-security)

