# بنية المرونة الدفاعية (Resilience Architecture)

تسامح مع الأخطاء بمستوى عسكري باستخدام مسارات إعادة المحاولة الذكية، وقواطع الدائرة الآلية، واستراتيجيات التراجع الاحتياطي (Fallback) الأنيقة.

في بيئة المؤسسات الموزعة، فشل الشبكة ليس مجرد احتمال؛ بل هو حقيقة رياضية مؤكدة. تم تصميم SCRIPE للنجاة من الانقطاعات الخارجية الكارثية دون المساس بتجربة المستخدم الأساسية.

## قواطع الدائرة الآلية (Circuit Breakers)

إذا توقفت بوابة دفع تابعة لجهة خارجية عن الاتصال، فإن قواطع الدائرة (Circuit Breakers) الخاصة بـ SCRIPE 'تفصل' فوراً بعد حدٍ مُكوَّن من الإخفاقات. هذا يمنع تطبيقك مادياً من إرسال آلاف الطلبات المحكوم عليها بالفشل، مما يتيح للخدمة الخارجية وقتاً للتعافي بينما يفشل تطبيقك بسرعة (Fails fast).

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

## تراجع أسي متذبذب (Jittered Exponential Backoff)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## تكوين السياسات الديناميكي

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

## قياس الصحة الاستباقي (Health Telemetry)

لا تنتظر SCRIPE حتى يبلغ المستخدم عن وجود خطأ. يقوم النظام بشكل مستمر بتنفيذ فحوصات صحة استباقية ضد قواعد البيانات، وذاكرة التخزين المؤقت، وواجهات برمجة التطبيقات التابعة لجهات خارجية. إذا تم اكتشاف تدهور، فإنه يحاول تلقائياً العلاج أو ينبه فرق DevOps فوراً.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## تدهور أنيق وسلس (Graceful Degradation)

عندما تفشل تبعية خارجية، لا يتعطل النظام — بل يتدهور بأناقة (Degrades elegantly). إذا كانت واجهة برمجة تطبيقات أسعار الشحن المباشرة غير قابلة للوصول، فإن SCRIPE تقدم تلقائياً آخر الأسعار المعروفة المخبأة مؤقتاً (Cached)، مما يضمن بقاء تدفقات الدفع (Checkout) دون انقطاع.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> نصيحة معمارية: لا تكتب أبداً كتل try/catch قياسية لمكالمات الشبكة. استخدم دائماً معترضات Polly HTTP المركزية المحقونة في جميع أنحاء المنصة.

---

## See Also

- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/24-technical)
- [قابلية المراقبة والقياس عن بعد (Observability & Telemetry)](../../commercial-docs/24-technical)

