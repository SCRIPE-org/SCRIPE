# Resilienz-Muster (Resilience)

Polly-Richtlinien: Retry, Circuit Breaker und Timeouts.

Schutz vor vorübergehenden Ausfällen externer HTTP-Anrufe.

## Resilienz-Architektur

**Resilience Policy Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    timeout["Timeout Policy"]
    %% timeout: 30s default
    retry{{"Retry Policy"}}
    %% retry: Exponential backoff
    circuit(["Circuit Breaker"])
    %% circuit: Fail-fast on degraded service
    service(["External Service"])
    req --> timeout
    timeout --> retry
    retry --> circuit
    circuit --> service
```

## Retry-Richtlinie

<!-- Retry Policy Configuration -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15, 16, 17 -->
```csharp
/// <summary>
/// Configures retry with exponential or linear backoff + jitter.
/// Only retries on transient HTTP errors (5xx, 408, network errors).
/// </summary>
services.AddResilientHttpClient("InventoryService", configuration);

// Under the hood:
builder.AddRetry(new HttpRetryStrategyOptions
{
    MaxRetryAttempts = options.Retry.MaxRetryAttempts,        // Default: 3
    BackoffType = options.Retry.BackoffType == "Exponential"
        ? DelayBackoffType.Exponential
        : DelayBackoffType.Linear,
    Delay = TimeSpan.FromMilliseconds(options.Retry.BaseDelayMs), // Default: 500ms
    MaxDelay = TimeSpan.FromMilliseconds(options.Retry.MaxDelayMs), // Default: 30s
    UseJitter = options.Retry.UseJitter,                      // Default: true
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .HandleResult(r => r.StatusCode == HttpStatusCode.RequestTimeout)
        .Handle<HttpRequestException>(),
});
```

| Attempt | Exponential Delay | Linear Delay | With Jitter |
| --- | --- | --- | --- |
| 1st retry | 500ms | 500ms | 500ms ± 250ms |
| 2nd retry | 1,000ms | 1,000ms | 1,000ms ± 500ms |
| 3rd retry | 2,000ms | 1,500ms | 2,000ms ± 1,000ms |
| 4th retry | 4,000ms | 2,000ms | 4,000ms ± 2,000ms |

## Circuit Breaker

Stoppt nach 5 Fehlern für 30 Sekunden Anrufe zum ausgefallenen Service.

<!-- Circuit Breaker Configuration -->
```csharp
builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
{
    FailureRatio = options.CircuitBreaker.FailureRatio,      // Default: 0.5 (50%)
    MinimumThroughput = options.CircuitBreaker.MinThroughput, // Default: 10
    SamplingDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.SamplingDurationSeconds),       // Default: 30s
    BreakDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.BreakDurationSeconds),          // Default: 30s
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .Handle<HttpRequestException>(),
});
```

| State | Behavior | Transitions To |
| --- | --- | --- |
| Closed (Normal) | Requests pass through normally | Open (when failure ratio > threshold) |
| Open (Tripped) | Requests fail-fast immediately (no call) | Half-Open (after break duration) |
| Half-Open (Testing) | One test request allowed through | Closed (on success) / Open (on failure) |

## Timeout-Richtlinie

<!-- Timeout Policy -->
```csharp
builder.AddTimeout(TimeSpan.FromSeconds(
    options.Timeout.TimeoutSeconds       // Default: 30
));

// When timeout triggers:
// - CancellationToken is cancelled
// - TimeoutRejectedException is thrown
// - Retry policy may retry the request
```

## Konfiguration

<!-- appsettings.json — Resilience Configuration -->
```json
{
  "Resilience": {
    "Retry": {
      "MaxRetryAttempts": 3,
      "BackoffType": "Exponential",
      "BaseDelayMs": 500,
      "MaxDelayMs": 30000,
      "UseJitter": true
    },
    "CircuitBreaker": {
      "FailureRatio": 0.5,
      "MinThroughput": 10,
      "SamplingDurationSeconds": 30,
      "BreakDurationSeconds": 30
    },
    "Timeout": {
      "TimeoutSeconds": 30
    }
  }
}
```

> [!TIP]
> Binden Sie Polly-Resilienz-Handler stets über AddResilienceHandler() an benannte HttpClients an, statt Aufrufe manuell zu kapseln.

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)
- [API-Sicherheit](../../technical-docs/22-security)

