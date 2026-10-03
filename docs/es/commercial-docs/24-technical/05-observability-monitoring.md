# Observabilidad y Telemetría

Registro estructurado forense, sondas de salud con cero tiempo de inactividad, métricas de Prometheus y rastreo distribuido de OpenTelemetry.

No se puede administrar lo que no se puede medir. SCRIPE integra un stack de observabilidad de élite, proporcionando a los equipos de SRE y DevSecOps información forense y en tiempo real sobre el comportamiento distribuido de la plataforma.

## Registro Forense Estructurado

Los registros de texto tradicionales son inútiles a gran escala. SCRIPE utiliza Serilog para generar registros de eventos JSON profundamente estructurados, enriqueciéndolos automáticamente con ID de correlación, Contextos de Inquilino y Nombres de Máquina para consultas inmediatas en Datadog o ELK.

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

## Integración con OpenTelemetry

Al integrar protocolos estándar de OpenTelemetry, SCRIPE expone miles de métricas internas de la plataforma directamente a sus paneles de control existentes de Prometheus y Grafana.

### bar-chart Rendimiento de Peticiones a la API

Supervise los percentiles de latencia (p95, p99), los tamaños de carga útil y las duraciones precisas de ejecución por endpoint.

### database Agotamiento del Grupo (Pool) de la Base de Datos

Haga un seguimiento de las conexiones activas, las ejecuciones lentas de consultas y los tiempos de compilación de comandos directamente desde EF Core.

### zap Eficacia de Caché de Redis

Supervise de forma continua la fragmentación de la memoria, las proporciones de aciertos/errores (hit/miss) y las métricas de expulsión para ajustar el rendimiento.

### users Velocidad de Autenticación

Realice un seguimiento de los inicios de sesión exitosos, los intentos de fuerza bruta y la actividad específica de los inquilinos en tiempo real.

| Metric | Type | Description |
| --- | --- | --- |
| scripe_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scripe_http_request_duration_ms | Histogram | Request latency distribution |
| scripe_db_query_duration_ms | Histogram | Database query execution time |
| scripe_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scripe_active_sessions | Gauge | Currently active user sessions |
| scripe_background_jobs_total | Counter | Background job executions by type |

## Rastreo Distribuido entre Servicios

En un despliegue de microservicios, un solo clic podría atravesar cinco servicios aislados. El rastreo distribuido inyecta y propaga las ID de correlación a través de los encabezados HTTP, lo que le permite mapear visualmente recorridos de solicitudes complejos e identificar instantáneamente el servicio con cuello de botella.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Sondas Nativas de Kubernetes

Sondas de vitalidad (liveness) y disponibilidad (readiness) nativas de Kubernetes listas para usar. La API autoinforma de manera continua el estado operativo de la base de datos SQL, la memoria caché de Redis y las dependencias externas. Si un nodo falla, el orquestador lo retira instantáneamente de la rotación del equilibrador de carga.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Alertas Basadas en Umbrales

Los paneles visuales no significan nada si nadie está mirando. Configure umbrales de referencia estrictos (por ejemplo, si los errores 500 aumentan, o si la CPU de la base de datos supera el 80%) y active automáticamente protocolos de respuesta a incidentes en Slack o PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Consejo Ejecutivo: Implemente el rastreo distribuido para rastrear el recorrido de una sola solicitud de usuario a la perfección en todos los microservicios implementados.

---

## See Also

- [Arquitectura de Resiliencia Defensiva](../../commercial-docs/24-technical)
- [Métricas de Rendimiento](../../commercial-docs/24-technical)

