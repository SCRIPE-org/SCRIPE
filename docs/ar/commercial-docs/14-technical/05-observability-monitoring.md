# قابلية المراقبة والقياس عن بعد (Observability & Telemetry)

تسجيل مهيكل جنائي، وفحوصات صحة (Health probes) بدون وقت توقف، ومقاييس Prometheus، وتتبع موزع من OpenTelemetry.

لا يمكنك إدارة ما لا يمكنك قياسه. تدمج NEXORA حزمة مراقبة (Observability) عالية المستوى، مما يوفر لفرق SRE و DevSecOps رؤى جنائية في الوقت الفعلي حول السلوك الموزع للمنصة.

## التسجيل الجنائي المهيكل (Structured Logging)

السجلات النصية التقليدية عديمة الفائدة على نطاق واسع. تستخدم NEXORA أداة Serilog لإنشاء سجلات أحداث JSON مهيكلة بعمق، وتُثريها تلقائياً بمعرّفات الارتباط (Correlation IDs)، وسياقات المستأجرين، وأسماء الأجهزة للاستعلام الفوري في Datadog أو ELK.

| Sink | Purpose | Configuration |
| --- | --- | --- |
| Console | Development debugging | Always enabled in dev |
| File | Persistent log storage | Rolling file, configurable size/retention |
| Seq | Structured log search | HTTP sink, real-time dashboard |
| Application Insights | Azure cloud monitoring | Connection string in appsettings |
| Elasticsearch | Log aggregation & search | Bulk indexing, Kibana dashboards |
| Grafana Loki | Lightweight log aggregation | Push-based, label filtering |

```json
{
  "Serilog": {
    "MinimumLevel": { "Default": "Information" },
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "logs/nexora-.log", "rollingInterval": "Day" } },
      { "Name": "Seq", "Args": { "serverUrl": "http://localhost:5341" } }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  }
}
```

## تكامل OpenTelemetry

من خلال دمج بروتوكولات OpenTelemetry القياسية، تكشف NEXORA آلاف المقاييس الداخلية للمنصة مباشرة إلى لوحات معلومات Prometheus و Grafana الحالية لديك.

### bar-chart إنتاجية طلبات API

مراقبة النسب المئوية لوقت الاستجابة (p95، p99)، وأحجام الحمولة (Payload sizes)، وفترات التنفيذ الدقيقة لكل نقطة نهاية.

### database استنفاد تجمع قاعدة البيانات (Database Pool)

تتبع الاتصالات النشطة، وتنفيذ الاستعلامات البطيئة، وأوقات تجميع الأوامر مباشرة من EF Core.

### zap فعالية التخزين المؤقت لـ Redis

المراقبة المستمرة لتجزئة الذاكرة، ونسب الإصابة/التفويت، ومقاييس الإخلاء (Eviction) لضبط الأداء.

### users سرعة المصادقة

تتبع نجاحات تسجيل الدخول، ومحاولات القوة الغاشمة، والنشاط المحدد للمستأجر في الوقت الفعلي.

| Metric | Type | Description |
| --- | --- | --- |
| nexora_http_requests_total | Counter | Total HTTP requests by method, path, status |
| nexora_http_request_duration_ms | Histogram | Request latency distribution |
| nexora_db_query_duration_ms | Histogram | Database query execution time |
| nexora_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| nexora_active_sessions | Gauge | Currently active user sessions |
| nexora_background_jobs_total | Counter | Background job executions by type |

## التتبع الموزع عبر الخدمات

في بيئة النشر للخدمات المصغرة، قد تعبر نقرة واحدة خمس خدمات معزولة. يحقن التتبع الموزع معرّفات الارتباط (Correlation IDs) وينشرها من خلال ترويسات HTTP، مما يتيح لك رسم خرائط لرحلات الطلبات المعقدة بصرياً وتحديد الخدمة المعرقلة فوراً.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## فحوصات Kubernetes الأصلية

فحوصات جاهزية (Readiness) وحيوية (Liveness) أصلية لـ Kubernetes جاهزة للاستخدام. تستمر واجهة برمجة التطبيقات في الإبلاغ الذاتي عن الحالة التشغيلية لقاعدة بيانات SQL، وذاكرة التخزين المؤقت Redis، والتبعيات الخارجية. في حالة فشل أي عقدة (Node)، يسقطها المنسق (Orchestrator) فوراً من دورة موازن الحمل (Load balancer).

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## التنبيهات المستندة إلى العتبات (Thresholds)

لوحات المعلومات المرئية لا تعني شيئاً إذا لم يكن أحد ينظر إليها. قم بتكوين حدود أساسية صارمة — على سبيل المثال، إذا ارتفعت أخطاء 500، أو تجاوز استهلاك وحدة المعالجة المركزية لقاعدة البيانات 80% — وقم بتشغيل بروتوكولات الاستجابة للحوادث تلقائياً عبر Slack أو PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> نصيحة للمديرين التنفيذيين: قم بتنفيذ التتبع الموزع (Distributed tracing) لتتبع طلب مستخدم واحد بسلاسة عبر جميع الخدمات المصغرة المنشورة.

---

## See Also

- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/14-technical)
- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)

