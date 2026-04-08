# NEXORA Multi-Region Deployment Blueprint

## Architecture Overview

NEXORA supports multi-region deployment for low-latency global access and disaster recovery.

```
┌────────────────────────────────────────────────────────────────────┐
│                        GLOBAL LOAD BALANCER                       │
│                   (AWS Route53 / Azure Traffic Manager)            │
│              Latency-based routing → nearest healthy region        │
└────────────────────────┬───────────────────────┬───────────────────┘
                         │                       │
              ┌──────────▼──────────┐ ┌──────────▼──────────┐
              │   REGION: US-EAST   │ │   REGION: EU-WEST   │
              │                     │ │                     │
              │  ┌───────────────┐  │ │  ┌───────────────┐  │
              │  │   Frontend    │  │ │  │   Frontend    │  │
              │  │   (Next.js)   │  │ │  │   (Next.js)   │  │
              │  └───────┬───────┘  │ │  └───────┬───────┘  │
              │  ┌───────▼───────┐  │ │  ┌───────▼───────┐  │
              │  │   API Gateway │  │ │  │   API Gateway │  │
              │  └───────┬───────┘  │ │  └───────┬───────┘  │
              │  ┌───────▼───────┐  │ │  ┌───────▼───────┐  │
              │  │   Backend     │  │ │  │   Backend     │  │
              │  │   (3 pods)    │  │ │  │   (3 pods)    │  │
              │  └───────┬───────┘  │ │  └───────┬───────┘  │
              │  ┌───────▼───────┐  │ │  ┌───────▼───────┐  │
              │  │  PostgreSQL   │  │ │  │  PostgreSQL   │  │
              │  │  (PRIMARY)    │◀─┼─┼─▶│  (REPLICA)    │  │
              │  └───────────────┘  │ │  └───────────────┘  │
              │  ┌───────────────┐  │ │  ┌───────────────┐  │
              │  │ Redis Sentinel│◀─┼─┼─▶│ Redis Sentinel│  │
              │  └───────────────┘  │ │  └───────────────┘  │
              │  ┌───────────────┐  │ │  ┌───────────────┐  │
              │  │   RabbitMQ    │◀─┼─┼─▶│   RabbitMQ    │  │
              │  │   (Cluster)   │  │ │  │   (Cluster)   │  │
              │  └───────────────┘  │ │  └───────────────┘  │
              └─────────────────────┘ └─────────────────────┘
```

## Deployment Topology

| Component | Primary Region | Secondary Region(s) |
|-----------|---------------|---------------------|
| **Frontend** | Active | Active (CDN-cached) |
| **API Backend** | Active (R/W) | Active (Read), Passive (Write queued) |
| **Database** | Primary (R/W) | Read Replica (async) |
| **Redis** | Sentinel Master | Sentinel Replica |
| **RabbitMQ** | Cluster Member | Federated Cluster |
| **File Storage** | S3/Blob Primary | Cross-region replication |

## Data Consistency Model

### Write Path
1. All writes go to the **primary region** database
2. Secondary regions queue writes via **RabbitMQ federation** → forwarded to primary
3. Primary acknowledges → replicates async to read replicas

### Read Path
1. Reads served from **local read replica** (eventual consistency, ~100ms lag)
2. Strong consistency reads (e.g., login, payment) → routed to primary

### Cache Strategy
- Redis Sentinel per region with **pub/sub invalidation** across regions
- Cache keys include region prefix: `{region}:{entityType}:{tenantId}:{id}`
- Write-through invalidation published to all regions via RabbitMQ

## Failover Strategy

### Automatic Failover (RTO: ~30s)
1. Health check failure detected by Global LB
2. Traffic redirected to healthy region
3. If primary DB fails: promote read replica to primary
4. RabbitMQ consumers in secondary region activate write path

### Manual Failover (for planned maintenance)
```bash
# 1. Enable maintenance mode
kubectl set env deployment/nexora-backend MAINTENANCE_MODE=true -n nexora

# 2. Drain connections (wait for in-flight requests)
kubectl rollout restart deployment/nexora-backend -n nexora

# 3. Switch DNS to secondary region
# (via Route53 / Traffic Manager console)

# 4. Promote secondary PostgreSQL replica
kubectl exec -it nexora-postgresql-0 -- pg_ctl promote
```

## GDPR / Data Residency

| Tenant Region | Data Location | Processing Location |
|--------------|---------------|---------------------|
| EU tenants | EU-WEST cluster | EU-WEST only |
| US tenants | US-EAST cluster | US-EAST only |
| Global tenants | Primary region | Any region |

### Data Residency Configuration
```json
{
  "MultiRegion": {
    "DataResidency": {
      "EU": { "Database": "eu-west-db", "Storage": "eu-west-s3" },
      "US": { "Database": "us-east-db", "Storage": "us-east-s3" }
    }
  }
}
```

## Helm Deployment Commands

### Deploy Primary Region
```bash
helm install nexora ./helm/nexora \
  -f helm/nexora/values.yaml \
  -f helm/nexora/values-multiregion.yaml \
  --set global.region=us-east-1 \
  --set backend.env.MultiRegion__CurrentRegion=us-east-1 \
  --set backend.env.MultiRegion__PrimaryRegion=us-east-1 \
  -n nexora --create-namespace
```

### Deploy Secondary Region
```bash
helm install nexora ./helm/nexora \
  -f helm/nexora/values.yaml \
  -f helm/nexora/values-multiregion.yaml \
  --set global.region=eu-west-1 \
  --set backend.env.MultiRegion__CurrentRegion=eu-west-1 \
  --set backend.env.MultiRegion__PrimaryRegion=us-east-1 \
  --set backend.env.MultiRegion__ReadReplicaMode=true \
  --set postgresql.architecture=standalone \
  -n nexora --create-namespace
```

## Monitoring & Observability

| Metric | Alert Threshold | Action |
|--------|----------------|--------|
| Cross-region replication lag | > 5 seconds | Warning → investigate network |
| Cross-region replication lag | > 30 seconds | Critical → failover check |
| Region health check failures | 3 consecutive | Auto-failover triggered |
| Write queue depth (secondary) | > 1000 | Scale backend pods |
| Redis cache hit ratio | < 80% | Check cache invalidation |

## Cost Optimization

- Use **spot/preemptible** instances for read-only backend pods
- Scale secondary region to minimum during off-peak hours
- Use **reserved instances** for database and Redis in primary region
- CDN caches static frontend assets — reduces compute in all regions
