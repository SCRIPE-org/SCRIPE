# Defensive Resilience-Architektur

Fehlertoleranz auf militärischem Niveau durch intelligente Retry-Pipelines, automatisierte Circuit Breaker und elegante Fallback-Strategien.

In einer verteilten Enterprise-Umgebung sind Netzwerkausfälle keine Möglichkeit; sie sind eine mathematische Gewissheit. SCRIPE ist darauf ausgelegt, katastrophale externe Ausfälle zu überleben, ohne das Kern-Benutzererlebnis zu beeinträchtigen.

## Automatisierte Circuit Breakers

Wenn ein Zahlungsgateway eines Drittanbieters offline geht, 'lösen' die Circuit Breaker (Schutzschalter) von SCRIPE nach einem konfigurierten Schwellenwert von Fehlern sofort aus. Dies verhindert physisch, dass Ihre Anwendung Tausende zum Scheitern verurteilte Anfragen sendet, und gibt dem externen Dienst Zeit, sich zu erholen, während Ihre App schnell fehlschlägt (fail-fast).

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

## Jittered Exponential Backoff

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## Dynamische Richtlinienkonfiguration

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

## Proaktive Gesundheits-Telemetrie

SCRIPE wartet nicht darauf, dass ein Benutzer einen Fehler meldet. Das System führt kontinuierlich proaktive Health Checks gegen Datenbanken, Caches und Drittanbieter-APIs durch. Wenn eine Verschlechterung festgestellt wird, versucht es automatisch Abhilfemaßnahmen oder alarmiert sofort DevOps.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## Elegante Graceful Degradation

Wenn eine externe Abhängigkeit fehlschlägt, stürzt das System nicht ab – es degradiert elegant. Wenn die Live-API für Versandtarife nicht erreichbar ist, stellt SCRIPE automatisch die zuletzt bekannten, zwischengespeicherten Tarife bereit, um sicherzustellen, dass Checkout-Abläufe ununterbrochen bleiben.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> Architektonischer Tipp: Schreiben Sie niemals Standard-try/catch-Blöcke für Netzwerkaufrufe. Nutzen Sie immer die zentralisierten Polly HTTP-Interceptoren, die in der gesamten Plattform injiziert werden.

---

## See Also

- [Performance Benchmarks](../../commercial-docs/14-technical)
- [Observability & Telemetrie](../../commercial-docs/14-technical)

