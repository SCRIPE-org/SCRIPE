# البوابة والنشر (Gateway & Deployment)

البوابة العكسية لـ YARP وتحديثات الوحدات للنشر على الخوادم.

مرونة في التشغيل تضمن نشر سهل في IIS وغيرها كخدمات منفصلة أو مدمجة.

## بوابة YARP

YARP is registered only when Architecture:Mode=Microservice, MODULE_NAME=Gateway, and ServiceDiscovery has services. Gateway exposes no business controllers; it proxies to configured backend roles.

**Gateway Architecture**

```mermaid
graph LR
    client(["Frontend / Mobile"])
    gateway(["YARP Gateway"])
    %% gateway: Reverse proxy + load balancing
    identity(["Identity Module"])
    %% identity: Auth, Users, Roles
    entitlements{{"Entitlements Role"}}
    %% entitlements: Platform billing + feature gating
    compliance(["Compliance Role"])
    %% compliance: Governance APIs
    client --> gateway
    gateway -->|"/api/v1/auth/*"| identity
    gateway -->|"/api/v1/entitlements/*"| entitlements
    gateway -->|"/api/v1/compliance/*"| compliance
```

<!-- appsettings.json - Gateway server role inputs -->
```json
{
  "Architecture": { "Mode": "Microservice" },
  "ServiceDiscovery": {
    "Services": {
      "Identity": "http://localhost:5001",
      "Entitlements": "http://localhost:5004",
      "Compliance": "http://localhost:5005",
      "Plugins": "http://localhost:5006",
      "Marketplace": "http://localhost:5007"
    }
  }
}
```

## نظام الوحدات للتشغيل

MODULE_NAME now represents a server role, not always a pure module. Empty MODULE_NAME loads the full modular monolith. Identity/Auth are composite roles that load Identity plus Entitlements for signup. Gateway loads no business modules.

<!-- ModuleRegistration.cs - server role loading -->
<!-- highlight lines: 1, 2, 5, 6, 7 -->
```csharp
var rawModuleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var moduleName = new DynamicModuleName(rawModuleName, builder.Configuration);
var isMonolith = string.IsNullOrEmpty(rawModuleName);

// Empty MODULE_NAME loads all modules.
// MODULE_NAME=Identity or Auth is a server role; it may load Identity + Entitlements services.
// MODULE_NAME=Gateway loads no business modules and is YARP-only.
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddIdentityModule(builder.Configuration, builder.Environment);
}

if (isMonolith || moduleName.Equals("Entitlements", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddEntitlementsModule(builder.Configuration);
}
```

## أنماط النشر

| وضع Monolith (النظام المتجانس) | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME is empty (all modules in one process) |  MODULE_NAME=Identity/Auth is a composed server role, not a pure microservice |
| ✅ Single database connection string |  Per-module database |
| ✅ No YARP gateway needed |  YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) |  Independent scaling per module |
| ✅ Shared appsettings.json |  Per-service configuration |
| ✅ In-process mediator/domain event handlers |  True distributed service-to-service flow is fully supported via the RabbitMQ event bus and MassTransit |

## النشر في IIS

### Step 1: [infrastructure.gatewayDeployment.iisStep1]

تشغيل أمر dotnet publish لنشر الملفات.

### Step 2: [infrastructure.gatewayDeployment.iisStep2]

تعيين مسار الملفات الصادرة.

### Step 3: [infrastructure.gatewayDeployment.iisStep3]

عبر متغيرات البيئة لـ MODULE_NAME والاتصال.

### Step 4: [infrastructure.gatewayDeployment.iisStep4]

استخدام No Managed Code للحصول على الأداء الأفضل.

## تكوين Kestrel

<!-- Kestrel Production Configuration -->
```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://0.0.0.0:7001",
        "Certificate": {
          "Path": "/certs/scripe.pfx",
          "Password": "cert-password"
        }
      },
      "Http": {
        "Url": "http://0.0.0.0:5001"
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 10485760,
      "RequestHeadersTimeout": "00:00:30"
    }
  }
}
```

> [!NOTE]
> Do not claim true microservices readiness until RabbitMQ/distributed event delivery replaces the current in-process fallback and startup tests prove the topology.

---

## See Also

- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)

