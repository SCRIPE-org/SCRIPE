# Gateway y Despliegue (Deployment)

Proxy inverso YARP de alto nivel, sistema adaptativo de módulos y puestas a producción en IIS o Kestrel.

Cubre cómo las piezas compiladas del Monolito Modular convergen y cómo se despliegan en el mundo real.

## Gateway API con YARP

El portero de la API que dirige todo el tráfico y resuelve en qué instancia reside el módulo, terminando los certificados SSL.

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

## Sistema de Módulos (Runtime)

El núcleo que en base a un string (MODULE_NAME) determina si debe correr pesado o liviano en la RAM.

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

## Modos de Operación y Despliegue

| Modo Monolítico | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) | ➖ MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string | ➖ Per-module database |
| ✅ No YARP gateway needed | ➖ YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) | ➖ Independent scaling per module |
| ✅ Shared appsettings.json | ➖ Per-service configuration |
| ✅ Direct method calls between modules | ➖ HTTP/gRPC between services |

## Despliegue a Producción (IIS / Windows Server)

### Step 1: [infrastructure.gatewayDeployment.iisStep1]

Correr el dotnet publish con la configuración final en Release.

### Step 2: [infrastructure.gatewayDeployment.iisStep2]

El sitio se asocia a la carpeta compilada de salida.

### Step 3: [infrastructure.gatewayDeployment.iisStep3]

Inyectar la conexión SQL dentro del servidor para la aplicación ASP.NET.

### Step 4: [infrastructure.gatewayDeployment.iisStep4]

Obligatorio fijarlo a 'No Managed Code' usando el módulo Out-of-process de Core.

## Configuración en Kestrel (Linux/Docker)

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
> El enrutamiento sabe direccionar los puertos del local host dinámicamente entre el Proxy y el servicio que los arranca.

---

## See Also

- [Inyección de Dependencias (DI)](../../technical-docs/02-architecture)
- [Arquitectura del Backend](../../technical-docs/02-architecture)
- [Patrones de Resiliencia](../../technical-docs/07-infrastructure)

