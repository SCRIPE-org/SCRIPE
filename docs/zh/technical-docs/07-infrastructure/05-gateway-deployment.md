# 网关与部署 (Gateway & Deployment)

YARP 反向代理、模块分离技术、IIS 部署以及 Linux Kestrel 启动指南。

NEXORA 面向生产环境的灵活部署之道。

## YARP API 网关

路由中心：负责流量分发、SSL 卸载以及针对微服务端口的代理与负载均衡。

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

## 模块控制系统

环境变量直接控制编译包是否只加载指定业务逻辑以降低内存。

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

## 多形态部署模式

| 单体模式 (Monolith) | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) | ➖ MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string | ➖ Per-module database |
| ✅ No YARP gateway needed | ➖ YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) | ➖ Independent scaling per module |
| ✅ Shared appsettings.json | ➖ Per-service configuration |
| ✅ Direct method calls between modules | ➖ HTTP/gRPC between services |

## IIS (Windows Server) 部署指南

### Step 1: [infrastructure.gatewayDeployment.iisStep1]

使用 dotnet publish 产生独立二进制运行库。

### Step 2: [infrastructure.gatewayDeployment.iisStep2]

设定物理目录。

### Step 3: [infrastructure.gatewayDeployment.iisStep3]

挂载 MODULE_NAME 及数据库账号。

### Step 4: [infrastructure.gatewayDeployment.iisStep4]

务必将应用池选择为 'No Managed Code'，交由 .NET Core Module 在独立进程执行。

## Kestrel 宿主服务配置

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
> 微服务运行时会在独立的端口唤醒，再由代理接管入口映射。

---

## See Also

- [依赖注入 (DI)](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)

