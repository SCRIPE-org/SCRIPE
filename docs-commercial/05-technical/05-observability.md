# Observability

> Full observability stack with structured logging, distributed tracing, and health probes.

---

## Observability Pillars

```mermaid
graph TB
    subgraph "Logging"
        SERI[Serilog<br/>Structured JSON]
        ENRICH[Enrichers<br/>RequestId, TenantId, AdminId]
        SINK[Sinks<br/>Console, File, Seq, ELK]
    end
    
    subgraph "Tracing"
        OTEL[OpenTelemetry<br/>Distributed tracing]
        ASPNET[ASP.NET instrumentation]
        EF[EF Core instrumentation]
        HTTP[HttpClient instrumentation]
    end
    
    subgraph "Metrics"
        HEALTH[Health Checks<br/>Liveness, Readiness]
        KESTREL[Kestrel Metrics<br/>Request duration, connections]
    end
    
    subgraph "Backends"
        JAEGER[Jaeger / Zipkin]
        ELK[ELK Stack]
        SEQ[Seq]
        PROM[Prometheus<br/>future]
    end
    
    SERI --> SINK
    OTEL --> JAEGER
    HEALTH --> PROM
```

## Structured Logging

Every log entry is a structured JSON object:

```json
{
  "Timestamp": "2024-01-15T10:30:00.123Z",
  "Level": "Information",
  "MessageTemplate": "Admin {AdminId} created entity {EntityType} with ID {EntityId}",
  "Properties": {
    "AdminId": "550e8400-...",
    "EntityType": "Tenant",
    "EntityId": "660e8400-...",
    "RequestId": "req-abc-123",
    "TenantId": "770e8400-...",
    "CorrelationId": "corr-def-456",
    "MachineName": "nexora-prod-01",
    "Environment": "Production"
  }
}
```

### Log Enrichers

| Enricher | Value | Source |
|----------|-------|--------|
| `RequestId` | Unique per HTTP request | ASP.NET Core |
| `TenantId` | Current tenant context | TenantMiddleware |
| `AdminId` | Current admin | JWT claims |
| `CorrelationId` | Tracks across services | Request header |
| `MachineName` | Server hostname | Environment |
| `Environment` | Production / Staging / Dev | Configuration |

### Sensitive Data Redaction

These fields are automatically stripped from logs:

```
password, token, secret, authorization, cookie,
credit_card, ssn, private_key, refresh_token
```

## Distributed Tracing (OpenTelemetry)

```
Trace: Create Admin Request
├── Span: HTTP POST /api/admins (45ms)
│   ├── Span: Validate command (2ms)
│   ├── Span: EF Core INSERT (15ms)
│   ├── Span: Send welcome email (20ms)
│   │   └── Span: SMTP connection (18ms)
│   └── Span: Publish domain event (5ms)
└── Total: 45ms
```

### Instrumented Libraries

| Library | Traces Captured |
|---------|----------------|
| ASP.NET Core | HTTP request start/end, status, route |
| EF Core | SQL queries, duration, affected rows |
| HttpClient | Outbound HTTP calls (webhook, email) |
| SignalR | WebSocket connection lifecycle |

## Health Check Endpoints

| Endpoint | Type | Checks | Used By |
|----------|------|--------|---------|
| `/health/live` | Liveness | Process running | K8s liveness probe |
| `/health/ready` | Readiness | DB connected, Redis reachable, circuit breakers | K8s readiness probe |
| `/health/startup` | Startup | All services initialized | K8s startup probe |

### Health Response Format

```json
{
  "status": "Healthy",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.015" },
    "redis": { "status": "Healthy", "duration": "00:00:00.003" },
    "smtp": { "status": "Degraded", "description": "Connection slow" }
  }
}
```

## Configuration

```json
{
  "Serilog": {
    "MinimumLevel": { "Default": "Information", "Override": { "Microsoft": "Warning" } },
    "WriteTo": [
      { "Name": "Console", "Args": { "outputTemplate": "[{Timestamp:HH:mm:ss} {Level}] {Message}{NewLine}" } },
      { "Name": "File", "Args": { "path": "logs/nexora-.log", "rollingInterval": "Day" } }
    ]
  },
  "OpenTelemetry": {
    "ExporterEndpoint": "http://jaeger:4317"
  }
}
```
