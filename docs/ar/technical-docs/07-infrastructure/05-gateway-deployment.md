# البوابة والنشر (Gateway & Deployment)

البوابة العكسية لـ YARP وتحديثات الوحدات للنشر على الخوادم.

مرونة في التشغيل تضمن نشر سهل في IIS وغيرها كخدمات منفصلة أو مدمجة.

## بوابة YARP

توجه الطلبات بسلاسة نحو الواجهة المقصودة (Module).

**Gateway Architecture**

```mermaid
graph LR
    client(["Frontend / Mobile"])
    gateway(["YARP Gateway"])
    %% gateway: Reverse proxy + load balancing
    identity(["Identity Module"])
    %% identity: Auth, Users, Roles
    inventory{{"Inventory Module"}}
    %% inventory: (Future)
    hr["HR Module"]
    %% hr: (Future)
    client --> gateway
    gateway -->|"/api/v1/auth/*"| identity
    gateway -->|"/api/v1/inventory/*"| inventory
    gateway -->|"/api/v1/hr/*"| hr
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/api/v1/{**catch-all}" },
        "Transforms": [
          { "PathPattern": "/api/v1/{**catch-all}" }
        ]
      },
      "hangfire-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hangfire/{**catch-all}" }
      },
      "hubs-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hubs/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity": {
        "Destinations": {
          "primary": { "Address": "https://localhost:7001" },
          "secondary": { "Address": "https://localhost:7002" }
        },
        "LoadBalancingPolicy": "RoundRobin",
        "HealthCheck": {
          "Active": {
            "Enabled": true,
            "Interval": "00:00:30",
            "Timeout": "00:00:10",
            "Path": "/health"
          }
        }
      }
    }
  }
}
```

## نظام الوحدات للتشغيل

متغير MODULE_NAME يفصل بين تشغيل التطبيق كوحدة مدمجة أو منفصلة.

<!-- Conditional Module Loading via Environment Variable -->
<!-- highlight lines: 2, 4, 21, 22, 23, 24 -->
```csharp
// Program.cs — Module registration
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "all";

switch (moduleName.ToLower())
{
    case "identity":
        builder.Services.AddIdentityModule(configuration);
        break;
    case "inventory":
        builder.Services.AddInventoryModule(configuration);
        break;
    case "all":
    default:
        builder.Services.AddIdentityModule(configuration);
        builder.Services.AddInventoryModule(configuration);
        break;
}

// ModuleControllerFeatureProvider filters controllers per module
builder.Services.AddControllers()
    .ConfigureApplicationPartManager(manager =>
        manager.FeatureProviders.Add(
            new ModuleControllerFeatureProvider(moduleName)));
```

## أنماط النشر

| وضع Monolith (النظام المتجانس) | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) | ➖ MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string | ➖ Per-module database |
| ✅ No YARP gateway needed | ➖ YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) | ➖ Independent scaling per module |
| ✅ Shared appsettings.json | ➖ Per-service configuration |
| ✅ Direct method calls between modules | ➖ HTTP/gRPC between services |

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
          "Path": "/certs/nexora.pfx",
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
> تستمع كل واجهة إلى منفذ مخصص عبر البوابة.

---

## See Also

- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)

