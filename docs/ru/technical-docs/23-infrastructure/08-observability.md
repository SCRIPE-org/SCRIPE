# Наблюдаемость и мониторинг

Распределенная трассировка OpenTelemetry, метрики Prometheus, централизованное логирование Grafana Loki и предварительно настроенные правила оповещений.

SCRIPE реализует полный стек наблюдаемости на основе открытых стандартов: OpenTelemetry для распределенной трассировки, Prometheus для сбора метрик, Grafana Loki для централизованного логирования и Jaeger для визуализации трасс.

## Архитектура стека наблюдаемости

**SCRIPE Observability Stack**

```mermaid
graph TD
    app(["SCRIPE Backend"])
    %% app: OpenTelemetry SDK
    metrics(["Prometheus"])
    %% metrics: Scrapes /metrics
    traces(["Jaeger"])
    %% traces: OTLP gRPC :4317
    logs{{"Loki"}}
    %% logs: Serilog push API
    grafana["Grafana"]
    %% grafana: Unified dashboards
    app --> metrics
    app --> traces
    app --> logs
    metrics --> grafana
    traces --> grafana
    logs --> grafana
```

## Распределенная трассировка (OpenTelemetry)

TracingBehavior создает span OpenTelemetry для каждого обработчика команд и запросов с автоматическим обнаружением модуля, типа запроса и измерениями длительности.

<!-- Host/API/Extensions/CoreServiceRegistration.cs — Native AstraFlow OpenTelemetry -->
```csharp
// Host/API/Extensions/CoreServiceRegistration.cs
builder.Services.AddAstraFlowOpenTelemetry(options =>
{
    options.Enabled = true;
    // Suppress generic type names to protect Prometheus from high-cardinality label explosion
    options.IncludeOperationTypeNames = false;
    options.IncludeExceptionTypeNames = true;
});

// Telemetry Publisher wraps domain events in distributed trace spans
builder.Services.AddScoped<IPublisher, AstraFlowTelemetryPublisher>();
```

| ActivitySource / Meter | Name | Instrumentation Purpose |
| --- | --- | --- |
| ActivitySource | AstraFlow | Distributed tracing across commands, queries, and notification handlers |
| Meter | AstraFlow | Real-time metrics: request rates, execution duration, and active handler counts |

| Span Tag | Example Value | Purpose |
| --- | --- | --- |
| astraflow.request_type | GetAdminsQuery | Identify the handler being executed |
| astraflow.kind | Query / Command | Distinguish read vs write operations |
| astraflow.module | Identity / Entitlements | Filter traces by module in Jaeger UI |
| astraflow.duration_ms | 45 | Performance profiling and SLA monitoring |
| otel.status_code | OK / ERROR | Error attribution and alert triggering |

| Metric Name | Instrument | Description & Unit |
| --- | --- | --- |
| [astraflow.requests.duration] | Histogram | Request execution duration in milliseconds |
| [astraflow.requests.total] | Counter | Total requests handled, tagged by kind and status |
| [astraflow.requests.active] | UpDownCounter | Currently active in-flight mediator requests |
| [astraflow.notifications.published] | Counter | Total in-process domain notifications published |

## Маскирование Конфиденциальных Данных (AstraFlow.Security)

AstraFlow.Security автоматически применяет 19 правил маскирования конфиденциальных свойств. Пароли, токены, API-ключи и строки подключения заменяются на [redacted] во всех экспортируемых трассировках и метриках.

| Pattern | Sensitivity Category | Redaction Behavior |
| --- | --- | --- |
| Password / Secret / Hash | Credentials & Secrets | Automatically replaced with [redacted] in spans and metrics |
| ApiKey / Token / PrivateKey | Access Keys & Tokens | Masked at tracer boundary before export to Jaeger/OTLP |
| ConnectionString / Dsn | Infrastructure Secrets | Sanitized to prevent connection leak in distributed traces |
| Email / Phone / Ssn | Personally Identifiable Information | Obfuscated in audit and telemetry tags to satisfy GDPR/SOC 2 |

## Распределенная Корреляция Трассировок через Outbox и Inbox

Распределенная корреляция сохраняет сквозной контекст трассировки между асинхронными сообщениями. Заголовок W3C traceparent и CorrelationId сохраняются в транзакционной Outbox и автоматически восстанавливаются при обработке событий.

## Метрики Prometheus

Эндпоинт /metrics предоставляет метрики OpenTelemetry в текстовом формате Prometheus. Prometheus собирает данные с этого эндпоинта каждые 15 секунд.

<!-- prometheus.yml — Scrape Configuration -->
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

# Load alert rules
rule_files:
  - /etc/prometheus/alerts/*.yml

scrape_configs:
  # ── Monolith Mode (single target) ──
  - job_name: 'scripe-backend'
    static_configs:
      - targets: ['host.docker.internal:5035']
    metrics_path: '/metrics'
    scrape_interval: 15s

  # ── Microservice Mode (one target per module) ──
  # Uncomment and configure per deployed module:
  # - job_name: 'scripe-identity'
  #   static_configs:
  #     - targets: ['identity-service:5001']
  # - job_name: 'scripe-entitlements'
  #   static_configs:
  #     - targets: ['entitlements-service:5004']
  # - job_name: 'scripe-gateway'
  #   static_configs:
  #     - targets: ['gateway-service:5010']
```

| Metric | Type | Description |
| --- | --- | --- |
| http_server_request_duration_seconds | Histogram | HTTP request duration broken down by method, path, and status code |
| http_server_active_requests | Gauge | Number of HTTP requests currently being processed |
| dotnet_gc_collections_total | Counter | GC collection count by generation (0, 1, 2) |
| process_cpu_seconds_total | Counter | Total CPU time consumed by the process |
| process_working_set_bytes | Gauge | Current working set memory in bytes |

## Централизованное логирование (Serilog + Loki)

Serilog обогащает каждую запись лога именем машины, окружением, идентификатором корреляции, идентификатором арендатора и тегом модуля. При настроенном Loki логи передаются в реальном времени.

<!-- ServiceExtensions.cs — Serilog + Loki Configuration -->
```csharp
builder.Host.UseSerilog((context, loggerConfig) =>
{
    loggerConfig
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithEnvironmentName()
        .Enrich.WithProperty("Application", "SCRIPE");

    // Loki sink — opt-in via configuration
    // Leave Loki:Url empty in dev to disable (logs go to console only)
    // Set Loki:Url in staging/production to enable centralized logging
    var lokiUrl = context.Configuration["Loki:Url"];
    if (!string.IsNullOrEmpty(lokiUrl))
    {
        loggerConfig.WriteTo.GrafanaLoki(lokiUrl,
            labels: [
                new LokiLabel { Key = "app", Value = "scripe" },
                new LokiLabel { Key = "environment",
                    Value = context.HostingEnvironment.EnvironmentName },
            ],
            propertiesAsLabels: [
                "Application", "CorrelationId",
                "TenantId", "ModuleTag"
            ]);
    }
});
```

| Enrichment | Source | Purpose |
| --- | --- | --- |
| MachineName | System.Environment | Identify which server/container/pod emitted the log |
| EnvironmentName | ASPNETCORE_ENVIRONMENT | Distinguish Development/Staging/Production logs |
| CorrelationId | X-Correlation-ID header | Trace a single request across ALL log entries and services |
| TenantId | JWT claims (auto-extracted) | Filter logs by tenant in multi-tenant deployment |
| ModuleTag | Auto-detected from endpoint/namespace | Filter logs by module (Identity, Entitlements, Products, etc.) |
| Application | Static enrichment | Fixed label 'SCRIPE' — distinguish from other apps in shared Loki |

## Правила оповещений

Предварительно настроенные правила оповещений Prometheus обнаруживают критические и предупреждающие состояния. Критические оповещения срабатывают при высоких показателях ошибок, падениях базы данных и экстремальной задержке.

| Alert | Severity | Condition | Action |
| --- | --- | --- | --- |
| HighErrorRate | Critical | >5% of requests return 5xx for 5 minutes | Page on-call engineer immediately |
| DatabaseDown | Critical | Health check fails for 1 minute | Auto-failover if configured, otherwise escalate |
| HighP99Latency | Critical | P99 response time >5s for 10 minutes | Scale up pods or investigate slow queries |
| ServiceDown | Critical | No metrics received for 2 minutes | Restart container, check deployment |
| HighP95Latency | Warning | P95 response time >2s for 5 minutes | Monitor trend, investigate if persists |
| AuthSpikeAnomaly | Warning | >50 auth failures in 5 minutes | Check for brute force attack, verify IP blocking |
| HighMemoryUsage | Warning | >85% memory utilization for 10 minutes | Investigate memory leak, check GC metrics |
| HighCPUUsage | Warning | >90% CPU usage for 5 minutes | Scale horizontally, profile hot paths |
| DiskSpaceLow | Warning | <10% free disk space | Clean old logs/snapshots, extend volume |

## Docker-стек мониторинга

Предварительно подготовленный файл Docker Compose запускает полный стек мониторинга с автоматически настроенными источниками данных, дашбордами и правилами оповещений.

<!-- Start Monitoring Stack -->
```bash
# Start the full monitoring stack (from SCRIPE root directory)
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml up -d

# ═══════════════════════════════════════════════════════════
# Access Points:
# ═══════════════════════════════════════════════════════════
# Grafana:    http://localhost:3001  (admin / scripe-admin)
# Prometheus: http://localhost:9090  (metrics store + alerts)
# Jaeger:     http://localhost:16686 (distributed tracing UI)
# Loki:       http://localhost:3100  (log aggregation API only)
#
# Your app exposes:
#   /metrics  → Prometheus scrapes this every 15s
#   OTLP :4317 → Jaeger receives traces via gRPC
#   Serilog   → Pushes logs to Loki (when Loki:Url is set)
# ═══════════════════════════════════════════════════════════

# Verify everything is running
docker ps --filter name=scripe- --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# View Prometheus targets (should show "UP")
curl http://localhost:9090/api/v1/targets | jq '.data.activeTargets[].health'

# Stop the monitoring stack
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml down
```

## Конфигурация наблюдаемости

<!-- appsettings.Development.json — Development (Console only) -->
```json
{
  "Observability": {
    "ExporterType": "Console",
    "ServiceName": "SCRIPE-Dev",
    "OtlpEndpoint": "http://localhost:4317",
    "TraceSampleRatio": 1.0,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": ""
  }
}
```

<!-- appsettings.Production.json — Production (Full stack) -->
```json
{
  "Observability": {
    "ExporterType": "Otlp",
    "ServiceName": "SCRIPE-Production",
    "OtlpEndpoint": "http://jaeger:4317",
    "TraceSampleRatio": 0.1,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": "http://loki:3100"
  }
}
```

| Environment | ExporterType | TraceSampleRatio | Loki:Url | Notes |
| --- | --- | --- | --- | --- |
| Development | Console | 1.0 (100%) | Empty (disabled) | All traces to console, no external deps needed |
| Docker Compose (local) | Otlp | 1.0 (100%) | http://loki:3100 | Full stack via monitoring compose, 100% sampling |
| Staging | Otlp | 0.5 (50%) | http://loki:3100 | Half traces sampled, validates production config |
| Production | Otlp | 0.1 (10%) | http://loki:3100 | 10% sampling to reduce overhead, all logs still pushed |
| IIS (Windows) | Otlp | 0.1 (10%) | http://loki-server:3100 | Point to your Grafana stack server hostname |

> [!WARNING]
> В продакшене: установите TraceSampleRatio на 0.1, измените пароль Grafana по умолчанию, ограничьте доступ к /metrics через белый список IP обратного прокси.

---

## See Also

- [Проверки здоровья и пробы K8s](../../technical-docs/23-infrastructure)
- [Паттерны отказоустойчивости (Resilience)](../../technical-docs/23-infrastructure)
- [Корпоративный аудиторский след](../../technical-docs/23-infrastructure)

