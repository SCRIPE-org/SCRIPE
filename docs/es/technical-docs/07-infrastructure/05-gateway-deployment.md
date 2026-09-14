# Gateway y Despliegue (Deployment)

Proxy inverso YARP de alto nivel, sistema adaptativo de módulos y puestas a producción en IIS o Kestrel.

Cubre cómo las piezas compiladas del Monolito Modular convergen y cómo se despliegan en el mundo real.

## Gateway API con YARP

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

## Sistema de Módulos (Runtime)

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

## Modos de Operación y Despliegue

| Modo Monolítico | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME is empty (all modules in one process) |  MODULE_NAME=Identity/Auth is a composed server role, not a pure microservice |
| ✅ Single database connection string |  Per-module database |
| ✅ No YARP gateway needed |  YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) |  Independent scaling per module |
| ✅ Shared appsettings.json |  Per-service configuration |
| ✅ In-process mediator/domain event handlers |  True distributed service-to-service flow is fully supported via the RabbitMQ event bus and MassTransit |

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

- [Inyección de Dependencias (DI)](../../technical-docs/02-architecture)
- [Arquitectura del Backend](../../technical-docs/02-architecture)
- [Patrones de Resiliencia](../../technical-docs/07-infrastructure)

