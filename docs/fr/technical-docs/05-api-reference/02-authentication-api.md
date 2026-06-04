# API d'Authentification (Console d'Administration)

L'entrée principale du tableau de bord : gestion de profil, rotation de jetons, MFA et déconnexions.

Cette interface gère exclusivement l'accès privilégié des opérateurs internes. Les requêtes s'exécutent sur la racine /api/v1/auth.

## Configuration de Base

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## Connexion (Login)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | Processus d'identification initial. Retourne le jeton d'accès et le jeton de rafraîchissement (refresh token). | None | -- |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## Rafraîchissement des Jetons

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | Consomme le Refresh Token valide stocké et émet une nouvelle paire cryptographique. | None (uses refresh token) | -- |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## Déconnexion (Logout)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | Détruit tous les jetons persistants et déconnecte les services actifs associés. | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## Authentification à Deux Facteurs (2FA)

Les protocoles TOTP intégrés aux applications d'authentification classiques (Google, Microsoft, Authy).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | Émission du Secret aléatoire codé en URI QR Code pour initialisation. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | Consolide le réglage initial en validant le premier code entré. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | Poursuite du processus de connexion lorsqu'un jeton Session-2FA a été fourni à l'étape 1. | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | Suspension manuelle et désactivation des sécurités du compte de cet administrateur. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | Génération de codes imprimables d'urgence et écrasement de la liste de secours précédente. | Bearer Token | -- |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## Gestion de Profil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | Récupération profonde de l'identité, des permissions croisées et du contexte locataire du JWT courant. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | Modification des noms et numéros de téléphone. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | Opération de renouvellement de mot de passe impliquant une vérification croisée de l'ancien mot de passe. | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | Stockage asynchrone d'une nouvelle photo de profil (formats JPG/PNG/WEBP, max 2 Mo). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | Retour au profil générique avec les lettres d'initiales automatiques. | Bearer Token | -- |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## Endpoints de Surveillance de Sécurité

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | Historique restreint des connexions et des changements majeurs survenus sur le compte personnel de cet administrateur. | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | Scan complet des appareils connectés avec l'IP et la date d'activité associées au Refresh Token. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | Éjection distante : révoque un jeton actif sur un appareil particulier forçant une reconnexion. | Bearer Token | -- |

> [!TIP]
> Ces données sont nettoyées au bout de 90 jours (rétention par défaut de conformité d'audit).

---

## See Also

- [API d'Authentification des Utilisateurs (Clients)](../../technical-docs/05-api-reference)
- [Authentification en Profondeur](../../technical-docs/04-security)
- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)

