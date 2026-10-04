# Autenticación y Seguridad

Autenticación JWT avanzada, protección contra fuerza bruta, seguridad multifactor y políticas de contraseñas reforzadas.

La seguridad está grabada en el ADN de SCRIPE. Nuestra arquitectura de identidad de confianza cero (Zero-Trust) aprovecha la criptografía líder en la industria, políticas de contraseñas altamente configurables y una estricta validación JWT para defender su aplicación de los vectores de ataque modernos.

## Protocolo JWT Asimétrico

Utilizamos JSON Web Tokens (JWT) rápidos y sin estado, firmados mediante claves RSA asimétricas. Los tokens de acceso tienen una vida útil corta, mientras que los tokens de actualización seguros (HTTP-only) garantizan experiencias de usuario sin fricciones sin comprometer la seguridad.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Autenticación Multifactor (MFA)

Las contraseñas por sí solas son insuficientes. SCRIPE requiere de forma nativa barreras de verificación secundaria dinámicas, protegiendo a sus usuarios incluso en el caso de relleno de credenciales (credential stuffing) o phishing.

### Step 1: OTP Basado en Tiempo (TOTP)

Integre a la perfección aplicaciones TOTP estándar como Google Authenticator o Authy utilizando el aprovisionamiento estándar mediante códigos QR.

### Step 2: Verificación por SMS

Recurra a la verificación segura por SMS gestionada a través de integradores externos robustos (Twilio, Nexmo).

### Step 3: OTP por Correo Electrónico

Envíe códigos de desafío de un solo uso a través de soluciones de correo electrónico SMTP integradas con plantillas Scriban personalizables.

### Step 4: Códigos de Recuperación Seguros

Proporcione códigos de recuperación imprimibles y criptográficamente seguros para escenarios de recuperación de desastres.

## Control de Sesiones Concurrentes

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Políticas de Contraseñas Adaptativas

Haga cumplir la complejidad de contraseñas compatible con NIST. Dicte longitudes requeridas, combinaciones de caracteres especiales y evite la reutilización de contraseñas históricas en períodos de tiempo configurables.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## Gestión de Claves API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | -- |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | -- |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | -- |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | -- |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | -- |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | -- |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | -- |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | -- |

---

## See Also

- [Postura de Seguridad Zero-Trust](../../commercial-docs/23-security)
- [Protección de Datos y Privacidad](../../commercial-docs/23-security)

