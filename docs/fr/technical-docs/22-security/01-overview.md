# Vue d'ensemble de la Sécurité

Stratégie de défense à 5 couches, configuration CORS, limitation de débit et politiques de mots de passe.

SCRIPE met en œuvre une stratégie de sécurité de défense en profondeur (defense-in-depth).

## Couches de Défense de Sécurité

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

## Fonctionnalités de Sécurité

### lock Authentification JWT

Jetons de courte durée avec actualisation et signature HMAC-SHA256.

### shield Double Authentification (2FA)

Application 2FA basée sur TOTP (Google Authenticator) ou clés de secours.

### key Permissions RBAC

Moteur de contrôle d'accès instantané basé sur les politiques (PBAC).

### clock Limitation de Débit (Rate Limiting)

Limitation globale DDoS, par IP, par point final et spécifique à l'authentification.

### eye Journaux d'Audit

Chaque action enregistre le qui, le quoi, le quand et le où en temps réel.

### globe Configuration CORS

Validation d'origine stricte en production et ouverte sur localhost en développement.

## Configuration CORS

Les stratégies diffèrent pour empêcher les attaques inter-origines non autorisées.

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

## Politiques de Limitation de Débit

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Politiques de Mots de Passe

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Revoyez toujours les paramètres de sécurité avant le déploiement en production.

---

## See Also

- [Authentification](../../technical-docs/03-module-identity)
- [Rôles et Permissions (RBAC)](../../technical-docs/03-module-identity)

