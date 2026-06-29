# Observability (Наблюдаемость) и Телеметрия

Криминалистическое (forensic) структурированное логирование, health probes с нулевым даунтаймом (zero-downtime), метрики Prometheus и распределенная трассировка (Distributed Tracing) OpenTelemetry.

Вы не можете управлять тем, что не можете измерить. SCRIPE интегрирует элитный стек Observability, предоставляя командам SRE и DevSecOps криминалистические инсайты в реальном времени о распределенном поведении платформы.

## Структурированное форензик логирование

Традиционные текстовые логи бесполезны в больших масштабах. SCRIPE использует Serilog для генерации глубоко структурированных JSON event-логов, автоматически обогащая их Correlation IDs (идентификаторами корреляции), контекстами тенантов и именами машин для немедленных запросов в Datadog или ELK.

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
      { "Name": "File", "Args": { "path": "logs/scripe-.log", "rollingInterval": "Day" } },
      { "Name": "Seq", "Args": { "serverUrl": "http://localhost:5341" } }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  }
}
```

## Интеграция OpenTelemetry

Интегрируя стандартные протоколы OpenTelemetry, SCRIPE предоставляет тысячи внутренних метрик платформы напрямую вашим существующим дашбордам Prometheus и Grafana.

### bar-chart Пропускная способность API-запросов

Отслеживайте перцентили задержки (p95, p99), размеры payload'ов и точную продолжительность выполнения (duration) для каждого эндпоинта.

### database Истощение пула (Pool) базы данных

Отслеживайте активные соединения (active connections), медленные запросы и время компиляции команд напрямую из EF Core.

### zap Эффективность Redis-кэша

Непрерывно отслеживайте фрагментацию памяти, ratio попаданий/промахов (hit/miss) и метрики вытеснения (eviction) для тюнинга производительности.

### users Скорость аутентификации (Velocity)

Отслеживайте успешные логины, попытки brute-force и активность конкретного тенанта в реальном времени.

| Metric | Type | Description |
| --- | --- | --- |
| scripe_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scripe_http_request_duration_ms | Histogram | Request latency distribution |
| scripe_db_query_duration_ms | Histogram | Database query execution time |
| scripe_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scripe_active_sessions | Gauge | Currently active user sessions |
| scripe_background_jobs_total | Counter | Background job executions by type |

## Распределенная трассировка (Distributed Tracing)

В микросервисном развертывании один клик может пройти через пять изолированных сервисов. Распределенная трассировка инжектит и пробрасывает Correlation IDs через HTTP-заголовки, позволяя вам визуально строить карты сложных путей запросов и мгновенно определять сервис, создающий узкое место (bottleneck).

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Нативные Kubernetes Probes

Нативные Kubernetes liveness и readiness probes из коробки. API непрерывно рапортует о рабочем статусе SQL базы данных, кэша Redis и внешних зависимостей. Если узел (node) падает, оркестратор мгновенно исключает его из ротации балансировщика нагрузки.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Алертинг на основе порогов (Thresholds)

Визуальные дашборды ничего не значат, если на них никто не смотрит. Настройте строгие базовые пороги (thresholds) — например, если 500-е ошибки резко возрастают или загрузка CPU базы данных превышает 80% — и автоматически запускайте протоколы Incident Response через Slack или PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Совет для руководителей (Executive Tip): Внедрите распределенную трассировку, чтобы отслеживать путь (journey) одного запроса пользователя бесшовно через все развернутые микросервисы.

---

## See Also

- [Архитектура оборонительной отказоустойчивости (Resilience)](../../commercial-docs/14-technical)
- [Бенчмарки производительности](../../commercial-docs/14-technical)

