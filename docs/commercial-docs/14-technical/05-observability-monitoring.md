---
title: "Observability & Telemetry"
description: "Forensic structured logging, zero-downtime health probes, Prometheus metrics, and OpenTelemetry distributed tracing."
category: "commercial-technical"
order: 5
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/observability-monitoring"
health_score: 60
health_grade: "Good"
---

# Observability & Telemetry

Forensic structured logging, zero-downtime health probes, Prometheus metrics, and OpenTelemetry distributed tracing.

You cannot manage what you cannot measure. NEXORA integrates an elite observability stack, providing SREs and DevSecOps teams with forensic, real-time insights into the platform's distributed behavior.

## Structured Forensic Logging

Traditional text logs are useless at scale. NEXORA utilizes Serilog to generate deeply structured JSON event logs, automatically enriching them with Correlation IDs, Tenant Contexts, and Machine Names for immediate querying in Datadog or ELK.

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

## OpenTelemetry Integration

By integrating standard OpenTelemetry protocols, NEXORA exposes thousands of internal platform metrics directly to your existing Prometheus and Grafana dashboards.

### bar-chart API Request Throughput

Monitor latency percentiles (p95, p99), payload sizes, and precise execution durations per endpoint.

### database Database Pool Exhaustion

Track active connections, slow query executions, and command compilation times directly from EF Core.

### zap Redis Cache Efficacy

Continuously monitor memory fragmentation, hit/miss ratios, and eviction metrics to tune performance.

### users Authentication Velocity

Track login successes, brute-force attempts, and specific tenant activity in real-time.

| Metric | Type | Description |
| --- | --- | --- |
| nexora_http_requests_total | Counter | Total HTTP requests by method, path, status |
| nexora_http_request_duration_ms | Histogram | Request latency distribution |
| nexora_db_query_duration_ms | Histogram | Database query execution time |
| nexora_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| nexora_active_sessions | Gauge | Currently active user sessions |
| nexora_background_jobs_total | Counter | Background job executions by type |

## Cross-Service Distributed Tracing

In a microservice deployment, a single click might traverse five isolated services. Distributed tracing injects and propagates Correlation IDs through HTTP headers, allowing you to visually map complex request journeys and instantly identify the bottleneck service.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Kubernetes-Native Probes

Out-of-the-box Kubernetes-native liveness and readiness probes. The API continuously self-reports the operational status of the SQL database, Redis cache, and external dependencies. If a node fails, the orchestrator instantly drops it from the load balancer rotation.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Threshold-Based Alerting

Visual dashboards mean nothing if nobody is looking. Configure strict baseline thresholds—for instance, if 500 errors spike, or database CPU exceeds 80%—and automatically trigger incident response protocols across Slack or PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Executive Tip: Implement distributed tracing to track a single user request seamlessly across all deployed microservices.

---

## See Also

- [Defensive Resilience Architecture](../../commercial-docs/14-technical)
- [Performance Benchmarks](../../commercial-docs/14-technical)

