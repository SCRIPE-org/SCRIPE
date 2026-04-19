---
title: "Gateway & Deployment"
description: "YARP reverse proxy gateway, module system, IIS deployment, and Kestrel configuration."
category: "infrastructure"
order: 5
last_updated: "2026-02-20"
lang: "en"
slug: "infrastructure/gateway-deployment"
health_score: 65
health_grade: "Good"
---

# Gateway & Deployment

YARP reverse proxy gateway, module system, IIS deployment, and Kestrel configuration.

NEXORA uses YARP (Yet Another Reverse Proxy) as an API gateway that routes requests to backend modules. The MODULE_NAME environment variable controls which modules are active, enabling monolith, microservice, or hybrid deployment.

## YARP Gateway

YARP routes incoming API requests to the appropriate backend module based on URL path prefix matching. The gateway handles SSL termination, request buffering, and load balancing.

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

## Module System

The MODULE_NAME environment variable determines which backend modules are loaded at startup. Setting it to 'all' loads all modules as a monolith. Setting it to a specific module name (e.g., 'identity') loads only that module for microservice deployment.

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

## Deployment Modes

| Monolith Mode | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) | ➖ MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string | ➖ Per-module database |
| ✅ No YARP gateway needed | ➖ YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) | ➖ Independent scaling per module |
| ✅ Shared appsettings.json | ➖ Per-service configuration |
| ✅ Direct method calls between modules | ➖ HTTP/gRPC between services |

## IIS Deployment

### Step 1: [infrastructure.gatewayDeployment.iisStep1]

Run dotnet publish to create the deployment package with all dependencies.

### Step 2: [infrastructure.gatewayDeployment.iisStep2]

Create an IIS website pointing to the publish output directory.

### Step 3: [infrastructure.gatewayDeployment.iisStep3]

Configure MODULE_NAME and connection strings in the IIS application settings.

### Step 4: [infrastructure.gatewayDeployment.iisStep4]

Set the application pool to 'No Managed Code' for ASP.NET Core out-of-process hosting.

## Kestrel Configuration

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
> Each module instance listens on a different port in microservices mode. The YARP gateway routes to the correct port based on the module name.

---

## See Also

- [Dependency Injection](../../technical-docs/02-architecture)
- [Backend Architecture](../../technical-docs/02-architecture)
- [Resilience Patterns](../../technical-docs/07-infrastructure)

