# فحوصات الصحة ومسبارات Kubernetes

نقاط نهاية صحة مؤسسية لمسبارات الاستمرارية والجاهزية والبدء في Kubernetes مع 6 فحوصات مستقلة تغطي قاعدة البيانات وRedis وSMTP والتخزين والبدء وصحة الوحدات.

توفر SCRIPE 5 نقاط نهاية صحية مصممة لتنسيق Kubernetes وتكامل موازنات التحميل ومراقبة العمليات. تتحقق كل نقطة نهاية من تبعيات البنية التحتية المحددة وتُعيد استجابات JSON منظمة. يستخدم النظام بنية قائمة على العلامات حيث يتم تعليم كل فحص بعلامات محددة وتقوم نقاط النهاية بالتصفية حسب العلامات.

## بنية نقاط نهاية الصحة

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

## نقاط نهاية الصحة

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## فحوصات الصحة الفردية

يتحقق كل فحص من تبعية بنية تحتية محددة. تعمل الفحوصات بالتوازي لتقليل زمن الاستجابة. تُعيد الفحوصات الفاشلة معلومات خطأ مفصلة دون تسريب سلاسل الاتصال الحساسة. حالة الفشل قابلة للتكوين — فشل قاعدة البيانات والبدء يُعيد Unhealthy بينما Redis وSMTP والتخزين يُعيد Degraded.

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## تسجيل فحوصات الصحة

تُسجل فحوصات الصحة مركزيًا في HealthCheckExtensions.cs مع علامات صريحة وحالات فشل. تحدد العلامات أي نقطة نهاية تتضمن كل فحص. التصميم القائم على العلامات يعني أن إضافة فحص جديد يتطلب تغيير سطر واحد فقط.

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

## تكوين مسبارات Kubernetes

تتوافق نقاط نهاية الصحة مباشرة مع أنواع مسبارات Kubernetes. يسمح مسبار البدء بما يصل إلى 5 دقائق (30 فشل × 10 ثوانٍ) لترحيل قاعدة البيانات عند النشر الأول. مسبار الجاهزية يبوّب توجيه حركة المرور — إذا فشلت قاعدة البيانات أو Redis يزيل K8s الجراب من نقاط نهاية موازن التحميل.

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

## فحص صحة Docker Compose

لنشر Docker Compose، قم بتكوين فحوصات الصحة على تعريف الخدمة. استخدم /health/live للاستمرارية الأساسية و/health/ready للجاهزية. اضبط start_period للسماح بوقت لترحيل قاعدة البيانات. في وضع الخدمات المصغرة كل خدمة وحدة تحصل على فحص صحة خاص بها.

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

## تنسيق الاستجابة

تدعم SCRIPE تنسيقين للاستجابة حسب نقطة النهاية. نقاط النهاية العامة تُعيد JSON مختصر مع الحالة والمدة وأسماء الفحوصات. نقاط النهاية المصادق عليها تُعيد استجابة مفصلة تتضمن مدد كل فحص والعلامات وبيانات الحمولة وتفاصيل الاستثناءات.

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

## دليل خاص بالبيئة

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> لنشر IIS: قم بتكوين مسبار صحة Application Request Routing (ARR) لاستخدام /health/ready كعنوان فحص الصحة. لخدمة تطبيقات Azure: قم بتكوين ميزة فحص الصحة في الإعدادات العامة مع مسار /health/ready.

---

## See Also

- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [البوابة والنشر (Gateway & Deployment)](../../technical-docs/07-infrastructure)
- [المراقبة وقابلية الملاحظة](../../technical-docs/07-infrastructure)

