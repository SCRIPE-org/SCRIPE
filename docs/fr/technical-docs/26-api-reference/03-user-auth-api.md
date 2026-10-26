# API d'Authentification des Utilisateurs (Clients)

Processus de libre-service (Self-Service) : inscription externe, SSO OAuth, activation de téléphone, et réinitialisations de clés.

API spécialisée pour la couche frontale des clients finaux. L'accès à cette API est catégoriquement refusé aux opérateurs administratifs internes.

## Configuration de Base

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/user | All regular user (client) auth endpoints base path |
| Profile Base URL | /api/v1/Users | User profile management endpoints |
| Auth Required | Partial | Login, register, external-login, verification, refresh, and password-reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), password-reset, otp-verification | Protects client-facing auth endpoints |
| Content-Type | application/json | All requests and responses use JSON format |

## Inscription (Registration)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/register` | Création autonome d'un nouvel utilisateur rattaché au locataire de la plateforme. | None | -- |

#### Registration Request

<!-- POST /api/v1/auth/user/register — Request Body -->
```json
{
  "username": "alicejohnson",
  "password": "SecureP@ssword1!",
  "email": "alice@example.com",
  "phoneNumber": "+1234567890",
  "tenantCode": "ACME" // Public tenant workspace code
}
```

#### Registration Response (201)

<!-- Registration Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid-12345",
    "email": "alice@example.com",
    "username": "alicejohnson",
    "firstName": null,
    "lastName": null,
    "role": "User",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantCode": "ACME",
    "emailVerified": false,
    "phoneVerified": false
  }
}
```

## Connexion

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | Retourne les clés JWT cloisonnées aux rôles clients. | None | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | Initier le parcours d'authentification SSO ou OAuth2 avec un fournisseur externe. | None | -- |

#### Password Login

<!-- POST /api/v1/auth/user/login — Request -->
```json
{
  "username": "alicejohnson", // Can be email or username
  "password": "SecureP@ssword1!",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0" // Optional
}
```

#### OAuth Login (Google/etc.)

<!-- POST /api/v1/auth/user/login/google — Request -->
```json
{
  "token": "oauth-provider-id-token-here...",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid-12345",
    "email": "alice@example.com",
    "username": "alicejohnson",
    "role": "User",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## Vérification E-Mail et Téléphone (OTP)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/verify-email` | Validation définitive d'une adresse de contact à l'aide du code à 6 chiffres. | None | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | Procédé de validation via un appel d'API SMS externe. | None | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | Envoyer un jeton de vérification à l'adresse email principale de l'utilisateur. | None | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | Envoyer un code OTP de vérification par SMS au numéro de mobile renseigné. | None | -- |

#### Verify Email

<!-- POST /api/v1/auth/user/verify-email — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com",
  "code": "654321"
}

// Response (200 OK)
{
  "message": "Email verified successfully"
}
```

#### Send Email OTP

<!-- POST /api/v1/auth/user/send-email-verification — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Verify Phone

<!-- POST /api/v1/auth/user/verify-phone — Request & Response -->
```json
// Request Body
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}

// Response (200 OK)
{
  "message": "Phone verified successfully"
}
```

## Processus de Réinitialisation des Mots de Passe

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/request-password-reset` | Le système renvoie systématiquement un HTTP 200 Succès pour éviter la révélation et l'énumération par des attaquants. | None | -- |
| `POST` | `/api/v1/auth/user/reset-password` | Action finale qui clôture l'OTP émis et le remplace par un nouveau condensé BCrypt. | None | -- |

#### Request Reset OTP

<!-- POST /api/v1/auth/user/request-password-reset — Request & Response -->
```json
// Request
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Reset Password with OTP

<!-- POST /api/v1/auth/user/reset-password — Request -->
```json
// Request
{
  "email": "alice@example.com",
  "code": "123456",
  "newPassword": "NewSecurePassword2!"
}
```

## Gestion des Accès

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/refresh` | Appel de rotation silencieuse invisible pour le client Web. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/user/logout` | Arrêt de la session et purge du Refresh Token des bases de données de l'API. | Bearer Token | -- |

## 2FA Utilisateur Final

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/2fa/enable` | QR générateur de la graine secrète du client. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/confirm` | Émission des jetons de récupération hors-ligne. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/verify` | Seconde étape du blocage de connexion. | None | -- |
| `POST` | `/api/v1/auth/user/2fa/disable` | Abolition de l'authentification 2FA personnelle. | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:alice@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request & Response -->
```json
// Request
{
  "code": "123456"
}

// Response (200 OK)
{
  "message": "2FA enabled successfully"
}
```

## Authentification via Tiers (OAuth)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/user/external-logins` | Lister l'ensemble des services de connexion externes liés à cet utilisateur. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/external-logins/link` | Associer un compte externe social ou OIDC au profil utilisateur. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/user/external-logins/{externalLoginId}` | Supprimer une liaison d'identité externe du compte utilisateur. | Bearer Token | -- |

## Opérations de Profil Utilisateur

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Users/me` | Récupération des métadonnées liées à son identité de domaine public. | Bearer Token | -- |

<!-- GET /api/v1/Users/me — Response -->
```json
{
  "id": "user-uuid-12345",
  "username": "alicejohnson",
  "email": "alice@example.com",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/user1.png",
  "isActive": true,
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "emailVerified": true,
  "phoneVerified": false,
  "createdAt": "2026-06-25T14:20:00Z"
}
```

## Résumé des Interfaces de Sécurité

| Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- |
| /api/v1/auth/user/register | POST | None | global |
| /api/v1/auth/user/login | POST | None | auth |
| /api/v1/auth/user/login/{provider} | POST | None | auth |
| /api/v1/auth/user/verify-email | POST | None | otp |
| /api/v1/auth/user/verify-phone | POST | None | otp |
| /api/v1/auth/user/send-email-verification | POST | None | otp |
| /api/v1/auth/user/send-phone-verification | POST | None | otp |
| /api/v1/auth/user/request-password-reset | POST | None | password-reset |
| /api/v1/auth/user/reset-password | POST | None | global |
| /api/v1/auth/user/refresh | POST | None | token-refresh |
| /api/v1/auth/user/logout | POST | Bearer | global |
| /api/v1/auth/user/2fa/enable | POST | Bearer | global |
| /api/v1/auth/user/2fa/confirm | POST | Bearer | global |
| /api/v1/auth/user/2fa/verify | POST | None | auth |
| /api/v1/auth/user/2fa/disable | POST | Bearer | global |
| /api/v1/auth/user/external-logins | GET | Bearer | global |
| /api/v1/auth/user/external-logins/link | POST | Bearer | global |
| /api/v1/auth/user/external-logins/{externalLoginId} | DELETE | Bearer | global |
| /api/v1/Users/me | GET | Bearer | global |

> [!NOTE]
> Alerte de Sécurité Architecturale : La base de données rejette les JWT d'utilisateurs sur les points de terminaison d'administration. Une tentative de substitution retournera une violation du protocole d'authentification 401.

---

## See Also

- [API d'Authentification (Console d'Administration)](../../technical-docs/26-api-reference)
- [Authentification en Profondeur](../../technical-docs/03-module-identity)
- [API de Gestion des Administrateurs](../../technical-docs/26-api-reference)

