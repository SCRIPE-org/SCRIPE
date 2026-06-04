# API de Autenticación de Usuario

Login autoservicio (Self-Service) para las personas que consumen al inquilino, reseteo, OAuth y 2FA móvil.

La entrada para los clientes o usuarios comunes externos al personal corporativo SCRIPE.

## Puntos de Operación (Base)

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## Registro Autoservicio

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | Darse de alta. Envía correo en automático tras almacenar contraseña cifrada. | None | -- |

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

## Ingreso

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | Expide la cadena JWT exclusiva para permisos y tokens de usuario común. | None | -- |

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

## OAuth Externos (SSO)

Derivaciones de Tokens a proveedores sociales. SCRIPE validará que Apple o Google no emitan tokens falsos y los enlazará.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | Firma única, asocia a la cuenta un perfil social externo. | None | -- |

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

## Activación (Correo y SMS)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | Inyectar el código para validar propiedad del email y quitar banderas rojas en la base de datos. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | Inyectar código OTP SMS. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | Pide el envío de la constancia (sujeto a límite de tasa antispam severo). | None | -- |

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

## Reseteo y Olvido de Claves

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | Dispara un OTP a la cuenta registrada. Siempre da 200 OK para prevenir la enumeración de cuentas por atacantes. | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | Sello final para quemar el OTP y fijar una clave de reemplazo válida. | None (uses OTP) | -- |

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

## Controles de Accesibilidad

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | Igual que el sistema admin, rota las llaves expiradas en milisegundos sin cerrar la pantalla. | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | Expulsa la firma. | Bearer Token | -- |

## 2FA para Usuarios Comunes

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | QR generador. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | Emisor de Tokens de respaldo. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | Completar la conexión del login bloqueado. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | Sacar protección del usuario. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | Revolución de nuevos códigos impresos. | Bearer Token | -- |

## Perfil de Cliente (Usuario Común)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | Información y banderas de verificación de estados. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | Edición simple. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | Control general de clave activa. | Bearer Token | -- |

## Aclaratoria de Rutas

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
> NUNCA debes cruzar y solicitar un Refresh Token Administrativo en un endpoint de usuario común. Ambos arrojan 401 entre sí para aislar a los clientes y administradores totalmente a nivel físico de base de datos.

---

## See Also

- [API de Autenticación (Admin)](../../technical-docs/05-api-reference)
- [Autenticación a Fondo](../../technical-docs/04-security)
- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)

