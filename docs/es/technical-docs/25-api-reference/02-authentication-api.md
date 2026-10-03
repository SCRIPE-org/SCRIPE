# API de Autenticación (Admin)

Login para Operadores, gestión 2FA, perfiles y bitácora criptográfica.

El portal general para acceso al panel administrativo de la consola de SCRIPE.

## Puntos de Operación (Base)

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/admin | All admin auth endpoints base path |
| Profile Base URL | /api/v1/Admins | Admin self-service profile and password endpoints |
| Auth Required | Partial | Login, refresh, 2FA verify, discover-workspaces, and password reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), token-refresh, password-reset | Protects authentication flows from brute force |
| Content-Type | application/json (multipart/form-data for avatar) | All request and response payloads |

## Login (Ingreso)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | Entrega un Access y un Refresh Token validando credenciales y reglas del Inquilino. | None | -- |
| `POST` | `/api/v1/auth/admin/refresh` | Entrega un nuevo Access token en vida rotando la credencial a la par. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | Descubrir todos los espacios de trabajo y organizaciones accesibles con las credenciales. | None | -- |
| `POST` | `/api/v1/auth/admin/logout` | Desvincula las cookies y desautoriza inmediatamente el Refresh Token desde la base de datos. | None (revokes refresh token) | -- |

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

## Búsqueda completa de dispositivos y navegadores activos con tu credencial conectada a Internet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/sessions` | Búsqueda completa de dispositivos y navegadores activos con tu credencial conectada a Internet. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | Expulsar remotamente una sesión y colapsar su navegación. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | Revocar simultáneamente todas las sesiones activas y tokens de actualización en todos los equipos. | Bearer Token | -- |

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

## Validación y Operación 2FA

Mecanismo para evitar suplantaciones de identidades a niveles super-administrativos.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/2fa/enable` | Emite el Código semilla y formato de Imagen QR. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | Prueba definitiva para dar de alta un dispositivo celular y obtener la impresión de Backups. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | Continuación del endpoint de Login si la cuenta está amarrada a un dispositivo TOTP. | None | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | Desecha y retira la protección de la bóveda del administrador. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | Reseteo exhaustivo de claves de respaldo (Anula las impresas y crea una colección distinta). | Bearer Token | -- |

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

## Técnicas de Suplantación (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/impersonate/{id}` | Convertirte en ese usuario y emitir las mismas credenciales pero atadas en Log a ti como actor responsable original. Facilita ver fallas de UI del operario inferior. | Bearer Token | `admins.impersonate` |
| `POST` | `/api/v1/auth/admin/stop-impersonation` | Cerrar la sesión falsa del usuario al que simulabas. | Bearer Token | -- |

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

## OAuth Externos (SSO)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/external-logins` | Listar conexiones de proveedores externos de SSO e identidad vinculadas a esta cuenta. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/link` | Vincular credencial OAuth/OIDC externa a la cuenta del administrador autenticado. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/external-logins/{externalLoginId}` | Desvincular un proveedor externo de autenticación de la cuenta. | Bearer Token | -- |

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

## Reseteo y Olvido de Claves

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/request-password-reset` | Iniciar recuperación de contraseña administrativa con reto de expiración temporal. | None | -- |
| `POST` | `/api/v1/auth/admin/verify-reset-otp` | Verificar código de un solo uso (OTP) para el flujo de restablecimiento de clave. | None | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | Completar restablecimiento de contraseña con token verificado. | None | -- |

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

## Autocontrol del Perfil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Admins/me` | Datos adjuntos y generales de la estructura del admin en su contexto JWT. | Bearer Token | -- |
| `PUT` | `/api/v1/Admins/me` | Suministración de teléfonos y correcciones menores. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/{id}/change-password` | Autocambio transaccional de contraseña desde la configuración. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/me/avatar` | Inyección de foto o gráfica para mostrar arriba a la derecha en el Panel (max 2 MB). | Bearer Token | -- |
| `DELETE` | `/api/v1/Admins/me/avatar` | Regresa a las iniciales genéricas. | Bearer Token | -- |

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

## Inspecciones de Seguridad

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/security-log` | Resumen de acceso físico del usuario extraído directamente de la colección de Auditoría. | Bearer Token | -- |

> [!TIP]
> A diferencia del histórico de seguridad de todo el sistema, estos endpoints le permiten al administrador normal ver solo las interacciones de su cuenta específica.

---

## See Also

- [API de Autenticación de Usuario](../../technical-docs/25-api-reference)
- [Autenticación a Fondo](../../technical-docs/03-module-identity)
- [API de Administración (Directorio Interno)](../../technical-docs/25-api-reference)

