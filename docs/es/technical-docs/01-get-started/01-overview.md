# Visión General

Introducción a la arquitectura, capacidades y stack tecnológico de la Plataforma Enterprise SCRIPE.

SCRIPE es una plataforma enterprise lista para producción, construida con una arquitectura de Monolito Modular. Proporciona todo lo necesario para crear aplicaciones de negocio escalables: autenticación, autorización, multitenencia (multi-tenancy), registros de auditoría, eventos en tiempo real y un panel de administración completo, todo listo para usar. La plataforma se ejecuta como un binario único que puede desplegarse como un monolito o descomponerse en microservicios sin cambiar el código.

### layers Monolito Modular

Módulos aislados con límites claros: desarrolla, prueba y despliega de forma independiente. Mismo binario, despliegue flexible.

### zap CQRS + SCRIPE mediator

Separación de Comandos/Consultas con un pipeline de 4 comportamientos: validación, feature gating (control de funciones), caché y monitoreo de rendimiento.

### shield Seguridad Enterprise

Motor unificado de Control de Acceso Basado en Políticas (PBAC) que une RBAC, GBAC y ABAC. Incluye 2FA, restricciones a nivel de campo, limitación de tasa (rate limiting), gestión de sesiones y pistas de auditoría inmutables.

### users Multitenencia (Multi-Tenancy)

Aislamiento de inquilinos (tenants) a nivel de fila con filtros de consulta globales de EF Core. Configuraciones por inquilino, personalización de marca y alcance de datos.

### database Base de Datos Flexible

Cambie entre SQL Server, PostgreSQL u Oracle. Ejecute todos los módulos en una sola base de datos compartida (modo Single) o asigne a cada módulo su propia base de datos (modo Multi) — controlado por una única opción de configuración.

### rocket Despliegue Flexible

Despliega como monolito, microservicios o híbrido a través de una única variable de entorno MODULE_NAME.

### key SSO Empresarial y Proveedor de Identidad

Proveedor de identidad nativo OIDC/OAuth2 que permite un verdadero inicio de sesión único en todo su ecosistema. Actúe como un IDP primario (como Keycloak) gestionando aplicaciones cliente externas sin problemas.

## Topología de Arquitectura

SCRIPE opera en tres modos de despliegue controlados completamente por una sola variable de entorno. El mismo binario compilado puede ejecutarse como un monolito (todos los módulos), un microservicio (un solo módulo) o un API gateway (proxy YARP).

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

## Modos de Despliegue

La variable de entorno MODULE_NAME determina qué módulos se cargan al inicio. Cuando está vacía, se registran todos los módulos (modo monolito). Cuando se establece un nombre de módulo, solo se carga ese módulo (modo microservicio). Cuando se establece en 'Gateway', se activa el proxy inverso YARP.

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

## Stack Tecnológico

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

## Orden de Registro de Servicios

El orden del registro de servicios en Program.cs es arquitectónicamente significativo. Alterar el orden puede causar fallos en tiempo de ejecución. La infraestructura central debe registrarse antes que los módulos, y SCRIPE mediator necesita que se recopilen primero los marcadores de ensamblado de los módulos.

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
> NO reordene los registros de servicios en Program.cs. AddCoreInfrastructure debe ir antes que los módulos (dependen de ICurrentUser), y AddCoreApplication debe ir después de los módulos (SCRIPE mediator necesita sus ensamblados).

## Perfiles de Entorno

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
> Solo se cargan las variables de entorno que comienzan con SCRIPE_. Por ejemplo, SCRIPE_ConnectionStrings__DefaultConnection anula la cadena de conexión. Los guiones bajos dobles (__) representan anidamiento en la configuración JSON.

---

## See Also

- [Requisitos Previos](../../technical-docs/01-get-started)
- [Inicio Rápido](../../technical-docs/01-get-started)
- [Visión General de la Arquitectura](../../technical-docs/02-architecture)

