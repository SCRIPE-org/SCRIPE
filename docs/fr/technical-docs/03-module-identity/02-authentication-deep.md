# Authentification en Profondeur

Cycle de vie des JWT, hachage BCrypt, verrouillage de compte, 2FA, OAuth, OTP et gestion de session.

Analyse approfondie de tous les mécanismes d'authentification de la plateforme.

## Acheminement de Connexion Multi-Espaces

Lors d'une connexion globale sans locataire prédéfini, le gestionnaire applique un algorithme à 3 branches : connexion par tenantId, connexion directe administrateur plateforme via isPlatformAdmin et recherche d'organisations par adresse e-mail.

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
> L'indicateur isPlatformAdmin signale au serveur d'authentifier directement l'administrateur sans locataire (TenantId = null), prévenant les boucles infinies de découverte.

## Cycle de vie des Jetons JWT

Les jetons d'accès ont une durée de vie très courte et sont renouvelés via un processus de rotation à usage unique.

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

### Structure des Jetons JWT

<!-- Access Token Payload (decoded) -->
```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@example.com",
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

## Hachage de Mot de Passe BCrypt

Chaque vérification prend intentionnellement environ 250 ms (facteur de charge : 12) pour anéantir les attaques par force brute.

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

## Verrouillage de Compte

Après 5 tentatives infructueuses, le compte est verrouillé pour 15 minutes.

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

## Authentification à Deux Facteurs (TOTP)

Les jetons de session 2FA temporaires exigent une validation TOTP finale.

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

## Application de l'Expiration des Mots de Passe

Après contrôle des accès, ITenantPasswordValidator vérifie si le mot de passe a dépassé le délai PasswordExpiryDays fixé par le locataire, imposant MustChangePassword = true.

| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> Une valeur à 0 neutralise l'expiration. Lorsque la règle est active, le système compare (PasswordLastChanged + ExpiryDays) à DateTime.UtcNow.

## Authentification Externe (OAuth)

S'intègre avec Google, Facebook, Apple et Microsoft.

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

## Système OTP (Mots de Passe à Usage Unique)

Codes à 6 chiffres pour les réinitialisations et vérifications d'e-mail/téléphone.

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

## Usurpation d'Identité (Impersonation)

Les SuperAdmins peuvent usurper l'identité d'autres comptes pour le support technique, tout en conservant une trace d'audit détaillée.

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
> Opération hautement privilégiée. Le système bloque l'usurpation d'identité sur les comptes de niveau égal ou supérieur.

## Gestion des Sessions

Modèle sans état (stateless). Les jetons JWT gèrent l'autorisation client sans saturer le serveur.

| Token | Storage | Lifetime | Rotation |
| --- | --- | --- | --- |
| Access Token | Client memory (not localStorage) | 15 minutes | On refresh |
| Refresh Token | HttpOnly secure cookie or DB | 7 days | Single-use (rotate on use) |
| 2FA Session Token | Temporary in-memory | 5 minutes | One-time use |
| Impersonation Token | Client (replaces access) | Same as access | On stop-impersonation |

> [!TIP]
> Pour une sécurité maximale, configurez les jetons d'actualisation pour qu'ils soient envoyés en tant que cookies HttpOnly, Secure et SameSite=Strict.

## Verrouillage des Locataires Suspendus en SSO

ExternalLoginCommandHandler contrôle le statut de l'organisation avant la délivrance du jeton JWT. Si celle-ci est suspendue ou résiliée, l'accès est rejeté.

> [!CAUTION]
> Sans ce contrôle, des utilisateurs rattachés à des organisations révoquées pourraient obtenir un accès actif via des fournisseurs comme Google ou Azure AD.

---

## See Also

- [Vue d'ensemble de la Sécurité](../../technical-docs/22-security)
- [Protection des Données](../../technical-docs/22-security)
- [Sécurité de l'API](../../technical-docs/22-security)
- [Authentification](../../technical-docs/03-module-identity)

