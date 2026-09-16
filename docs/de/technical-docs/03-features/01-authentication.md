# Authentifizierung

Duale Authentifizierung (Admin + User), Multi-Workspace-Routing, JWT-Tokens, 2FA mit Backup-Codes, Durchsetzung des Passwortablaufs, SSO-Sperrgatter und mandantenspezifische Passwortrichtlinien.

SCRIPE bietet ein sichere Authentifizierungssystem mit JWT-Access-Tokens, Refresh-Token-Rotation, optionaler Zwei-Faktor-Authentifizierung, Multi-Workspace-Anmeldeerkennung, Passwortablaufdurchsetzung und umfassendem Rate-Limiting. Das System unterstützt separate Admin- und User-Authentifizierungspipelines mit unterschiedlichen JWT-Claims und Berechtigungen.

## Authentifizierungs-Ablauf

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

## Zwei-Faktor-Authentifizierung (Deep Dive)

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

## Multi-Workspace-Anmeldeerkennung

Wenn sich ein Administrator über die Plattform-Domain anmeldet (ohne vordefinierten Mandanten), führt das Backend einen Routing-Algorithmus mit 3 Fällen aus. Fall A verwendet eine bereitgestellte tenantId für eine strikte Domain-Isolierung. Fall A' wird ausgelöst, wenn das Flag isPlatformAdmin gesetzt ist – dies sucht direkt nach dem Plattform-Admin (TenantId = null) und umgeht die Workspace-Erkennung vollständig, um Endlosschleifen zu verhindern. Fall B führt die Workspace-Erkennung durch: Zuerst wird nach einem Plattform-Admin gesucht, dann werden alle Mandanten per E-Mail durchsucht – bei mehreren Treffern wird eine Arbeitsbereichsauswahl zurückgegeben.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> Das Flag isPlatformAdmin wurde eingeführt, um eine kritische Schleife zu lösen: Wenn ein Plattform-Admin 'Plattform-Administration' aus der Arbeitsbereichsauswahl wählte, wurde die Workspace-Erkennung erneut ausgelöst (da kein tenantId für die Plattform vorhanden war). Das Flag signalisiert dem Backend nun, die Erkennung zu überspringen und sich direkt mit dem Plattform-Admin-Datensatz zu authentifizieren.

## OIDC/SSO-Callback & Arbeitsbereichsauswahl

Bei Single Sign-On-Callbacks (OIDC/SAML) löst das System die E-Mail-Adresse auf und prüft, ob mehrere Arbeitsbereiche verknüpft sind. Wenn mehrere Kandidaten-Arbeitsbereiche vorhanden sind, wird ein temporäres Arbeitsbereichs-Auswahltoken generiert und im Cache unter `sso-login-selection:{token}` gespeichert. Der Benutzer wird zur Auswahl eines Arbeitsbereichs weitergeleitet, wodurch anschließend der Befehl `CompleteOidcWorkspaceSelectionCommand` gesendet wird, um die ausgewählte Tenant-ID zu entschlüsseln und die endgültigen JWTs auszustellen.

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

## Durchsetzung des Passwortablaufs

Während der Anmeldung, nach der BCrypt-Verifizierung und den Kontosperrprüfungen, ruft der Handler den ITenantPasswordValidator auf, um zu prüfen, ob das Passwort des Administrators die Einstellung PasswordExpiryDays des Mandanten überschritten hat. Wenn es abgelaufen ist, enthält die Antwort MustChangePassword = true, was das Frontend zwingt, den Administrator auf die Passwortänderungsseite umzuleiten. Der Administrator erhält ein gültiges JWT, kann jedoch nicht auf das Dashboard zugreifen, bis das Passwort aktualisiert wurde.

## MustChangePassword-Middleware & Whitelist

Wenn ein Passwort abläuft, erhält das JWT des Benutzers den Claim `mcp: true`. Die `MustChangePasswordMiddleware` blockiert alle eingehenden Anfragen mit 403 Forbidden, es sei denn, die Anforderung entspricht der Whitelist: Passwortänderungs-Endpunkt `/api/v1/admins/{adminId}/change-password`, Profildetails `/api/v1/auth/admin/me`, Token-Aktualisierung `/api/v1/auth/admin/refresh`, Sitzungsabmeldungen `/api/v1/auth/admin/logout` oder `/api/v1/auth/admin/revoke` sowie der Systemdiagnose-Endpunkt `/health`.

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

## SSO-Mandantensperrgatter

Der ExternalLoginCommandHandler enthält ein Sicherheitsgatter für Mandantensperren. Nach der SSO-Token-Validierung und der Kontoverknüpfung prüft der Handler den Mandantenstatus des Administrators. Wenn der Mandant gesperrt oder gekündigt ist, wird die Anmeldung mit einem lokalisierten Fehler abgelehnt. Dies verhindert, dass deaktivierte Benutzer Standard-Anmeldeprüfungen über SSO-Anbieter wie Google oder Azure AD umgehen.

> [!WARNING]
> Ohne dieses Gatter könnten sich SSO-Benutzer über einen externen Identitätsanbieter authentifizieren und ein gültiges SCRIPE-JWT erhalten, selbst wenn ihr Mandant gesperrt wurde. Alle SSO-Anmeldepfade erzwingen nun dieselben Mandantenstatusprüfungen wie die Standard-Passwortanmeldung.

## JWT-Token Konfiguration

Das System verwendet kurzlebige Access-Tokens (15 Minuten) und langlebige Refresh-Tokens (7 Tage). Refresh-Tokens werden bei jeder Verwendung rotiert, um Wiederverwendungsangriffe zu verhindern.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### Token-Validierung & Claim-Prüfungen

Beide Authentifizierungspipelines teilen denselben JWT-Token-Validierungsprozess. Die Middleware überprüft Name-Identifier-Claims, prüft das 'admin'-Flag und fragt die Datenbank unter Umgehung globaler Abfragefilter mit `IgnoreQueryFilters()` ab, um sicherzustellen, dass das Administrator- oder Benutzerkonto noch aktiv und nicht logisch gelöscht ist.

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

## Duale Authentifizierung (Admin & User)

SCRIPE verfügt über zwei separate Authentifizierungspipelines. Die Admin-Authentifizierung (AdminAuthController) stellt JWTs mit admin-spezifischen Claims (TenantId, IsSuperAdmin, Roles) aus. Die User-Authentifizierung (UserAuthController) stellt JWTs mit benutzerspezifischen Claims (NationalId, Gender, Country) aus. Jede Pipeline hat ihre eigenen Anmelde-, Registrierungs- und Token-Aktualisierungs-Endpunkte.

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

## Admin-Entität (Sicherheitsfunktionen)

Die Admin-Entität verfügt über mehrere sicherheitskritische Felder, die das Kontoverhalten und den Schutz steuern.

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

## Anti-Replay-Fenster & TOTP-Sicherheit

Um Token-Wiederverwendungsangriffe zu verhindern, implementiert der `Verify2FACommandHandler` ein striktes 60-Sekunden-Anti-Replay-Fenster. Er berechnet einen SHA256-Hash des Verifizierungscodes und vergleicht ihn mit `LastTwoFactorCodeUsed` unter Prüfung des Zeitstempels `LastTwoFactorCodeUsedAt`. Wenn derselbe Code innerhalb von 60 Sekunden erneut verwendet wird, wird er abgewiesen.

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

## Mandantenbezogene Passwortrichtlinie

Passwortanforderungen sind pro Mandant über TenantSettings konfigurierbar. Jeder Mandant kann Mindestlänge, Großbuchstaben, Zahlen, Sonderzeichen und Ablaufdauer festlegen. Das Feld PasswordLastChanged in der Admin-Entität wird mit den PasswordExpiryDays des Mandanten abgeglichen, um die Passwortrotation zu erzwingen.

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

## Admin Auth Endpunkte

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

## User Auth Endpunkte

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

## Rate Limiting

Authentifizierungsendpunkte sind durch mehrere Rate-Limiting-Richtlinien geschützt, um Brute-Force-Angriffe und Missbrauch zu verhindern.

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

## Sperrrichtlinien & Brute-Force-Grenzwerte

Der Brute-Force-Schutz setzt `MaxFailedAttempts = 5` und eine Sperrdauer von `LockoutMinutes = 15` voraus. Während einer Sperre wird die Passwortvalidierung vollständig umgangen, um Timing-Angriffe und CPU-Überlastung zu verhindern, und es wird ein sofortiger Fehler für ein gesperrtes Konto zurückgegeben.

> [!WARNING]
> Nach 5 fehlgeschlagenen Anmeldeversuchen wird das Konto für 15 Minuten gesperrt. Der Sperrzähler wird nach einer erfolgreichen Anmeldung zurückgesetzt. Administratoren können Konten manuell über das Admin-Panel entsperren.

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)
- [Audit-System](../../technical-docs/03-features)
- [Authentifizierung im Detail](../../technical-docs/04-security)

