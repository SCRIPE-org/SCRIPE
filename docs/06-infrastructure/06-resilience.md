# Resilience (Polly)

> **Source**: `Core.Infrastructure/Resilience/`, Polly v8 configuration, HttpClient pipeline
> **Depth**: Retry policies with jitter, circuit breaker states, timeout wrapping, per-client configuration.

---

## Polly Pipeline Architecture

```mermaid
stateDiagram-v2
    direction LR
    
    [*] --> Timeout
    Timeout --> CircuitBreaker
    CircuitBreaker --> Retry
    Retry --> HttpClient
    
    state CircuitBreaker {
        [*] --> Closed
        Closed --> Open: 5 consecutive failures
        Open --> HalfOpen: After 30s cooldown
        HalfOpen --> Closed: Test request succeeds
        HalfOpen --> Open: Test request fails
    }
```

All external HTTP calls pass through three nested Polly policies:

| Policy | Position | Behavior |
|--------|----------|----------|
| **Timeout** | Outer | Cancels request after 30 seconds |
| **Circuit Breaker** | Middle | Stops calling failing services |
| **Retry** | Inner | Retries transient failures |

## Retry Policy

```csharp
// Exponential backoff with jitter
new RetryStrategyOptions<HttpResponseMessage>
{
    MaxRetryAttempts = 3,
    Delay = TimeSpan.FromSeconds(2),
    BackoffType = DelayBackoffType.Exponential,
    UseJitter = true,  // ±25% random jitter to prevent thundering herd
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .Handle<HttpRequestException>()
        .HandleResult(r => r.StatusCode >= HttpStatusCode.InternalServerError)
        .HandleResult(r => r.StatusCode == HttpStatusCode.RequestTimeout)
}
```

### Retry Timeline

```
Attempt 1: Immediate
Attempt 2: ~2s ± jitter  (1.5s - 2.5s)
Attempt 3: ~4s ± jitter  (3.0s - 5.0s)
Attempt 4: ~8s ± jitter  (6.0s - 10.0s)
Total max wait: ~14 seconds + request time
```

### Jitter Explanation

Without jitter, all failed requests retry at exactly 2s, 4s, 8s — creating "thundering herd" spikes. Jitter adds ±25% randomness so retries spread out:

```
Without jitter: |████████████████████| all retry at 2.000s
With jitter:    |██  ████  ██ ███ ██ | retries spread 1.5s - 2.5s
```

## Circuit Breaker

```csharp
new CircuitBreakerStrategyOptions<HttpResponseMessage>
{
    FailureRatio = 0.5,           // 50% failure rate triggers
    SamplingDuration = TimeSpan.FromSeconds(30),
    MinimumThroughput = 5,        // Need at least 5 requests to evaluate
    BreakDuration = TimeSpan.FromSeconds(30),
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .Handle<HttpRequestException>()
        .HandleResult(r => (int)r.StatusCode >= 500)
}
```

### Circuit Breaker States

| State | Behavior | Duration |
|-------|----------|----------|
| **Closed** | All requests pass through normally | Until failure threshold met |
| **Open** | All requests immediately rejected with `BrokenCircuitException` | 30 seconds |
| **Half-Open** | One test request allowed through | Single request |

## Where Resilience Is Applied

| External Service | Retry? | Circuit Breaker? | Timeout? |
|-----------------|--------|-----------------|----------|
| Webhook delivery | ✅ 5 retries (exponential) | ✅ Per-endpoint | ✅ 30s |
| SMTP email sending | ✅ 3 retries | ❌ | ✅ 15s |
| Blob storage (Azure/S3) | ✅ 3 retries | ✅ | ✅ 60s |
| External API integrations | ✅ 3 retries | ✅ | ✅ 30s |
