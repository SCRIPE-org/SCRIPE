# User Authentifizierungs-API

User-Registrierung, Verifizierung, OAuth und Passwort-Resets.

API für Endbenutzer (Self-Service) zur Anmeldung und Kontoverwaltung.

## Basis-Konfiguration

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## Registrierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | Registriert ein neues Benutzerkonto. | None | -- |

#### Request

<!-- POST /user-auth/register -->
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss1!",
  "confirmPassword": "SecureP@ss1!",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321"
}
```

#### Response (201)

<!-- Register — Success Response -->
```json
{
  "id": "new-user-uuid",
  "email": "user@example.com",
  "message": "Registration successful. Please verify your email.",
  "requiresEmailVerification": true
}
```

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | Gibt Access- und Refresh-Tokens zurück. | None | -- |

<!-- POST /user-auth/login — Same structure as admin auth -->
```json
// Request
{ "email": "user@example.com", "password": "SecureP@ss1!" }

// Response (200)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "Alice",
    "role": "User",
    "tenantId": "tenant-uuid",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## Externe Authentifizierung

Unterstützung für Google, Facebook, Apple und Microsoft OAuth.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | Führt den OAuth-Login durch. | None | -- |

#### Google Login

<!-- External Login — Google -->
```json
// Request
{
  "provider": "google",
  "token": "ya29.a0AfH6SMC...",
  "tenantId": "tenant-uuid"
}

// Response (200) — New or existing user
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "isNewUser": true,
  "user": {
    "id": "user-uuid",
    "email": "alice@gmail.com",
    "firstName": "Alice",
    "lastName": "Johnson",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### Facebook Login

<!-- External Login — Facebook -->
```json
{
  "provider": "facebook",
  "token": "EAAGm0PX4ZCps...",
  "tenantId": "tenant-uuid"
}
```

#### Apple Login

<!-- External Login — Apple -->
```json
{
  "provider": "apple",
  "token": "eyJraWQiOiI4NkQ4OT...",
  "tenantId": "tenant-uuid"
}
```

## E-Mail- & Telefon-Verifizierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | Verifiziert eine E-Mail per 6-stelligem OTP. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | Verifiziert eine Telefonnummer per SMS-OTP. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | Sendet oder sendet einen Verifizierungscode erneut. | None | -- |

#### Verify Email

<!-- POST /user-auth/verify-email -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response (200)
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```

#### Send Verification

<!-- POST /user-auth/send-verification -->
```json
// Request
{
  "email": "user@example.com",
  "type": "email"  // "email" | "phone"
}

// Response (200)
{
  "message": "Verification code sent",
  "expiresIn": 900
}

// Rate limited: max 5 requests per hour per email/phone
```

## Passwort zurücksetzen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | Fordert einen Reset-Code an. | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | Setzt das Passwort per Code zurück. | None (uses OTP) | -- |

#### Forgot Password

<!-- POST /user-auth/forgot-password -->
```json
// Request
{ "email": "user@example.com" }

// Response (200) — Always returns success (prevent email enumeration)
{ "message": "If an account exists, a reset code has been sent" }
```

#### Reset Password

<!-- POST /user-auth/reset-password -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecureP@ss2!",
  "confirmPassword": "NewSecureP@ss2!"
}

// Response (200)
{ "message": "Password reset successfully" }
```

## Token-Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | Aktualisiert das Token-Paar. | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | Beendet die Sitzung. | Bearer Token | -- |

## User Zwei-Faktor-Authentifizierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | Generiert das TOTP-Secret. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | Bestätigt 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | Verifiziert den 2FA-Code beim Login. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | Deaktiviert 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | Generiert Backup-Codes. | Bearer Token | -- |

## User-Profil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | Ruft das User-Profil ab. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | Aktualisiert Profildaten. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | Ändert das Passwort. | Bearer Token | -- |

## Zusammenfassung der Endpunkte

| # | Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- | --- |
| 1 | /user-auth/register | POST | None | global |
| 2 | /user-auth/login | POST | None | auth |
| 3 | /user-auth/external-login | POST | None | auth |
| 4 | /user-auth/refresh | POST | Refresh Token | auth |
| 5 | /user-auth/logout | POST | Bearer | global |
| 6 | /user-auth/verify-email | POST | None | otp |
| 7 | /user-auth/verify-phone | POST | None | otp |
| 8 | /user-auth/send-verification | POST | None | otp |
| 9 | /user-auth/forgot-password | POST | None | otp |
| 10 | /user-auth/reset-password | POST | None | otp |
| 11 | /user-auth/2fa/enable | POST | Bearer | global |
| 12 | /user-auth/2fa/confirm | POST | Bearer | global |
| 13 | /user-auth/2fa/verify | POST | 2FA Session | auth |
| 14 | /user-auth/2fa/disable | POST | Bearer | global |
| 15 | /user-auth/2fa/backup-codes | POST | Bearer | global |
| 16 | /user-auth/me | GET | Bearer | global |
| 17 | /user-auth/profile | PUT | Bearer | global |
| 18 | /user-auth/change-password | PUT | Bearer | global |
| 19 | /user-auth/sessions | GET | Bearer | global |

> [!NOTE]
> Die User-Auth API ist von der Admin-Auth API komplett getrennt.

---

## See Also

- [Authentifizierungs-API (Admin)](../../technical-docs/05-api-reference)
- [Authentifizierung im Detail](../../technical-docs/04-security)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)

