# NEXORA Deployment & Operations Guide

> Production deployment, monitoring, scaling, and operational procedures.

---

## Deployment Options

### 1. Docker Compose (Single Server)

```bash
# Start all services
nexora docker up

# Start specific services
nexora docker up redis rabbitmq

# Build images
nexora docker build

# View logs
nexora docker logs -f
```

### 2. Kubernetes (Helm Charts)

```bash
# Install
helm install nexora ./helm/nexora \
  --namespace nexora \
  --create-namespace \
  -f helm/nexora/values.yaml

# Upgrade
helm upgrade nexora ./helm/nexora \
  --namespace nexora \
  -f helm/nexora/values.yaml

# Multi-region overlay
helm install nexora ./helm/nexora \
  --namespace nexora \
  -f helm/nexora/values.yaml \
  -f helm/nexora/values-multiregion.yaml
```

### 3. Cloud Platforms

| Platform | Method | Guide |
|----------|--------|-------|
| AWS EKS | Helm + ALB Ingress | See `docs/multi-region-blueprint.md` |
| Azure AKS | Helm + AGIC | Same Helm chart, Azure-specific values |
| GCP GKE | Helm + GCE Ingress | Same Helm chart, GCP-specific values |
| Render | Docker Compose | Direct deploy from Dockerfile |

---

## Environment Configuration

### Required Environment Variables

```bash
# Database
DATABASE__PROVIDER=SqlServer|Oracle|PostgreSql
DATABASE__CONNECTIONSTRING=Server=...

# JWT (MUST change per deployment)
JWT__SECRET=your-256-bit-secret
JWT__ISSUER=nexora

# ID Encryption (MUST change per deployment)
IDENCRYPTION__KEY=your-aes-key

# Redis
REDIS__CONNECTIONSTRING=localhost:6379
REDIS__ENABLED=true

# Frontend
NEXT_PUBLIC_API_URL=https://api.nexora.io
```

### Validation

```bash
# Validate all environment variables
nexora env validate

# Generate secrets
nexora secrets generate --apply
```

---

## Health Checks

| Endpoint | Purpose | Expected |
|----------|---------|----------|
| `GET /health` | Liveness | 200 if process alive |
| `GET /health/ready` | Readiness | 200 if DB + Redis healthy |
| `GET /metrics` | Prometheus | Scrape endpoint |

### Kubernetes Probes

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 5001
  initialDelaySeconds: 10
  periodSeconds: 30

readinessProbe:
  httpGet:
    path: /health/ready
    port: 5001
  initialDelaySeconds: 5
  periodSeconds: 10
```

---

## Monitoring Stack

### Observability Components

```
┌─────────────┐     ┌──────────┐     ┌─────────┐
│ NEXORA API  │────▶│ OTel     │────▶│ Grafana  │
│ (traces,    │     │ Collector│     │ Dashboard│
│  metrics,   │     └──────────┘     └─────────┘
│  logs)      │            │
└─────────────┘            ▼
                    ┌──────────┐
                    │Prometheus│
                    │ (metrics)│
                    └──────────┘
```

### Key Metrics

| Metric | Description | Alert Threshold |
|--------|-------------|----------------|
| `nexora_http_requests_total` | Request count | >1000/min per pod |
| `nexora_http_request_duration_seconds` | Latency | P99 > 2s |
| `nexora_active_signalr_connections` | WebSocket connections | >500 per pod |
| `nexora_db_query_duration_seconds` | DB latency | P95 > 500ms |
| `nexora_cache_hit_ratio` | Redis cache efficiency | <80% |

### Grafana Dashboards

Import the pre-built dashboards:
1. Platform Overview — Request rate, error rate, latency
2. Database Performance — Query duration, connection pool
3. Security Events — Login attempts, anomalies, geo-blocks
4. Business Metrics — Active tenants, subscriptions, API usage

---

## Scaling

### Horizontal Pod Autoscaler

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

### Database Scaling

| Strategy | When to Use |
|----------|-------------|
| Read Replicas | Read-heavy workloads |
| Connection Pooling | Many short-lived connections |
| Sharding (Multi-DB mode) | Per-module isolation |
| Vertical Scaling | Quick fix for growth |

---

## Backup & Recovery

### Database Backups

```bash
# Backup all module databases
nexora db backup --all

# Backup specific module
nexora db backup -m Identity -o ./backups

# Automated daily backups (cron)
0 2 * * * nexora db backup --all -o /backups/$(date +%Y%m%d)
```

### Recovery Procedures

1. **Point-in-Time Recovery**: Restore from database backup
2. **Migration Rollback**: `nexora db remove-migration -m <Module>`
3. **Full Reset**: `nexora db reset -m <Module> --confirm` (destructive)

---

## Runbook

### Common Operations

| Operation | Command |
|-----------|---------|
| Deploy update | `helm upgrade nexora ./helm/nexora` |
| Scale up | `kubectl scale deployment nexora-backend --replicas=5` |
| Check health | `nexora health --ready` |
| View logs | `nexora logs backend --level Error` |
| Clear cache | `redis-cli FLUSHDB` (careful!) |
| Run migrations | `nexora db update --all` |
| Restart pods | `kubectl rollout restart deployment nexora-backend` |

### Incident Response

1. **Detect**: Health check failure or metric alert
2. **Triage**: Check logs (`nexora logs backend --level Error`)
3. **Isolate**: Scale down affected service
4. **Fix**: Apply hotfix or rollback
5. **Verify**: Health check + smoke test
6. **Document**: Post-mortem in incident tracker

---

## Zero-Downtime Deployment

1. Rolling update strategy (default in Helm chart)
2. Database migrations run before pod rollout
3. Health checks gate traffic to new pods
4. PodDisruptionBudget ensures minimum availability
5. Rollback: `helm rollback nexora <revision>`
