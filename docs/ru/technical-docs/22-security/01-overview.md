# Обзор безопасности

5-уровневая стратегия защиты, настройки CORS, ограничение скорости (rate limiting) и политики паролей.

SCRIPE реализует стратегию глубокой защиты (defense-in-depth) на пяти уровнях: сеть, аутентификация, авторизация, изоляция данных и аудит.

## Слои безопасности (Defense Layers)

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

## Функции безопасности

### lock Аутентификация JWT

Короткоживущие access-токены с автоматическим обновлением и подписью HMAC-SHA256.

### shield Двухфакторная аутентификация (2FA)

TOTP-аутентификатор (Google Authenticator) и резервные коды.

### key Права доступа (RBAC)

Полный движок PBAC/ABAC/RBAC, кэшируемый на стороне сервера.

### clock Rate Limiting

4 уровня: глобальная DDoS-защита, по IP, по эндпоинтам и лимиты авторизации.

### eye Журналирование (Аудит)

Broadcasting всех изменений в реальном времени.

### globe Настройка CORS

Строгие политики происхождения для production, открытый CORS для localhost.

## Конфигурация CORS

Политики различаются в зависимости от среды.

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

## Политики Rate Limiting

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Политики паролей

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Всегда проверяйте настройки безопасности перед развертыванием в продакшен.

---

## See Also

- [Аутентификация](../../technical-docs/03-module-identity)
- [Роли и права (RBAC)](../../technical-docs/03-module-identity)

