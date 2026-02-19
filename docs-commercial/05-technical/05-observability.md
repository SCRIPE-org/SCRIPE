# Observability & Monitoring

## Health Checks

NEXORA exposes health check endpoints for infrastructure monitoring:

| Endpoint | Purpose | Use |
|----------|---------|-----|
| `/health/live` | Application is running | Kubernetes liveness probe |
| `/health/ready` | Application + dependencies healthy | Kubernetes readiness probe |

## Structured Logging

All logs are structured JSON with correlation IDs:
- Request-scoped correlation for tracing
- Automatic sensitive field redaction (passwords, tokens)
- Compatible with ELK, Seq, Splunk, Datadog

## Distributed Tracing

OpenTelemetry integration provides:
- End-to-end request tracing
- Database query performance visibility
- Cross-service trace propagation (microservice mode)
- Compatible with Jaeger, Zipkin, Azure Application Insights

## Monitoring Integration

NEXORA integrates with industry-standard monitoring tools:

| Category | Compatible Tools |
|----------|-----------------|
| Logging | ELK Stack, Seq, Splunk, Datadog |
| Tracing | Jaeger, Zipkin, Azure App Insights |
| Metrics | Prometheus, Grafana |
| Alerting | PagerDuty, OpsGenie (via webhooks) |
