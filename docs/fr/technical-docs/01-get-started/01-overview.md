# Vue d'ensemble

Introduction à l'architecture, aux capacités et à la stack technologique de la plateforme Enterprise SCRIPE.

SCRIPE est une plateforme d'entreprise prête pour la production, construite avec une architecture de Monolithe Modulaire. Elle fournit tout ce dont vous avez besoin pour créer des applications métiers évolutives : authentification, autorisation, architecture multi-locataire (multi-tenancy), journaux d'audit, événements en temps réel et un panneau d'administration complet, prêts à l'emploi. La plateforme s'exécute comme un binaire unique qui peut être déployé en tant que monolithe ou décomposé en microservices sans modification du code.

### layers Monolithe Modulaire

Modules isolés avec des frontières claires : développez, testez et déployez indépendamment. Même binaire, déploiement flexible.

### zap CQRS + SCRIPE mediator

Séparation des Commandes/Requêtes avec un pipeline à 4 comportements : validation, feature gating (contrôle des fonctionnalités), mise en cache et surveillance des performances.

### shield Sécurité d'Entreprise

Moteur unifié de contrôle d'accès basé sur les politiques (PBAC) réunissant RBAC, GBAC et ABAC. Inclut la 2FA, des restrictions au niveau des champs, la limitation de débit (rate limiting), la gestion des sessions et des pistes d'audit immuables.

### users Multi-locataire (Multi-Tenancy)

Isolation des locataires (tenants) au niveau des lignes avec les filtres de requêtes globaux d'EF Core. Paramètres par locataire, branding personnalisé et portée des données.

### database Base de données flexible

Basculez entre SQL Server, PostgreSQL ou Oracle. Exécutez tous les modules dans une seule base de données partagée (mode Single) ou attribuez à chaque module sa propre base de données (mode Multi) — contrôlé par une seule option de configuration.

### rocket Déploiement Flexible

Déployez en tant que monolithe, microservices ou hybride via une seule variable d'environnement MODULE_NAME.

### key SSO d'Entreprise et Fournisseur d'Identité

Fournisseur d'identité OIDC/OAuth2 natif permettant une véritable authentification unique sur l'ensemble de votre écosystème. Agissez comme un IDP principal (comme Keycloak) gérant de manière transparente les applications clientes externes.

## Topologie de l'Architecture

SCRIPE fonctionne selon trois modes de déploiement entièrement contrôlés par une seule variable d'environnement. Le même binaire compilé peut s'exécuter en tant que monolithe (tous les modules), microservice (un seul module) ou passerelle API (proxy YARP).

**System Architecture**

```mermaid
graph TD
    client(["Client (Next.js 16)"])
    gateway(["API Gateway (YARP)"])
    host["Host Layer — Program.cs"]
    middleware{{"10 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 3 Behaviors"])
    domain(["Domain Layer — 15 Entities"])
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## Modes de Déploiement

La variable d'environnement MODULE_NAME détermine quels modules se chargent au démarrage. Lorsqu'elle est vide, tous les modules s'enregistrent (mode monolithe). Lorsqu'elle contient un nom de module, seul ce module est chargé (mode microservice). Lorsqu'elle est définie sur 'Gateway', le proxy inverse YARP est activé.

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway role | YARP proxy only, no business controllers | Edge routing when ServiceDiscovery is configured |
| MODULE_NAME=Identity | Composite server role | Identity + Entitlements services, Auth/signup controllers | Auth and self-service signup host |
| MODULE_NAME=Entitlements | Server role | Entitlements services and controllers | Platform billing and feature control |
| MODULE_NAME=Compliance | Server role | Compliance services and controllers | Compliance API host |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// MODULE_NAME is resolved as a server role.
// Identity/Auth roles intentionally load Identity + Entitlements for signup.
// Gateway loads no business modules and only maps YARP when ServiceDiscovery exists.
```

## Stack Technologique

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | AstraFlow mediator | 12+ | Command/Query separation |
| Validation | FluentValidation | 11+ | Request validation pipeline |
| ORM | Entity Framework Core | 10 | Multi-database O/R mapping |
| Caching | IMemoryCache + Redis | — | L1/L2 cache layers |
| Real-time | SignalR | 10 | WebSocket hubs for live data |
| Background Jobs | Hangfire | 1.8+ | Recurring and fire-and-forget jobs |
| Frontend Framework | Next.js | 16 (App Router) | Server/Client hybrid rendering |
| UI Library | Shadcn/ui + Radix | — | Accessible component primitives |
| State Management | TanStack Query + Zustand | v5 / v5 | Server state + client state |
| Styling | Tailwind CSS + CSS Modules | 4 | Utility-first with scoped styles |
| Localization | Custom LanguageProvider | — | 7-language RTL/LTR support |

## Ordre d'Enregistrement des Services

L'ordre d'enregistrement des services dans Program.cs a une importance architecturale capitale. Modifier cet ordre peut provoquer des erreurs d'exécution. L'infrastructure de base doit être enregistrée avant les modules, et SCRIPE mediator a besoin que les marqueurs d'assemblage des modules soient collectés en premier.

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddScripeObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | AstraFlow mediator + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> NE modifiez PAS l'ordre des enregistrements de services dans Program.cs. AddCoreInfrastructure doit précéder les modules (ils dépendent de ICurrentUser), et AddCoreApplication doit suivre les modules (SCRIPE mediator a besoin de leurs assemblages).

## Profils d'Environnement

| Environment | Config File | Features |
| --- | --- | --- |
| Development | [appsettings.Development.json] | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle | [appsettings.Oracle.example.json] | Oracle provider configuration |
| PostgreSQL | [appsettings.PostgreSQL.example.json] | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: SCRIPE_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> Seules les variables d'environnement commençant par SCRIPE_ sont chargées. Par exemple, SCRIPE_ConnectionStrings__DefaultConnection remplace la chaîne de connexion. Les doubles traits de soulignement (__) représentent l'imbrication dans la configuration JSON.

---

## See Also

- [Prérequis](../../technical-docs/01-get-started)
- [Démarrage Rapide](../../technical-docs/01-get-started)
- [Vue d'ensemble de l'Architecture](../../technical-docs/02-architecture)

