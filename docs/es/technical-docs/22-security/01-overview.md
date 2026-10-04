# Visión General de la Seguridad

Estrategia de defensa en 5 capas, características de seguridad, configuración CORS, limitación de tasa y políticas de contraseñas.

SCRIPE implementa una defensa en profundidad con cinco capas: protección de red, autenticación, autorización, aislamiento de datos y registros de auditoría.

## Capas de Defensa de Seguridad

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## Características de Seguridad

### lock Autenticación JWT

Tokens de corta duración con rotación automática, firmados por HMAC-SHA256.

### shield Autenticación 2FA

Doble factor obligatorio por inquilino basado en aplicaciones TOTP (Google Authenticator).

### key Permisos RBAC

Motor de control (PBAC/ABAC/RBAC) almacenado dinámicamente en el servidor en cada token refresh.

### clock Limitación de Tasa (Rate Limiting)

4 niveles: DDoS, IP individual, Endpoint individual, y rutas de inicio de sesión.

### eye Auditoría Continua

Broadcasting asíncrono en tiempo real del 'quién, qué y dónde'.

### globe Configuración CORS

Reglas estrictas de validación de orígenes controladas por los archivos appsettings.

## Configuración CORS

Desarrollo permite todo origen Localhost. Producción usa la política estricta de orígenes declarados.

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## Políticas de Limitación de Tasa

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Políticas de Contraseñas

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Antes del pase a producción, configura tus cadenas de orígenes, cambia las contraseñas base e impulsa la obligación del 2FA.

---

## See Also

- [Autenticación](../../technical-docs/03-module-identity)
- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)

