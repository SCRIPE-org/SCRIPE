# Observability & Telemetrie

Forensisches strukturiertes Logging, Zero-Downtime Health Probes, Prometheus-Metriken und verteiltes Tracing mit OpenTelemetry.

Sie können nicht verwalten, was Sie nicht messen können. NEXORA integriert einen Elite-Observability-Stack, der SREs und DevSecOps-Teams forensische Echtzeiteinblicke in das verteilte Verhalten der Plattform bietet.

## Strukturiertes forensisches Logging

Traditionelle Textprotokolle sind bei Skalierung nutzlos. NEXORA nutzt Serilog, um tief strukturiert JSON-Ereignisprotokolle zu generieren, die automatisch mit Correlation-IDs, Mandantenkontexten und Maschinennamen angereichert werden, um sie sofort in Datadog oder ELK abfragen zu können.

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

## OpenTelemetry-Integration

Durch die Integration von OpenTelemetry-Standardprotokollen macht NEXORA Tausende von internen Plattformmetriken direkt für Ihre bestehenden Prometheus- und Grafana-Dashboards zugänglich.

### bar-chart API-Request-Durchsatz

Überwachen Sie Latenz-Perzentile (p95, p99), Payload-Größen und präzise Ausführungsdauern pro Endpunkt.

### database Datenbank-Pool Erschöpfung

Verfolgen Sie aktive Verbindungen, langsame Abfrageausführungen und Befehlskompilierungszeiten direkt von EF Core.

### zap Redis-Cache-Wirksamkeit

Überwachen Sie kontinuierlich Speicherfragmentierung, Treffer-/Fehl-Raten (Hit/Miss) und Räumungsmetriken (Eviction), um die Leistung abzustimmen.

### users Authentifizierungsgeschwindigkeit

Verfolgen Sie Login-Erfolge, Brute-Force-Versuche und spezifische Mandantenaktivitäten in Echtzeit.

| Metric | Type | Description |
| --- | --- | --- |
| nexora_http_requests_total | Counter | Total HTTP requests by method, path, status |
| nexora_http_request_duration_ms | Histogram | Request latency distribution |
| nexora_db_query_duration_ms | Histogram | Database query execution time |
| nexora_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| nexora_active_sessions | Gauge | Currently active user sessions |
| nexora_background_jobs_total | Counter | Background job executions by type |

## Serviceübergreifendes verteiltes Tracing

In einem Microservice-Deployment kann ein einziger Klick fünf isolierte Dienste durchqueren. Verteiltes Tracing injiziert und propagiert Correlation-IDs durch HTTP-Header, sodass Sie komplexe Request-Journeys visuell abbilden und den Flaschenhals-Service sofort identifizieren können.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Kubernetes-Native Probes

Out-of-the-box Kubernetes-native Liveness- und Readiness-Probes. Die API meldet kontinuierlich selbst den Betriebsstatus der SQL-Datenbank, des Redis-Caches und externer Abhängigkeiten. Fällt ein Node aus, nimmt ihn der Orchestrator sofort aus der Load-Balancer-Rotation.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Schwellenwertbasierte Alarmierung

Visuelle Dashboards bedeuten nichts, wenn niemand hinsieht. Konfigurieren Sie strikte Basis-Grenzwerte – zum Beispiel, wenn 500er Fehler in die Höhe schnellen oder die CPU der Datenbank 80 % überschreitet – und lösen Sie automatisch Incident-Response-Protokolle über Slack oder PagerDuty aus.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Tipp für Führungskräfte: Implementieren Sie verteiltes Tracing, um eine einzelne Benutzeranfrage nahtlos über alle bereitgestellten Microservices hinweg zu verfolgen.

---

## See Also

- [Defensive Resilience-Architektur](../../commercial-docs/14-technical)
- [Performance Benchmarks](../../commercial-docs/14-technical)

