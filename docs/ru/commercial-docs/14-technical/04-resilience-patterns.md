# Архитектура оборонительной отказоустойчивости (Resilience)

Отказоустойчивость военного уровня, использующая интеллектуальные пайплайны повторных попыток (retries), автоматизированные Circuit Breakers и стратегии изящного фоллбэка (fallback).

В распределенной enterprise-среде сбои сети — это не вероятность; это математическая неизбежность. SCRIPE спроектирована так, чтобы пережить катастрофические внешние отключения (outages) без компрометации базового пользовательского опыта.

## Автоматизированные Circuit Breakers

Если сторонний платежный шлюз (payment gateway) уходит в офлайн, паттерн Circuit Breaker в SCRIPE мгновенно «размыкает цепь» после настроенного порога сбоев. Это физически предотвращает отправку вашим приложением тысяч обреченных запросов, давая внешнему сервису время на восстановление, пока ваше приложение использует механизм fail-fast (быстрый отказ).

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

## Jittered Exponential Backoff (Экспоненциальная задержка с джиттером)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## Динамическая настройка политик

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

## Проактивная телеметрия здоровья (Health Telemetry)

SCRIPE не ждет, пока пользователь сообщит о баге. Система постоянно выполняет проактивные проверки работоспособности (Health checks) баз данных, кэшей и сторонних API. Если обнаруживается деградация, она автоматически пытается восстановиться или немедленно оповещает DevOps.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## Элегантная (Graceful) деградация

Когда внешняя зависимость падает, система не крашится — она элегантно деградирует (graceful degradation). Если API расчета стоимости доставки недоступно, SCRIPE автоматически выдаст последние известные закэшированные тарифы, гарантируя, что процесс оформления заказа (checkout) не прервется.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> Архитектурный совет: Никогда не пишите стандартные блоки try/catch для сетевых вызовов. Всегда используйте централизованные HTTP-перехватчики (interceptors) Polly, внедренные по всей платформе.

---

## See Also

- [Бенчмарки производительности](../../commercial-docs/14-technical)
- [Observability (Наблюдаемость) и Телеметрия](../../commercial-docs/14-technical)

