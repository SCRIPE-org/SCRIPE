# Architecture de Résilience Défensive

Tolérance aux pannes de niveau militaire utilisant des pipelines de réessai intelligents, des disjoncteurs automatisés et des stratégies de repli gracieuses.

Dans un environnement d'entreprise distribué, les pannes de réseau ne sont pas une possibilité, elles sont une certitude mathématique. SCRIPE est conçu pour survivre à des pannes externes catastrophiques sans compromettre l'expérience utilisateur principale.

## Disjoncteurs Automatisés (Circuit Breakers)

Si une passerelle de paiement tierce se déconnecte, les disjoncteurs (circuit breakers) de SCRIPE se 'déclenchent' instantanément après un seuil d'échecs configuré. Cela empêche physiquement votre application d'envoyer des milliers de requêtes vouées à l'échec, laissant au service externe le temps de récupérer tout en permettant à votre application d'échouer rapidement (fail-fast).

**Circuit Breaker States**

```mermaid
graph LR
    closed(["Closed (Normal)"])
    open["Open (Failing)"]
    half{{"Half-Open (Testing)"}}
    closed -->|"N failures"| open
    open -->|"Timeout expires"| half
    half -->|"Success"| closed
    half -->|"Failure"| open
```

## Retrait Exponentiel avec Jitter

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## Configuration Dynamique des Politiques

<!-- Resilience Pipeline Configuration -->
```csharp
// Program.cs — Configure resilience for HTTP clients
builder.Services
    .AddHttpClient("ExternalApi")
    .AddResilienceHandler("standard", builder =>
    {
        builder.AddRetry(new RetryStrategyOptions<HttpResponseMessage>
        {
            MaxRetryAttempts = 3,
            BackoffType = DelayBackoffType.Exponential,
            UseJitter = true
        });
        builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
        {
            FailureRatio = 0.5,
            SamplingDuration = TimeSpan.FromSeconds(30),
            BreakDuration = TimeSpan.FromSeconds(15)
        });
        builder.AddTimeout(TimeSpan.FromSeconds(10));
    });
```

## Télémétrie de Santé Proactive

SCRIPE n'attend pas qu'un utilisateur signale un bug. Le système exécute en permanence des contrôles de santé proactifs sur les bases de données, les caches et les API tierces. Si une dégradation est détectée, il tente automatiquement d'y remédier ou alerte immédiatement DevOps.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## Dégradation Gracieuse et Élégante

Lorsqu'une dépendance externe échoue, le système ne plante pas, il se dégrade avec élégance. Si l'API des tarifs d'expédition en direct est inaccessible, SCRIPE sert automatiquement les derniers tarifs connus mis en cache, garantissant que les flux de paiement ne sont pas interrompus.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> Conseil Architectural : N'écrivez jamais de blocs try/catch standards pour les appels réseau. Utilisez toujours les intercepteurs HTTP centralisés de Polly injectés dans toute la plateforme.

---

## See Also

- [Benchmarks de Performances](../../commercial-docs/24-technical)
- [Observabilité & Télémétrie](../../commercial-docs/24-technical)

