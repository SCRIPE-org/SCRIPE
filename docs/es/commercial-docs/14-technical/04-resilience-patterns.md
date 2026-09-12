# Arquitectura de Resiliencia Defensiva

Tolerancia a fallos de grado militar mediante el uso de canalizaciones de reintento inteligentes, interruptores de circuito automatizados y estrategias elegantes de respaldo (fallback).

En un entorno empresarial distribuido, los fallos de red no son una posibilidad; son una certeza matemática. SCRIPE está diseñado para sobrevivir a interrupciones externas catastróficas sin comprometer la experiencia central del usuario.

## Interruptores de Circuito Automatizados (Circuit Breakers)

Si una pasarela de pago de un tercero se desconecta, los interruptores de circuito (circuit breakers) de SCRIPE se 'disparan' instantáneamente después de un umbral configurado de fallas. Esto evita físicamente que su aplicación envíe miles de solicitudes condenadas al fracaso, dando tiempo al servicio externo para que se recupere mientras su aplicación falla de forma rápida (fail fast).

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

## Retroceso Exponencial con Fluctuación (Jittered)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## Configuración Dinámica de Políticas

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

## Telemetría de Estado Proactiva

SCRIPE no espera a que un usuario reporte un error. El sistema ejecuta continuamente comprobaciones de estado proactivas (health checks) contra bases de datos, cachés y API de terceros. Si se detecta degradación, intenta automáticamente una solución o alerta a DevOps de inmediato.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## Degradación Elegante

Cuando falla una dependencia externa, el sistema no colapsa, sino que se degrada de forma elegante (graceful degradation). Si la API de tarifas de envío en vivo es inalcanzable, SCRIPE sirve automáticamente las últimas tarifas conocidas almacenadas en caché, asegurando que los flujos de pago no se interrumpan.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> Consejo Arquitectónico: Nunca escriba bloques try/catch estándar para llamadas de red. Utilice siempre los interceptores HTTP centralizados de Polly inyectados en toda la plataforma.

---

## See Also

- [Métricas de Rendimiento](../../commercial-docs/14-technical)
- [Observabilidad y Telemetría](../../commercial-docs/14-technical)

