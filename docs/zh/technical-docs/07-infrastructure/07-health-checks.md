# 健康检查与 K8s 探针

企业级健康端点，用于 Kubernetes 存活、就绪和启动探针，包含5项独立检查。

NEXORA 提供5个企业级健康端点，专为 Kubernetes 编排、负载均衡器集成和运维监控而设计。每个端点验证特定的基础设施依赖关系，并返回结构化的 JSON 响应。

## 健康端点架构

**Health Check Endpoint Architecture**

```mermaid
graph LR
    lb(["Load Balancer / K8s"])
    live(["/health/live"])
    %% live: Always 200
    startup(["/health/startup"])
    %% startup: DB migration + seed
    ready{{"/health/ready"}}
    %% ready: DB + Redis + Modules
    health["/health"]
    %% health: All checks (auth)
    deep["/health/deep"]
    %% deep: Full diagnostic (auth)
    lb --> live
    lb --> startup
    lb --> ready
    lb --> health
    lb --> deep
```

## 健康端点

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## 独立健康检查

每项检查验证特定的基础设施依赖关系。检查并行运行以最小化延迟。失败的检查返回详细的错误信息，但不会泄露敏感的连接字符串。故障状态可按检查配置——数据库和启动故障返回 Unhealthy，而 Redis、SMTP 和存储返回 Degraded。

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## 健康检查注册

健康检查在 HealthCheckExtensions.cs 中集中注册，并带有明确的标签和故障状态。标签决定哪个端点包含每个检查。

<!-- HealthCheckExtensions.cs — Check Registration -->
```csharp
services.AddHealthChecks()
    // Database (primary dependency — Unhealthy = kill pod)
    .AddCheck<DatabaseHealthCheck>("database",
        HealthStatus.Unhealthy,
        tags: ["db", "ready", "startup", "deep"])
    // Redis (conditional — Degraded = keep pod, use fallback)
    .AddCheck<RedisHealthCheck>("redis",
        HealthStatus.Degraded,
        tags: ["cache", "ready", "deep"])
    // SMTP (email sending)
    .AddCheck<SmtpHealthCheck>("smtp",
        HealthStatus.Degraded,
        tags: ["smtp", "deep"])
    // Blob Storage (file uploads)
    .AddCheck<StorageHealthCheck>("storage",
        HealthStatus.Degraded,
        tags: ["storage", "deep"])
    // Startup (DB migrated + seed data present)
    .AddCheck<StartupHealthCheck>("startup",
        HealthStatus.Unhealthy,
        tags: ["startup"])
    // Module Health (monolith: in-process / microservice: HTTP)
    .AddCheck<ModuleHealthCheck>("modules",
        HealthStatus.Degraded,
        tags: ["modules", "ready", "deep"]);
```

## Kubernetes 探针配置

NEXORA 的健康端点直接映射到 Kubernetes 探针类型。启动探针在首次部署时允许最多5分钟（30次失败 × 10秒间隔）用于数据库迁移。

<!-- Kubernetes Deployment — Health Probes -->
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexora-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: nexora
          image: nexora-api:latest
          ports:
            - containerPort: 5001
          # STARTUP: Allow up to 5 minutes for DB migration on first deploy
          startupProbe:
            httpGet:
              path: /health/startup
              port: 5001
            failureThreshold: 30    # 30 × 10s = 5 minutes max
            periodSeconds: 10
          # LIVENESS: Is the process alive? If not, K8s kills the pod
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5001
            initialDelaySeconds: 5
            periodSeconds: 15
            timeoutSeconds: 3
            failureThreshold: 3
          # READINESS: Can this pod handle traffic? If not, remove from LB
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5001
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
```

## Docker Compose 健康检查

对于 Docker Compose 部署，在服务定义中配置健康检查。使用 /health/live 进行基本存活检查，/health/ready 进行就绪检查。设置 start_period 以让数据库迁移有时间完成。

<!-- docker-compose.yml — Health Check Configuration -->
```yaml
services:
  nexora-api:
    image: nexora-api:latest
    ports:
      - "5001:5001"
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/live || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 60s    # Wait for DB migration before checking
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  # Monolith mode: single service with all modules
  # Microservice mode: one service per module with MODULE_NAME env var
  nexora-identity:
    image: nexora-api:latest
    environment:
      - MODULE_NAME=Identity
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/ready || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
```

## 响应格式

NEXORA 根据端点支持两种响应格式。公共探针端点返回最小化 JSON。认证端点返回详细响应，包括每项检查的持续时间、标签、负载数据和异常详情。

<!-- Minimal Response — /health/live, /health/startup, /health/ready -->
```json
{
  "status": "Healthy",
  "duration": 23.4567,
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": null
    },
    {
      "name": "redis",
      "status": "Healthy",
      "description": "Redis not configured (using in-memory cache)"
    }
  ]
}
```

<!-- Detailed Response — /health, /health/deep (authenticated) -->
```json
{
  "status": "Healthy",
  "duration_ms": 45.789,
  "timestamp": "2026-04-06T21:00:00Z",
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": "SQL Server connected",
      "duration_ms": 12.34,
      "tags": ["db", "ready", "startup", "deep"],
      "data": null,
      "exception": null
    },
    {
      "name": "smtp",
      "status": "Degraded",
      "description": "SMTP server unreachable",
      "duration_ms": 5000.0,
      "tags": ["smtp", "deep"],
      "data": { "host": "smtp.example.com", "port": "587" },
      "exception": {
        "type": "SocketException",
        "message": "Connection refused"
      }
    }
  ]
}
```

## 环境专属指南

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> 对于 IIS 部署：配置 Application Request Routing (ARR) 健康探针使用 /health/ready 作为检查 URL。对于 Azure App Service：配置健康检查路径 = /health/ready。

---

## See Also

- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [网关与部署 (Gateway & Deployment)](../../technical-docs/07-infrastructure)
- [可观测性与监控](../../technical-docs/07-infrastructure)

