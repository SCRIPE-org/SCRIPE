# API d'Authentification (Console d'Administration)

L'entrée principale du tableau de bord : gestion de profil, rotation de jetons, MFA et déconnexions.

Cette interface gère exclusivement l'accès privilégié des opérateurs internes. Les requêtes s'exécutent sur la racine /api/v1/auth.

## Configuration de Base

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/admin | All admin auth endpoints base path |
| Profile Base URL | /api/v1/Admins | Admin self-service profile and password endpoints |
| Auth Required | Partial | Login, refresh, 2FA verify, discover-workspaces, and password reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), token-refresh, password-reset | Protects authentication flows from brute force |
| Content-Type | application/json (multipart/form-data for avatar) | All request and response payloads |

## Connexion (Login)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | Processus d'identification initial. Retourne le jeton d'accès et le jeton de rafraîchissement (refresh token). | None | -- |
| `POST` | `/api/v1/auth/admin/refresh` | Consomme le Refresh Token valide stocké et émet une nouvelle paire cryptographique. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | Découvrir tous les espaces de travail et organisations accessibles avec les identifiants. | None | -- |
| `POST` | `/api/v1/auth/admin/logout` | Détruit tous les jetons persistants et déconnecte les services actifs associés. | None (revokes refresh token) | -- |

#### POST /login Request

<!-- POST /api/v1/auth/admin/login — Request Body -->
```json
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321", // Optional
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0", // Optional
  "isPlatformAdmin": false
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
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@example.com",
    "username": "admin",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantCode": "ACME",
    "permissions": ["admins.view", "tenants.view", "roles.manage"]
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Challenge -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication is required for this account."
}
```

#### Discover Workspaces Response

<!-- POST /discover-workspaces — Response -->
```json
{
  "workspaces": [
    {
      "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
      "name": "Acme Corp",
      "code": "ACME",
      "logoUrl": "/uploads/tenants/acme-logo.png"
    }
  ],
  "requires2Fa": false
}
```

## Scan complet des appareils connectés avec l'IP et la date d'activité associées au Refresh Token.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/sessions` | Scan complet des appareils connectés avec l'IP et la date d'activité associées au Refresh Token. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | Éjection distante : révoque un jeton actif sur un appareil particulier forçant une reconnexion. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | Révoquer instantanément toutes les sessions actives et jetons de rafraîchissement sur tous les appareils. | Bearer Token | -- |

#### GET /sessions Response

<!-- GET /api/v1/auth/admin/sessions — Response -->
```json
[
  {
    "tokenId": "session-token-uuid-1",
    "deviceInfo": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0",
    "ipAddress": "192.168.1.50",
    "isCurrent": true,
    "lastActiveAt": "2026-06-28T11:30:00Z",
    "createdAt": "2026-06-28T09:00:00Z"
  },
  {
    "tokenId": "session-token-uuid-2",
    "deviceInfo": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2) Safari/604.1",
    "ipAddress": "172.56.21.9",
    "isCurrent": false,
    "lastActiveAt": "2026-06-27T18:45:00Z",
    "createdAt": "2026-06-25T14:20:00Z"
  }
]
```

#### POST /sessions/revoke-all

<!-- POST /api/v1/auth/admin/sessions/revoke-all — Request & Response -->
```json
// Request Body
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}

// Response (200 OK)
{
  "revokedCount": 1
}
```

## Authentification à Deux Facteurs (2FA)

Les protocoles TOTP intégrés aux applications d'authentification classiques (Google, Microsoft, Authy).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/2fa/enable` | Émission du Secret aléatoire codé en URI QR Code pour initialisation. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | Consolide le réglage initial en validant le premier code entré. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | Poursuite du processus de connexion lorsqu'un jeton Session-2FA a été fourni à l'étape 1. | None | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | Suspension manuelle et désactivation des sécurités du compte de cet administrateur. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | Génération de codes imprimables d'urgence et écrasement de la liste de secours précédente. | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSU..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request -->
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

#### Verify 2FA (Login)

<!-- POST /2fa/verify — Request -->
```json
// Request
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!",
  "code": "654321",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321" // Optional
}

// Response (200 OK) — Same as TokenResponse
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 3600
}
```

#### Disable 2FA

<!-- POST /2fa/disable — Request -->
```json
// Request
{
  "password": "P@ssw0rd123!",
  "twoFactorCode": "123456"
}

// Response (200 OK)
{
  "message": "2FA disabled successfully"
}
```

## Télescopage et Usurpation d'Identité (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/impersonate/{id}` | Actionne la matrice : réécrit un JWT temporaire pour observer le système complet à travers les yeux (rôles) d'un opérateur de niveau inférieur. | Bearer Token | `admins.impersonate` |
| `POST` | `/api/v1/auth/admin/stop-impersonation` | Coupe l'identité de substitution pour revenir à l'identité originelle du SuperAdmin. | Bearer Token | -- |

#### Impersonate Response

<!-- POST /impersonate/{id} — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Impersonated Admin JWT
  "refreshToken": "impersonation_refresh_token_here...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "target-admin-uuid",
    "email": "target@example.com",
    "role": "TenantAdmin",
    "tenantId": "target-tenant-uuid",
    "impersonatorAdminId": "superadmin-uuid" // Auditing trail marker
  }
}
```

#### Stop Impersonation

<!-- POST /stop-impersonation — Request -->
```json
// Request
{
  "refreshToken": "impersonation_refresh_token_here..."
}

// Response (200 OK) — Restored Original Session TokenResponse
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Original Admin JWT
  "refreshToken": "original_restored_refresh_token...",
  "expiresIn": 3600
}
```

## Authentification via Tiers (OAuth)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/external-logins` | Lister les connexions SSO et fournisseurs d'identité externes liés à ce compte. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/link` | Lier un compte externe OAuth/OIDC au compte administrateur authentifié. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/external-logins/{externalLoginId}` | Dissocier un fournisseur d'authentification externe du compte. | Bearer Token | -- |

#### GET /external-logins Response

<!-- GET /external-logins — Response -->
```json
[
  {
    "id": "external-login-uuid-1",
    "providerName": "Google",
    "providerKey": "1048596048593028",
    "email": "admin@gmail.com",
    "displayName": "John Google",
    "linkedAt": "2026-06-20T10:00:00Z",
    "lastUsedAt": "2026-06-28T08:30:00Z"
  }
]
```

#### POST /link Request

<!-- POST /external-logins/link — Request -->
```json
{
  "identityProviderId": "idp-config-uuid",
  "providerName": "Google",
  "providerKey": "1048596048593028",
  "email": "admin@gmail.com",
  "displayName": "John Google"
}
```

#### Link Success (201)

<!-- POST /external-logins/link — Response -->
```json
{
  "id": "external-login-uuid-1",
  "providerName": "Google",
  "email": "admin@gmail.com"
}
```

## Processus de Réinitialisation des Mots de Passe

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/request-password-reset` | Initier la récupération du mot de passe administrateur avec défi temporaire. | None | -- |
| `POST` | `/api/v1/auth/admin/verify-reset-otp` | Valider le mot de passe à usage unique (OTP) pour la réinitialisation. | None | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | Finaliser la réinitialisation du mot de passe avec le jeton vérifié. | None | -- |

#### Step 1: Request Reset

<!-- POST /request-password-reset — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "tenantId": "optional-tenant-uuid",
  "method": "otp" // "otp" or "magic-link"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Step 2: Verify OTP

<!-- POST /verify-reset-otp — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "code": "123456"
}

// Response (200 OK)
{
  "email": "admin@example.com",
  "workspaces": [
    {
      "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
      "name": "Acme Corp",
      "code": "ACME"
    }
  ]
}
```

#### Step 3: Reset Password

<!-- POST /reset-password — Request -->
```json
// Request
{
  "email": "admin@example.com",
  "code": "123456", // Or "otp" field
  "newPassword": "NewSecureP@ssword1!",
  "tenantIds": ["f8e7d6c5-b4a3-2190-fedc-ba0987654321"] // Decryptable/Encrypted list or null (null resets all)
}
```

## Gestion de Profil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Admins/me` | Récupération profonde de l'identité, des permissions croisées et du contexte locataire du JWT courant. | Bearer Token | -- |
| `PUT` | `/api/v1/Admins/me` | Modification des noms et numéros de téléphone. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/{id}/change-password` | Opération de renouvellement de mot de passe impliquant une vérification croisée de l'ancien mot de passe. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/me/avatar` | Stockage asynchrone d'une nouvelle photo de profil (formats JPG/PNG/WEBP, max 2 Mo). | Bearer Token | -- |
| `DELETE` | `/api/v1/Admins/me/avatar` | Retour au profil générique avec les lettres d'initiales automatiques. | Bearer Token | -- |

#### GET /me Response

<!-- GET /api/v1/Admins/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@example.com",
  "username": "admin",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/admin.png",
  "isActive": true,
  "twoFactorEnabled": true,
  "roleId": "superadmin-role-uuid",
  "roleName": "SuperAdmin",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### PUT /me Request

<!-- PUT /api/v1/Admins/me — Request -->
```json
{
  "firstName": "Johnny",
  "lastName": "Doel",
  "phoneNumber": "+1098765432"
}
```

## Endpoints de Surveillance de Sécurité

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/security-log` | Historique restreint des connexions et des changements majeurs survenus sur le compte personnel de cet administrateur. | Bearer Token | -- |

> [!TIP]
> Ces données sont nettoyées au bout de 90 jours (rétention par défaut de conformité d'audit).

---

## See Also

- [API d'Authentification des Utilisateurs (Clients)](../../technical-docs/26-api-reference)
- [Authentification en Profondeur](../../technical-docs/03-module-identity)
- [API de Gestion des Administrateurs](../../technical-docs/26-api-reference)

