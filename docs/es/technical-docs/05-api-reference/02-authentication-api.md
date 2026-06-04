# API de Autenticación (Admin)

Login para Operadores, gestión 2FA, perfiles y bitácora criptográfica.

El portal general para acceso al panel administrativo de la consola de SCRIPE.

## Puntos de Operación (Base)

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## Login (Ingreso)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | Entrega un Access y un Refresh Token validando credenciales y reglas del Inquilino. | None | -- |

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

## Refresco del Access Token

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | Entrega un nuevo Access token en vida rotando la credencial a la par. | None (uses refresh token) | -- |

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

## Cierre de Sesión

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | Desvincula las cookies y desautoriza inmediatamente el Refresh Token desde la base de datos. | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## Validación y Operación 2FA

Mecanismo para evitar suplantaciones de identidades a niveles super-administrativos.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | Emite el Código semilla y formato de Imagen QR. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | Prueba definitiva para dar de alta un dispositivo celular y obtener la impresión de Backups. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | Continuación del endpoint de Login si la cuenta está amarrada a un dispositivo TOTP. | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | Desecha y retira la protección de la bóveda del administrador. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | Reseteo exhaustivo de claves de respaldo (Anula las impresas y crea una colección distinta). | Bearer Token | -- |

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

## Autocontrol del Perfil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | Datos adjuntos y generales de la estructura del admin en su contexto JWT. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | Suministración de teléfonos y correcciones menores. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | Autocambio transaccional de contraseña desde la configuración. | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | Inyección de foto o gráfica para mostrar arriba a la derecha en el Panel (max 2 MB). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | Regresa a las iniciales genéricas. | Bearer Token | -- |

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

## Inspecciones de Seguridad

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | Resumen de acceso físico del usuario extraído directamente de la colección de Auditoría. | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | Búsqueda completa de dispositivos y navegadores activos con tu credencial conectada a Internet. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | Expulsar remotamente una sesión y colapsar su navegación. | Bearer Token | -- |

> [!TIP]
> A diferencia del histórico de seguridad de todo el sistema, estos endpoints le permiten al administrador normal ver solo las interacciones de su cuenta específica.

---

## See Also

- [API de Autenticación de Usuario](../../technical-docs/05-api-reference)
- [Autenticación a Fondo](../../technical-docs/04-security)
- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)

