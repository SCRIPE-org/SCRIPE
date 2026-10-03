# Observabilité & Télémétrie

Journalisation structurée forensique, sondes d'intégrité sans temps d'arrêt, métriques Prometheus et traçage distribué OpenTelemetry.

Vous ne pouvez pas gérer ce que vous ne pouvez pas mesurer. SCRIPE intègre une pile d'observabilité d'élite, offrant aux ingénieurs SRE et aux équipes DevSecOps des informations médico-légales (forensics) en temps réel sur le comportement distribué de la plateforme.

## Journalisation Forensique Structurée

Les journaux textuels traditionnels sont inutiles à grande échelle. SCRIPE utilise Serilog pour générer des journaux d'événements JSON profondément structurés, les enrichissant automatiquement avec des ID de corrélation, des contextes de locataire et des noms de machines pour une interrogation immédiate dans Datadog ou ELK.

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

## Intégration OpenTelemetry

En intégrant les protocoles standards OpenTelemetry, SCRIPE expose des milliers de métriques de plateforme internes directement à vos tableaux de bord Prometheus et Grafana existants.

### bar-chart Débit des Requêtes API

Surveillez les centiles de latence (p95, p99), les tailles de la charge utile et les durées d'exécution précises par point de terminaison.

### database Épuisement du Pool de Base de Données

Suivez les connexions actives, les exécutions de requêtes lentes et les temps de compilation des commandes directement depuis EF Core.

### zap Efficacité du Cache Redis

Surveillez en permanence la fragmentation de la mémoire, les ratios succès/échecs et les métriques d'éviction pour ajuster les performances.

### users Vélocité d'Authentification

Suivez les connexions réussies, les tentatives de force brute et l'activité de locataires spécifiques en temps réel.

| Metric | Type | Description |
| --- | --- | --- |
| scripe_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scripe_http_request_duration_ms | Histogram | Request latency distribution |
| scripe_db_query_duration_ms | Histogram | Database query execution time |
| scripe_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scripe_active_sessions | Gauge | Currently active user sessions |
| scripe_background_jobs_total | Counter | Background job executions by type |

## Traçage Distribué Inter-Services

Dans un déploiement de microservices, un seul clic peut traverser cinq services isolés. Le traçage distribué injecte et propage des ID de corrélation via les en-têtes HTTP, vous permettant de cartographier visuellement des parcours de requêtes complexes et d'identifier instantanément le service créant le goulot d'étranglement.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Sondes Natives Kubernetes

Sondes de vivacité (liveness) et de préparation (readiness) natives de Kubernetes prêtes à l'emploi. L'API s'auto-rapporte en permanence sur l'état de fonctionnement de la base de données SQL, du cache Redis et des dépendances externes. Si un nœud tombe en panne, l'orchestrateur le retire instantanément de la rotation de l'équilibreur de charge.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Alertes Basées sur des Seuils

Les tableaux de bord visuels ne signifient rien si personne ne les regarde. Configurez des seuils de référence stricts—par exemple, si les erreurs 500 augmentent de manière fulgurante ou si le processeur de la base de données dépasse 80 %—et déclenchez automatiquement les protocoles de réponse aux incidents via Slack ou PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Conseil Exécutif : Implémentez le traçage distribué pour suivre le parcours d'une seule requête utilisateur de manière transparente à travers tous les microservices déployés.

---

## See Also

- [Architecture de Résilience Défensive](../../commercial-docs/24-technical)
- [Benchmarks de Performances](../../commercial-docs/24-technical)

