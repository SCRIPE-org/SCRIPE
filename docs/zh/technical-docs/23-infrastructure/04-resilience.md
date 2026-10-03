# 弹性与熔断 (Resilience)

Polly 策略体系对内外部 HTTP 请求的保护机制。

在遭遇外部服务掉线或网络抖动时，防止 SCRIPE 服务器堆积过多死请求导致全面雪崩。

## 弹性架构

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

## 指数退避重试 (Retry Policy)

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

## 熔断器策略 (Circuit Breaker)

如果外部服务连挂 5 次，直接切断通讯并保持静默 30 秒，不再发起请求。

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

## 悲观超时控制 (Timeout Policy)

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

## 配置参数调整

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
> 务必通过 AddResilienceHandler() 将 Polly 弹性熔断处理器直接声明式挂载至具名 HttpClient 上，坚决避免手动嵌套 try-catch 胶水代码。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)
- [API 安全](../../technical-docs/22-security)

