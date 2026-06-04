# API d'Authentification des Utilisateurs (Clients)

Processus de libre-service (Self-Service) : inscription externe, SSO OAuth, activation de téléphone, et réinitialisations de clés.

API spécialisée pour la couche frontale des clients finaux. L'accès à cette API est catégoriquement refusé aux opérateurs administratifs internes.

## Configuration de Base

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## Inscription (Registration)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | Création autonome d'un nouvel utilisateur rattaché au locataire de la plateforme. | None | -- |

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

## Connexion

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | Retourne les clés JWT cloisonnées aux rôles clients. | None | -- |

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

## Authentification via Tiers (OAuth)

Prend en charge les jetons d'identité de fournisseurs extérieurs.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | Mappage ou création automatique de compte via la validation SSL d'un jeton externe social. | None | -- |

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

## Vérification E-Mail et Téléphone (OTP)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | Validation définitive d'une adresse de contact à l'aide du code à 6 chiffres. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | Procédé de validation via un appel d'API SMS externe. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | Déclenche l'envoi de l'OTP. Sévèrement protégé par le Rate Limiting. | None | -- |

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

## Processus de Réinitialisation des Mots de Passe

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | Le système renvoie systématiquement un HTTP 200 Succès pour éviter la révélation et l'énumération par des attaquants. | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | Action finale qui clôture l'OTP émis et le remplace par un nouveau condensé BCrypt. | None (uses OTP) | -- |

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

## Gestion des Accès

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | Appel de rotation silencieuse invisible pour le client Web. | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | Arrêt de la session et purge du Refresh Token des bases de données de l'API. | Bearer Token | -- |

## 2FA Utilisateur Final

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | QR générateur de la graine secrète du client. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | Émission des jetons de récupération hors-ligne. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | Seconde étape du blocage de connexion. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | Abolition de l'authentification 2FA personnelle. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | Générer une nouvelle carte de secours imprimable. | Bearer Token | -- |

## Opérations de Profil Utilisateur

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | Récupération des métadonnées liées à son identité de domaine public. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | Modification des champs signalétiques mineurs. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | Renouvellement du mot de passe direct. | Bearer Token | -- |

## Résumé des Interfaces de Sécurité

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
> Alerte de Sécurité Architecturale : La base de données rejette les JWT d'utilisateurs sur les points de terminaison d'administration. Une tentative de substitution retournera une violation du protocole d'authentification 401.

---

## See Also

- [API d'Authentification (Console d'Administration)](../../technical-docs/05-api-reference)
- [Authentification en Profondeur](../../technical-docs/04-security)
- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)

