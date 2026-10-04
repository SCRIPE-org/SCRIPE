# API de Autenticación de Usuario

Login autoservicio (Self-Service) para las personas que consumen al inquilino, reseteo, OAuth y 2FA móvil.

La entrada para los clientes o usuarios comunes externos al personal corporativo SCRIPE.

## Puntos de Operación (Base)

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/user | All regular user (client) auth endpoints base path |
| Profile Base URL | /api/v1/Users | User profile management endpoints |
| Auth Required | Partial | Login, register, external-login, verification, refresh, and password-reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), password-reset, otp-verification | Protects client-facing auth endpoints |
| Content-Type | application/json | All requests and responses use JSON format |

## Registro Autoservicio

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/register` | Darse de alta. Envía correo en automático tras almacenar contraseña cifrada. | None | -- |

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

## Ingreso

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | Expide la cadena JWT exclusiva para permisos y tokens de usuario común. | None | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | Iniciar flujo de autenticación SSO o OAuth2 con proveedor externo de identidad. | None | -- |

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

## Activación (Correo y SMS)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/verify-email` | Inyectar el código para validar propiedad del email y quitar banderas rojas en la base de datos. | None | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | Inyectar código OTP SMS. | None | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | Enviar token de verificación al correo electrónico principal del usuario. | None | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | Enviar código OTP de verificación por SMS al teléfono móvil registrado del usuario. | None | -- |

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

## Reseteo y Olvido de Claves

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/request-password-reset` | Dispara un OTP a la cuenta registrada. Siempre da 200 OK para prevenir la enumeración de cuentas por atacantes. | None | -- |
| `POST` | `/api/v1/auth/user/reset-password` | Sello final para quemar el OTP y fijar una clave de reemplazo válida. | None | -- |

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

## Controles de Accesibilidad

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/refresh` | Igual que el sistema admin, rota las llaves expiradas en milisegundos sin cerrar la pantalla. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/user/logout` | Expulsa la firma. | Bearer Token | -- |

## 2FA para Usuarios Comunes

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/2fa/enable` | QR generador. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/confirm` | Emisor de Tokens de respaldo. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/verify` | Completar la conexión del login bloqueado. | None | -- |
| `POST` | `/api/v1/auth/user/2fa/disable` | Sacar protección del usuario. | Bearer Token | -- |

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

## OAuth Externos (SSO)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/user/external-logins` | Listar proveedores externos vinculados al perfil del usuario. | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/external-logins/link` | Asociar credencial externa social o de OIDC al perfil del usuario. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/user/external-logins/{externalLoginId}` | Desvincular identidad externa de la cuenta de usuario. | Bearer Token | -- |

## Perfil de Cliente (Usuario Común)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Users/me` | Información y banderas de verificación de estados. | Bearer Token | -- |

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

## Aclaratoria de Rutas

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
> NUNCA debes cruzar y solicitar un Refresh Token Administrativo en un endpoint de usuario común. Ambos arrojan 401 entre sí para aislar a los clientes y administradores totalmente a nivel físico de base de datos.

---

## See Also

- [API de Autenticación (Admin)](../../technical-docs/25-api-reference)
- [Autenticación a Fondo](../../technical-docs/03-module-identity)
- [API de Administración (Directorio Interno)](../../technical-docs/25-api-reference)

