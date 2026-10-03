# 防御性弹性架构

利用智能重试管道、自动断路器和优雅的后备 (fallback) 策略，实现军用级别的容错能力。

在分布式企业环境中，网络故障不是一种可能性；它是一种数学上的必然性。SCRIPE 经过专门设计，可在发生灾难性的外部服务中断时存活下来，而不影响核心的用户体验。

## 自动化断路器

如果第三方支付网关下线，在达到配置的失败阈值后，SCRIPE 的断路器 (Circuit Breakers) 将立即“跳闸”。这从物理上防止了您的应用程序发送数千个注定失败的请求，让外部服务有时间恢复，同时您的应用程序快速失败 (fail-fast)。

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

## 带抖动的指数退避 (Exponential Backoff)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## 动态策略配置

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

## 主动健康遥测

SCRIPE 不会等待用户报告错误。系统不断针对数据库、缓存和第三方 API 执行主动健康检查。如果检测到性能下降，它会自动尝试修复或立即向 DevOps 发出警报。

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## 优雅降级策略

当外部依赖发生故障时，系统不会崩溃——它会优雅地降级。如果实时运费 API 无法访问，SCRIPE 会自动提供上次已知的缓存费率，确保结账流程不被中断。

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> 架构提示：永远不要为网络调用编写标准的 try/catch 块。始终使用注入到整个平台中的集中式 Polly HTTP 拦截器。

---

## See Also

- [性能基准测试](../../commercial-docs/24-technical)
- [可观测性与遥测](../../commercial-docs/24-technical)

