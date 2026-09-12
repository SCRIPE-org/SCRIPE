# Comprobaciones de Salud y Probes K8s

Endpoints de salud empresariales para probes de liveness, readiness y startup de Kubernetes con 5 comprobaciones individuales.

SCRIPE proporciona 5 endpoints de salud empresariales diseñados para la orquestación de Kubernetes, integración con balanceadores de carga y monitoreo operacional. Cada endpoint valida dependencias de infraestructura específicas y devuelve respuestas JSON estructuradas.

## Arquitectura de Endpoints de Salud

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

## Endpoints de Salud

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## Comprobaciones Individuales

Cada verificación valida una dependencia de infraestructura específica. Las verificaciones se ejecutan en paralelo para una latencia mínima. Las verificaciones fallidas devuelven información detallada del error sin filtrar cadenas de conexión sensibles. El estado de fallo es configurable por verificación — fallos de Base de Datos y Startup devuelven Unhealthy, mientras que Redis, SMTP y Storage devuelven Degraded.

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## Registro de Verificaciones de Salud

Las verificaciones de salud se registran centralmente en HealthCheckExtensions.cs con etiquetas explícitas y estados de fallo. Las etiquetas determinan qué endpoint incluye cada verificación.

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

## Configuración de Sondas de Kubernetes

Los endpoints de salud de SCRIPE se corresponden directamente con los tipos de sondas de Kubernetes. La sonda de inicio permite hasta 5 minutos (30 fallos × 10s intervalo) para la migración de base de datos en el primer despliegue.

<!-- Kubernetes Deployment — Health Probes -->
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: scripe-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: scripe
          image: scripe-api:latest
          ports:
            - containerPort: 5035
          # STARTUP: Allow up to 5 minutes for DB migration on first deploy
          startupProbe:
            httpGet:
              path: /health/startup
              port: 5035
            failureThreshold: 30    # 30 × 10s = 5 minutes max
            periodSeconds: 10
          # LIVENESS: Is the process alive? If not, K8s kills the pod
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5035
            initialDelaySeconds: 5
            periodSeconds: 15
            timeoutSeconds: 3
            failureThreshold: 3
          # READINESS: Can this pod handle traffic? If not, remove from LB
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5035
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
```

## Verificación de Salud Docker Compose

Para despliegues Docker Compose, configure verificaciones de salud en la definición del servicio. Use /health/live para liveness básico y /health/ready para readiness. Establezca start_period para permitir tiempo para migraciones de base de datos.

<!-- docker-compose.yml — Health Check Configuration -->
```yaml
services:
  scripe-api:
    image: scripe-api:latest
    ports:
      - "5035:5035"
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5035/health/live || exit 1"]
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
  scripe-identity:
    image: scripe-api:latest
    environment:
      - MODULE_NAME=Identity
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5035/health/ready || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
```

## Formato de Respuesta

SCRIPE soporta dos formatos de respuesta según el endpoint. Los endpoints de sonda públicos devuelven JSON mínimo. Los endpoints autenticados devuelven respuesta detallada con duraciones, etiquetas, datos de carga y detalles de excepciones.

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

## Guía Específica por Entorno

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> Para despliegues IIS: configure la sonda de salud Application Request Routing (ARR) con /health/ready como URL de verificación. Para Azure App Service: configure la ruta de verificación de salud = /health/ready.

---

## See Also

- [Patrones de Resiliencia](../../technical-docs/07-infrastructure)
- [Gateway y Despliegue (Deployment)](../../technical-docs/07-infrastructure)
- [Observabilidad y Monitoreo](../../technical-docs/07-infrastructure)

