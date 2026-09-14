# Übersicht

Einführung in die Architektur, Funktionen und den Technologie-Stack der SCRIPE Enterprise Plattform.

SCRIPE ist eine produktionsbereite Enterprise-Plattform, die mit einer modularen Monolith-Architektur entwickelt wurde. Sie bietet alles, was Sie zum Erstellen skalierbarer Geschäftsanwendungen benötigen: Authentifizierung, Autorisierung, Mandantenfähigkeit (Multi-Tenancy), Audit-Protokollierung, Echtzeitereignisse und ein umfassendes Admin-Panel – alles sofort einsatzbereit. Die Plattform läuft als einzelne Binärdatei, die als Monolith bereitgestellt oder ohne Codeänderungen in Microservices zerlegt werden kann.

### layers Modularer Monolith

Isolierte Module mit klaren Grenzen – unabhängig entwickeln, testen und bereitstellen. Gleiche Binärdatei, flexibles Deployment.

### zap CQRS + SCRIPE mediator

Trennung von Befehlen und Abfragen mit einer 4-stufigen Pipeline: Validierung, Feature-Gating, Caching und Leistungsüberwachung.

### shield Enterprise-Sicherheit

Einheitliche richtlinienbasierte Zugriffskontrolle (PBAC), die RBAC, GBAC und ABAC vereint. Inklusive 2FA, Einschränkungen auf Feldebene, Rate Limiting, Sitzungsmanagement und unveränderlichen Audit-Trails.

### users Mandantenfähigkeit

Mandantenisolierung auf Zeilenebene mit globalen Abfragefiltern von EF Core. Mandantenspezifische Einstellungen, Branding und Datenbereiche.

### database Flexible Datenbank

Wechseln Sie zwischen SQL Server, PostgreSQL oder Oracle. Betreiben Sie alle Module in einer gemeinsamen Datenbank (Single-Modus) oder geben Sie jedem Modul eine eigene Datenbank (Multi-Modus) — gesteuert über eine einzige Konfigurationsoption.

### rocket Flexibles Deployment

Bereitstellung als Monolith, Microservices oder Hybrid über eine einzige Umgebungsvariable (MODULE_NAME).

### key Enterprise SSO & Identity Provider

Nativer OIDC/OAuth2 Identity Provider für echtes Single Sign-On in Ihrem gesamten Ökosystem. Agieren Sie als primärer IDP (wie Keycloak), der externe Client-Anwendungen nahtlos verwaltet.

## Architektur-Topologie

SCRIPE arbeitet in drei Deployment-Modi, die vollständig durch eine einzige Umgebungsvariable gesteuert werden. Dieselbe kompilierte Binärdatei kann als Monolith (alle Module), als Microservice (einzelnes Modul) oder als API-Gateway (YARP-Proxy) ausgeführt werden.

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

## Deployment-Modi

Die Umgebungsvariable MODULE_NAME bestimmt, welche Module beim Start geladen werden. Wenn sie leer ist, werden alle Module registriert (Monolith-Modus). Wenn ein Modulname angegeben ist, wird nur dieses Modul geladen (Microservice-Modus). Wenn sie auf 'Gateway' gesetzt ist, wird der YARP-Reverse-Proxy aktiviert.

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

## Technologie-Stack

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

## Reihenfolge der Service-Registrierung

Die Reihenfolge der Service-Registrierung in der Program.cs ist architektonisch von Bedeutung. Eine Änderung der Reihenfolge kann zu Laufzeitfehlern führen. Die Kerninfrastruktur muss vor den Modulen registriert werden, und SCRIPE mediator benötigt zuerst die Assembly-Marker der Module.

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
> Ändern Sie NICHT die Reihenfolge der Service-Registrierungen in der Program.cs. AddCoreInfrastructure muss vor den Modulen stehen (sie hängen von ICurrentUser ab) und AddCoreApplication muss nach den Modulen stehen (SCRIPE mediator benötigt deren Assemblies).

## Umgebungsprofile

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
> Es werden nur Umgebungsvariablen geladen, die mit SCRIPE_ beginnen. Beispielsweise überschreibt SCRIPE_ConnectionStrings__DefaultConnection den Connection String. Doppelte Unterstriche (__) repräsentieren Verschachtelungen in der JSON-Konfiguration.

---

## See Also

- [Voraussetzungen](../../technical-docs/01-get-started)
- [Schnellstart](../../technical-docs/01-get-started)
- [Architektur-Übersicht](../../technical-docs/02-architecture)

