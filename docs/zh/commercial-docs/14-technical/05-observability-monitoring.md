# 可观测性与遥测

法证级结构化日志记录、零停机健康探测、Prometheus 指标以及 OpenTelemetry 分布式追踪。

无法衡量的东西就无法管理。NEXORA 集成了精锐的可观测性技术栈，为 SRE 和 DevSecOps 团队提供有关平台分布式行为的实时法证级洞察。

## 结构化的法证级日志

传统的文本日志在大规模系统下毫无用处。NEXORA 利用 Serilog 生成深度结构化的 JSON 事件日志，自动使用相关性 ID (Correlation IDs)、租户上下文和机器名称对其进行丰富，以便立即在 Datadog 或 ELK 中进行查询。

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

## OpenTelemetry 集成

通过集成标准 OpenTelemetry 协议，NEXORA 将数千个内部平台指标直接暴露给您现有的 Prometheus 和 Grafana 仪表板。

### bar-chart API 请求吞吐量

监控延迟百分位数（p95、p99）、有效载荷大小以及每个端点的精确执行时间。

### database 数据库连接池耗尽

直接从 EF Core 跟踪活动连接、慢查询执行和命令编译时间。

### zap Redis 缓存效能

持续监控内存碎片、命中/未命中率以及逐出 (eviction) 指标以调整性能。

### users 认证速率

实时追踪登录成功率、暴力破解尝试以及特定租户的活动。

| Metric | Type | Description |
| --- | --- | --- |
| nexora_http_requests_total | Counter | Total HTTP requests by method, path, status |
| nexora_http_request_duration_ms | Histogram | Request latency distribution |
| nexora_db_query_duration_ms | Histogram | Database query execution time |
| nexora_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| nexora_active_sessions | Gauge | Currently active user sessions |
| nexora_background_jobs_total | Counter | Background job executions by type |

## 跨服务的分布式追踪

在微服务部署中，一次单击可能会穿过五个孤立的服务。分布式追踪通过 HTTP 标头注入并传播关联 ID (Correlation IDs)，让您直观地绘制出复杂的请求旅程图，并立即识别出瓶颈服务。

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Kubernetes 原生探针

开箱即用的 Kubernetes 原生存活 (liveness) 和就绪 (readiness) 探针。API 不断自我报告 SQL 数据库、Redis 缓存和外部依赖项的运行状态。如果某个节点发生故障，编排器会立即将其从负载均衡器的轮询中移除。

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## 基于阈值的警报

如果没有人查看，可视化的仪表板便毫无意义。配置严格的基准阈值——例如，如果 500 错误激增，或者数据库 CPU 使用率超过 80%——系统将自动触发通过 Slack 或 PagerDuty 的事件响应协议。

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> 高管提示：实施分布式追踪，以跨越所有部署的微服务无缝跟踪单个用户的请求轨迹。

---

## See Also

- [防御性弹性架构](../../commercial-docs/14-technical)
- [性能基准测试](../../commercial-docs/14-technical)

