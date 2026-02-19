# Observability

> **Source**: `Core.Infrastructure/Observability/`, `ObservabilityOptions`, `RequestLoggingMiddleware` (8KB), health check registration in `Program.cs`
> **Depth**: Structured logging, OpenTelemetry tracing, health check probes, request correlation IDs.

---

## Observability Layers

```mermaid
graph TB
    subgraph "Tracing"
        OT[OpenTelemetry SDK]
        ACT[Activity Source]
        JAEGER[Jaeger / Zipkin / Azure]
    end

    subgraph "Logging"
        SERILOG[Structured JSON Logs]
        CORR[Correlation IDs]
        REDACT[Sensitive Field Redaction]
    end

    subgraph "Health Checks"
        LIVE[/health/live<br/>Liveness Probe]
        READY[/health/ready<br/>Readiness Probe]
    end

    subgraph "Request Logging"
        RLM[RequestLoggingMiddleware<br/>8KB — logs every request]
    end

    OT --> ACT --> JAEGER
    SERILOG --> CORR
    RLM --> SERILOG
    RLM --> REDACT
```

## Structured Logging

All logs are structured JSON with correlation IDs for distributed tracing:

```json
{
  "Timestamp": "2024-01-15T10:30:00.123Z",
  "Level": "Information",
  "MessageTemplate": "HTTP {Method} {Path} responded {StatusCode} in {Duration}ms",
  "Properties": {
    "Method": "POST",
    "Path": "/api/admins",
    "StatusCode": 201,
    "Duration": 45.2,
    "CorrelationId": "abc-123-def",
    "UserId": "admin-uuid",
    "TenantId": "tenant-uuid",
    "ClientIP": "192.168.1.1"
  }
}
```

### Sensitive Field Redaction

Passwords, tokens, and secrets are automatically redacted in logs:

```csharp
// Fields containing these keywords are replaced with "[REDACTED]"
private static readonly string[] SensitiveFields = 
    { "password", "token", "secret", "authorization", "cookie" };
```

## Request Logging Middleware

The `RequestLoggingMiddleware` (8KB) logs every HTTP request with:

| Field | Source | Purpose |
|-------|--------|---------|
| Method | `context.Request.Method` | HTTP verb |
| Path | `context.Request.Path` | Endpoint URL |
| StatusCode | `context.Response.StatusCode` | Response status |
| Duration | Stopwatch | Performance monitoring |
| UserId | JWT claims | Who made the request |
| TenantId | JWT claims | Which tenant |
| ClientIP | `X-Forwarded-For` / `RemoteIpAddress` | Source IP |
| UserAgent | Request headers | Client identification |
| CorrelationId | `X-Correlation-Id` header or auto-generated | Request tracing |

## OpenTelemetry Integration

```csharp
// Program.cs
builder.Services.AddOpenTelemetry()
    .WithTracing(builder => builder
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddEntityFrameworkCoreInstrumentation()
        .AddJaegerExporter());
```

### Trace Propagation

In microservice mode, trace context propagates across service boundaries via W3C Trace Context headers (`traceparent`, `tracestate`).

## Health Checks

```csharp
// Program.cs
builder.Services.AddHealthChecks()
    .AddDbContextCheck<IdentityDbContext>("database")
    .AddRedis(connectionString, "redis")  // Only in production
    .AddCheck("self", () => HealthCheckResult.Healthy());

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = check => check.Name == "self"  // Only app liveness
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = _ => true  // All checks including DB and Redis
});
```

| Probe | Path | K8s Usage | What It Checks |
|-------|------|-----------|---------------|
| Liveness | `/health/live` | `livenessProbe` | App is running (not deadlocked) |
| Readiness | `/health/ready` | `readinessProbe` | App + DB + Redis all healthy |

## Compatible Monitoring Tools

| Category | Tools |
|----------|-------|
| **Log Aggregation** | ELK Stack, Seq, Splunk, Datadog, Loki |
| **Distributed Tracing** | Jaeger, Zipkin, Azure Application Insights |
| **Metrics** | Prometheus + Grafana |
| **Alerting** | PagerDuty, OpsGenie (via webhook events) |
