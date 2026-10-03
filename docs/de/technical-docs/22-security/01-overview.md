# Sicherheitsübersicht

5-Schichten-Verteidigungsstrategie, CORS-Konfiguration, Rate Limiting und Passwortrichtlinien.

SCRIPE implementiert eine Defense-in-Depth-Strategie mit mehreren Sicherheitsprüfungen.

## Verteidigungsschichten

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

## Sicherheitsfunktionen

### lock JWT-Authentifizierung

Kurzlebige Access-Tokens mit HMAC-SHA256 Signatur.

### shield Zwei-Faktor-Auth (2FA)

TOTP-basiertes 2FA, pro Mandant erzwingbar.

### key RBAC-Berechtigungen

Umfassende PBAC-Durchsetzung für Rollen, Gruppen und Felder.

### clock Rate Limiting

4-stufiger Schutz: DDoS, pro IP, pro Endpunkt und für Authentifizierung.

### eye Audit Logging

Wer, Was, Wann, Wo mit Echtzeit-Broadcasting.

### globe CORS Konfiguration

Strenge Validierung in Produktion, offenes CORS für localhost.

## CORS Konfiguration

Unterscheidet sich zwischen Entwicklungs- und Produktionsumgebungen.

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

## Rate Limiting Richtlinien

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Passwortrichtlinien

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Überprüfen Sie immer die Sicherheitseinstellungen vor dem Production-Deployment.

---

## See Also

- [Authentifizierung](../../technical-docs/03-module-identity)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-module-identity)

