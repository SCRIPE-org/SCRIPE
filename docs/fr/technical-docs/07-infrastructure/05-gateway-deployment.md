# Passerelle et Déploiement (Gateway & Deployment)

Passerelle inverse YARP, système de modules paramétrable et mise en production sous IIS ou Kestrel.

Explication de la façon dont le Monolithe Modulaire est réparti sur les serveurs physiques et exposé au monde extérieur.

## Passerelle YARP (API Gateway)

Agit comme un pare-feu et un routeur qui transmet de manière intelligente la requête API au bon sous-module.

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

## Système de Modules

La variable MODULE_NAME allège la charge de RAM en indiquant au binaire de ne charger en mémoire que le code de son microservice attribué.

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

## Modes de Déploiement

| Mode Monolithe | [infrastructure.gatewayDeployment.microserviceTitle] |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) | ➖ MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string | ➖ Per-module database |
| ✅ No YARP gateway needed | ➖ YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) | ➖ Independent scaling per module |
| ✅ Shared appsettings.json | ➖ Per-service configuration |
| ✅ Direct method calls between modules | ➖ HTTP/gRPC between services |

## Déploiement sous IIS (Windows Server)

### Step 1: [infrastructure.gatewayDeployment.iisStep1]

Générez la distribution finale via la commande dotnet publish.

### Step 2: [infrastructure.gatewayDeployment.iisStep2]

Faire pointer le répertoire physique vers le dossier compilé.

### Step 3: [infrastructure.gatewayDeployment.iisStep3]

Renseigner la chaîne de connexion SQL au niveau du serveur.

### Step 4: [infrastructure.gatewayDeployment.iisStep4]

Sélectionnez impérativement 'No Managed Code' pour permettre le fonctionnement optimal de l'Out-of-Process de .NET Core.

## Configuration sous Kestrel (Linux)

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
> Sous le mode Microservices, chaque sous-réseau utilise une écoute de port dédiée pour l'acheminement des requêtes réseau.

---

## See Also

- [Injection de Dépendances (DI)](../../technical-docs/02-architecture)
- [Architecture du Backend](../../technical-docs/02-architecture)
- [Modèles de Résilience](../../technical-docs/07-infrastructure)

