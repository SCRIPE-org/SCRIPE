# Deployment Modes

> Three deployment modes from one codebase — switch with a single configuration change.

---

## Mode Comparison

| Aspect | Monolith | Gateway | Microservice |
|--------|---------|---------|-------------|
| **Processes** | 1 | N (1 per module group) | N (1 per module) |
| **Database** | Shared | Shared or split | Independent per service |
| **Scaling** | Vertical (bigger server) | Per-module group | Per-module |
| **Latency** | In-process (fastest) | HTTP between modules | HTTP + service mesh |
| **DevOps** | Minimal | Moderate (API gateway) | Full K8s + monitoring |
| **Cost** | Lowest | Medium | Highest |
| **Team Size** | 1-5 developers | 5-15 developers | 15+ developers |
| **Switching** | Config change | Config + gateway setup | Config + K8s manifests |

---

## Monolith Mode (Default)

```mermaid
graph TB
    CLIENT[Browser / Mobile] --> APP[Single ASP.NET Core Process]
    APP --> DB[(Single Database)]
    
    subgraph APP
        IDENTITY[Identity Module]
        HR[HR Module]
        INV[Inventory Module]
        CORE[Shared Core]
    end
```

```json
{ "DeploymentMode": "Monolith" }
```

**Advantages**:
- Zero DevOps overhead — single process, single database
- In-process calling — no network latency between modules
- Simple debugging — single debugger session
- Single deployment artifact — one Docker image

**Use When**: Starting out, small teams, development, on-premise deployments.

---

## Gateway Mode

```mermaid
graph TB
    CLIENT[Browser / Mobile] --> GW[Ocelot API Gateway]
    GW --> SVC1[Identity Service]
    GW --> SVC2[HR Service]
    GW --> SVC3[Inventory Service]
    
    SVC1 --> DB1[(Identity DB)]
    SVC2 --> DB2[(HR DB)]
    SVC3 --> DB3[(Inventory DB)]
```

```json
{ "DeploymentMode": "Gateway" }
```

**Advantages**:
- Scale bottleneck modules independently
- Isolate module failures — HR crash doesn't affect Identity
- Split databases for compliance (e.g., PII in separate DB)
- Single entry point for clients (gateway handles routing)

**Use When**: Growing team, need module-level scaling, compliance requirements.

---

## Microservice Mode

```mermaid
graph TB
    CLIENT[Browser / Mobile] --> LB[Load Balancer]
    LB --> GW[API Gateway / Ingress]
    GW --> SVC1[Identity Service<br/>3 replicas]
    GW --> SVC2[HR Service<br/>2 replicas]
    GW --> SVC3[Inventory Service<br/>5 replicas]
    
    SVC1 --> DB1[(Identity DB)]
    SVC2 --> DB2[(HR DB)]
    SVC3 --> DB3[(Inventory DB)]
    
    SVC1 -.->|Events| BUS[Event Bus<br/>RabbitMQ / Azure SB]
    SVC2 -.->|Events| BUS
    SVC3 -.->|Events| BUS
```

```json
{ "DeploymentMode": "Microservice" }
```

**Advantages**:
- Full independent scaling per module
- Independent deployment — update HR without touching Identity
- Technology freedom — each service could use different languages (future)
- Fault isolation — circuit breakers prevent cascade failures

**Use When**: Large enterprise, independent module teams, high-scale requirements.

---

## Migration Path

```
Day 1: Monolith (1 server, 1 DB)
    ↓  Business grows, Identity module bottlenecks
Day 100: Gateway (Identity scaled to 3 instances)
    ↓  Each team owns their module
Day 365: Microservice (full K8s, independent pipelines)
```

No code changes required at any step — only infrastructure and configuration changes.
