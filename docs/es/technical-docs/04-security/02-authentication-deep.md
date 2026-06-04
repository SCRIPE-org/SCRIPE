# Autenticación a Fondo

Ciclo de vida del JWT, hash BCrypt, bloqueo de cuentas, 2FA, OAuth, OTP, suplantación y gestión de sesiones.

Exploración exhaustiva de los mecanismos de identidad de SCRIPE.

## [security.authDeep.workspaceRoutingTitle]

[security.authDeep.workspaceRoutingIntro]

**Multi-Workspace Login Routing**

```mermaid
graph TD
    login(["POST /auth/login"])
    route(["Route Decision"])
    %% route: Inspect tenantId & isPlatformAdmin
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId present → strict isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin=true → TenantId=null lookup
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → search all tenants
    found0["0 Matches"]
    %% found0: Invalid credentials
    found1(["1 Match"])
    %% found1: Direct auth for that tenant
    foundN(["N Matches"])
    %% foundN: Return workspace list
    picker(["Workspace Picker (Frontend)"])
    relogin(["Re-login with tenantId"])
    auth(["Authenticate"])
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> auth
    caseAp --> auth
    caseB -->|"no results"| found0
    caseB -->|"exact one"| found1
    caseB -->|"multiple"| foundN
    found1 --> auth
    foundN --> picker
    picker --> relogin
    relogin -.-> caseA
```

| Flag | Type | Purpose |
| --- | --- | --- |
| tenantId | string? | Encrypted tenant ID from workspace selection or domain resolution. Triggers Case A. |
| isPlatformAdmin | boolean | Set to true when user selects 'Platform Administration' workspace. Triggers Case A' to prevent infinite discovery loop. |

> [!TIP]
> [security.authDeep.workspaceRoutingTip]

## Ciclo de Vida del Token JWT

Acceso ultracorto (15 min) respaldado por refrescos (7 días) que se destruyen y renuevan en cada solicitud exitosa.

**JWT Token Lifecycle**

```mermaid
graph LR
    login(["POST /auth/login"])
    validate{{"Validate Credentials"}}
    %% validate: BCrypt verify + account checks
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    issue(["Issue Token Pair"])
    %% issue: Access (15min) + Refresh (7d)
    use(["API Requests"])
    %% use: Bearer token in Authorization header
    expire["Access Token Expires"]
    refresh(["POST /auth/refresh"])
    reissue(["New Token Pair"])
    %% reissue: Old refresh token revoked
    logout["POST /auth/logout"]
    %% logout: Revoke all tokens
    login --> validate
    validate --> pwExpiry
    pwExpiry -->|"not expired"| issue
    issue --> use
    use -->|"after 15min"| expire
    expire --> refresh
    refresh --> reissue
    reissue -.->|"continue"| use
    use --> logout
```

### Estructura del JWT

<!-- Access Token Payload (decoded) -->
```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "given_name": "John",
  "family_name": "Doe",
  "role": "SuperAdmin",
  "permissions": [
    "admins.view", "admins.create", "admins.update",
    "users.view", "users.create", "roles.manage"
  ],
  "tenant_id": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "is_admin": "true",
  "impersonator_id": null,
  "iat": 1708444800,
  "exp": 1708445700,
  "iss": "scripe-api",
  "aud": "scripe-client"
}
```

| Claim | Purpose | Set By |
| --- | --- | --- |
| sub | User/Admin unique ID (Guid) | JwtService |
| email | Email address | JwtService |
| role | Primary role name | JwtService |
| permissions | Array of permission slugs | JwtService (from role) |
| tenant_id | Owning tenant ID | JwtService |
| is_admin | Admin vs User discriminator | JwtService |
| impersonator_id | Original admin ID during impersonation | ImpersonateCommand |
| exp | Expiration (15 min default) | JwtService |

## Hash de Contraseña BCrypt

Uso de factor de trabajo de carga (work factor = 12) intencionalmente lento para rechazar la fuerza bruta masiva (tarda ~250ms por verificación).

<!-- Password Hashing Implementation -->
```csharp
// Hash password with BCrypt (work factor = 12)
// ~250ms per hash — intentionally slow to resist brute force
var hashedPassword = BCrypt.Net.BCrypt.HashPassword(
    plainPassword,
    workFactor: 12  // 2^12 = 4,096 iterations
);

// Verify password during login
var isValid = BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
// Returns true/false — constant-time comparison prevents timing attacks
```

| Work Factor | Iterations | Time per Hash | Use Case |
| --- | --- | --- | --- |
| 10 | 1,024 | ~65ms | Development/testing |
| 11 | 2,048 | ~130ms | Low-security applications |
| 12 (default) | 4,096 | ~250ms | Production (SCRIPE default) |
| 13 | 8,192 | ~500ms | High-security environments |
| 14 | 16,384 | ~1s | Maximum security (very slow) |

## Bloqueo de Cuentas

5 intentos de contraseña fallidos generan 15 minutos de bloqueo ineludible o hasta ser liberado manualmente.

**Account Lockout Flow**

```mermaid
graph TD
    attempt(["Login Attempt"])
    check(["Check Lockout Status"])
    locked["Account Locked"]
    %% locked: Return 423 Locked
    verify{{"Verify Password"}}
    fail["Wrong Password"]
    %% fail: Increment FailedCount
    threshold{{"FailedCount >= 5?"}}
    lock["Lock Account (5 min)"]
    success(["Login Success"])
    %% success: Reset FailedCount
    attempt --> check
    check -->|"is locked"| locked
    check -->|"not locked"| verify
    verify -->|"wrong"| fail
    verify -->|"correct"| success
    fail --> threshold
    threshold -->|"yes"| lock
    threshold -.->|"no"| attempt
```

| Setting | Default Value | Configurable |
| --- | --- | --- |
| Max Failed Attempts | 5 | Yes (appsettings) |
| Lockout Duration | 5 minutes | Yes (appsettings) |
| Lockout on First Failure | No | — |
| Reset Counter on Success | Yes (automatic) | — |
| Admin Can Unlock | Yes (POST /admins/{id}/unlock) | — |

## Autenticación de Dos Factores (TOTP)

Mecanismo estándar con comprobación de la ventana temporal de autenticadores (Google, Authy).

**2FA Setup & Verification Flow**

```mermaid
graph TD
    enable(["POST /auth/2fa/enable"])
    %% enable: Generate TOTP secret + QR code
    qr(["Display QR Code"])
    %% qr: User scans with authenticator app
    confirm{{"POST /auth/2fa/confirm"}}
    %% confirm: User enters 6-digit code to verify setup
    backup(["Generate Backup Codes"])
    %% backup: 10 one-time-use recovery codes
    active(["2FA Active"])
    login(["Login Attempt"])
    verify{{"POST /auth/2fa/verify"}}
    %% verify: Enter TOTP code or backup code
    granted(["Access Granted"])
    enable --> qr
    qr --> confirm
    confirm --> backup
    backup --> active
    login -->|"if 2FA enabled"| verify
    verify -->|"valid code"| granted
```

<!-- TfaService — TOTP Implementation -->
<!-- highlight lines: 3, 4, 5, 6, 27, 28, 29, 30 -->
```csharp
public class TfaService : ITfaService
{
    private const int SecretLength = 20;     // 160-bit secret
    private const int CodeLength = 6;        // 6-digit TOTP
    private const int TimeStep = 30;         // 30-second window
    private const int BackupCodeCount = 10;  // 10 backup codes

    public TfaSetupResult EnableTfa(string userId)
    {
        // 1. Generate random secret
        var secretBytes = RandomNumberGenerator.GetBytes(SecretLength);
        var secret = Base32Encoding.ToString(secretBytes);

        // 2. Generate QR code URI (otpauth:// format)
        var uri = $"otpauth://totp/SCRIPE:{userId}?secret={secret}&issuer=SCRIPE";

        // 3. Generate backup codes
        var backupCodes = Enumerable.Range(0, BackupCodeCount)
            .Select(_ => GenerateBackupCode())
            .ToList();

        return new TfaSetupResult(secret, uri, backupCodes);
    }

    public bool VerifyCode(string secret, string code)
    {
        // Validate TOTP with ±1 time step tolerance
        var totp = new Totp(Base32Encoding.ToBytes(secret),
            step: TimeStep, totpSize: CodeLength);

        return totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));
    }

    private static string GenerateBackupCode()
        => $"{Random.Shared.Next(10000000, 99999999)}"; // 8-digit
}
```

## [security.authDeep.passwordExpiryTitle]

[security.authDeep.passwordExpiryIntro]

| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> [security.authDeep.passwordExpiryNote]

## Autenticación Externa (OAuth)

Soporte oficial y validación en servidor para tokens recibidos de Google, Facebook, Microsoft y Apple.

| Provider | Auth Type | Token Validation | Config Key |
| --- | --- | --- | --- |
| Google | OAuth 2.0 / OpenID Connect | Google TokenInfo API | ExternalAuth:Google:ClientId |
| Facebook | OAuth 2.0 | Facebook Graph API /me | ExternalAuth:Facebook:AppId |
| Apple | Sign in with Apple | Apple public keys + JWT | ExternalAuth:Apple:ServiceId |
| Microsoft | OAuth 2.0 / MSAL | Microsoft Graph API | ExternalAuth:Microsoft:ClientId |

<!-- ExternalAuthService — Provider Validation -->
```csharp
public class ExternalAuthService : IExternalAuthService
{
    public async Task<ExternalUserInfo?> ValidateTokenAsync(
        string provider, string token)
    {
        return provider.ToLower() switch
        {
            "google" => await ValidateGoogleTokenAsync(token),
            "facebook" => await ValidateFacebookTokenAsync(token),
            "apple" => await ValidateAppleTokenAsync(token),
            "microsoft" => await ValidateMicrosoftTokenAsync(token),
            _ => throw new ArgumentException($"Unknown provider: {provider}")
        };
    }
}

// Returned user info for account linking/creation
public record ExternalUserInfo(
    string ProviderId,     // Provider's unique user ID
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Provider        // "google", "facebook", etc.
);
```

## Sistema OTP (Contraseñas de Un Solo Uso)

Códigos de 6 dígitos con hash BCrypt transitorio para confirmación de correos, SMS o resets de contraseñas.

| OTP Purpose | Delivery | Length | Expiry | Max Attempts |
| --- | --- | --- | --- | --- |
| Email Verification | Email | 6 digits | 15 minutes | 3 |
| Phone Verification | SMS | 6 digits | 10 minutes | 3 |
| Password Reset | Email | 6 digits | 15 minutes | 3 |
| Rate Limit | Per IP | — | 60 seconds cooldown | 5 per hour |

<!-- OtpService — Code Generation & Verification -->
<!-- highlight lines: 10, 15, 16, 17, 30, 31 -->
```csharp
public class OtpService : IOtpService
{
    public async Task<string> GenerateAsync(
        string userId, OtpPurpose purpose, CancellationToken ct)
    {
        // 1. Invalidate any existing OTP for this user+purpose
        await _repository.InvalidateExistingAsync(userId, purpose, ct);

        // 2. Generate cryptographically random 6-digit code
        var code = RandomNumberGenerator.GetInt32(100000, 999999).ToString();

        // 3. Store hashed code (never store plaintext)
        var otpCode = new OtpCode
        {
            UserId = userId,
            Purpose = purpose,
            CodeHash = BCrypt.Net.BCrypt.HashPassword(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(15),
            RemainingAttempts = 3
        };

        await _repository.AddAsync(otpCode, ct);
        return code; // Return plaintext to send via email/SMS
    }

    public async Task<bool> VerifyAsync(
        string userId, string code, OtpPurpose purpose, CancellationToken ct)
    {
        var otp = await _repository.GetLatestAsync(userId, purpose, ct);
        if (otp is null || otp.ExpiresAt < DateTime.UtcNow) return false;
        if (otp.RemainingAttempts <= 0) return false;

        var isValid = BCrypt.Net.BCrypt.Verify(code, otp.CodeHash);
        if (!isValid)
        {
            otp.RemainingAttempts--;
            await _repository.SaveChangesAsync(ct);
            return false;
        }

        // Mark as used
        otp.UsedAt = DateTime.UtcNow;
        await _repository.SaveChangesAsync(ct);
        return true;
    }
}
```

## Suplantación de Administrador (Impersonation)

Tokens especiales emitidos a un SuperAdmin para visualizar y depurar el panel como otro usuario, con rastreo en auditoría adjunto.

**Admin Impersonation Flow**

```mermaid
graph LR
    super(["SuperAdmin"])
    impersonate{{"POST /admins/{id}/impersonate"}}
    check["Security Checks"]
    %% check: Can't impersonate protected/superior admins
    token(["Issue Impersonation Token"])
    %% token: Claims of target + impersonator_id claim
    act(["Act as Target Admin"])
    stop(["POST /admins/stop-impersonation"])
    restore(["Restore Original Token"])
    super --> impersonate
    impersonate --> check
    check -->|"allowed"| token
    token --> act
    act --> stop
    stop --> restore
```

> [!CAUTION]
> Una función altamente privilegiada de uso temporal (máximo 1 hora). No puede usarse sobre usuarios protegidos ni SuperAdmins homólogos.

## Gestión de Sesiones

Modelo sin estado (Stateless), donde el acceso vive en la memoria y el token de refresco en la Base de Datos o Cookie Segura.

| Token | Storage | Lifetime | Rotation |
| --- | --- | --- | --- |
| Access Token | Client memory (not localStorage) | 15 minutes | On refresh |
| Refresh Token | HttpOnly secure cookie or DB | 7 days | Single-use (rotate on use) |
| 2FA Session Token | Temporary in-memory | 5 minutes | One-time use |
| Impersonation Token | Client (replaces access) | Same as access | On stop-impersonation |

> [!TIP]
> Para el máximo nivel de seguridad, los JWT de actualización (refresh) deben enviarse a través de cookies HttpOnly y SameSite=Strict en el frontend.

## Puerta de Suspensión de Inquilino SSO

El ExternalLoginCommandHandler ahora incluye una puerta de seguridad para la suspensión del inquilino. Antes de emitir un JWT después de la autenticación SSO/OIDC, el controlador verifica el estado del inquilino del administrador. Si el inquilino está Suspendido o Cancelado, el inicio de sesión se rechaza con un error localizado, lo que evita que los usuarios desactivados eviten los controles de inicio de sesión estándar a través de SSO.

> [!CAUTION]
> Sin esta puerta, los usuarios de SSO podrían autenticarse a través de un IdP externo (por ejemplo, Google, Azure AD) y recibir un JWT de SCRIPE válido incluso si su inquilino ha sido suspendido o cancelado. Esta era una brecha de seguridad crítica que ha sido remediada.

## Llaves de paso (Passkeys / WebAuthn)

Las llaves de paso proporcionan un mecanismo de autenticación sin contraseña mediante criptografía de clave pública. Durante el registro, el navegador genera un par de claves pública y privada, envía la clave pública y el ID de credencial al servidor, y mantiene la clave privada segura en el autenticador del dispositivo. Durante el inicio de sesión, el servidor emite un desafío que el autenticador firma con la clave privada.

<!-- Passkey Registration Response Schema -->
```json
{
  "id": "AR9...xCQ",
  "rawId": "AR9...xCQ",
  "type": "public-key",
  "response": {
    "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwiY2hhbGxlbmdlIjoi...",
    "attestationObject": "o2NmbXRkbm9uZWdhdHRTdG10XGhhdXRoRGF0YVj...",
    "transports": ["internal", "hybrid"]
  }
}
```

## Federación Empresarial SAML 2.0

SAML 2.0 permite el inicio de sesión único (SSO) empresarial al federar la autenticación entre SCRIPE (que actúa como proveedor de servicios) y los proveedores de identidad corporativos (IdP) como Okta o Active Directory. El intercambio utiliza aserciones basadas en XML firmadas con certificados X.509 para verificar la identidad y mapear roles.

<!-- SAML AuthnRequest Payload Example -->
```xml
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    ID="_a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                    Version="2.0"
                    IssueInstant="2026-06-04T12:00:00Z"
                    Destination="https://idp.example.com/sso"
                    AssertionConsumerServiceURL="https://scripe.example.com/api/v1/auth/saml/acs/123">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://scripe.example.com/sp</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
</samlp:AuthnRequest>
```

## Handshake de Inicio de Sesión con Código QR

El inicio de sesión con código QR permite a los usuarios autenticarse instantáneamente en un cliente web escaneando un código QR con su aplicación móvil ya autenticada. El cliente web sondea el estado de la sesión hasta que la aplicación móvil confirma la sesión firmando el token de sesión y enviándolo junto con las credenciales de sesión activas del usuario.

**QR Login Handshake Flow**

```mermaid
graph TD
    req(["Web Client: POST /qr-login/session"])
    qr(["Render QR Code"])
    %% qr: Contains SessionId & TenantId
    poll{{"Web Client: Poll /qr-login/poll/{sessionId}"}}
    scan(["Mobile App: Scan QR Code"])
    confirm{{"Mobile App: POST /qr-login/confirm"}}
    %% confirm: Submits session signature + user JWT
    ok(["Poll Returns 200 Success"])
    %% ok: Issues new JWT to Web Client
    req --> qr
    qr --> poll
    qr -.-> scan
    scan --> confirm
    confirm --> ok
```

---

## See Also

- [Visión General de la Seguridad](../../technical-docs/04-security)
- [Protección de Datos](../../technical-docs/04-security)
- [Seguridad de la API](../../technical-docs/04-security)
- [Autenticación](../../technical-docs/03-features)

