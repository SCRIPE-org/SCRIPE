---
title: "Overview"
description: "Introduction to the NEXORA Enterprise Platform  architecture, capabilities, and technology stack."
category: "get-started"
order: 1
last_updated: "2026-02-19"
---

# Overview

Introduction to the NEXORA Enterprise Platform  architecture, capabilities, and technology stack.

NEXORA is a production-ready enterprise platform built with a Modular Monolith architecture. It provides everything you need to build scalable business applications  authentication, authorization, multi-tenancy, audit logging, real-time events, and a comprehensive admin panel  all out of the box. The platform runs as a single binary that can be deployed as a monolith or decomposed into microservices without code changes.

### 🔑 Modular Monolith
Isolated modules with clean boundaries  develop, test, and deploy independently. Same binary, flexible deployment.

### 🔑 CQRS + MediatR
Command/Query separation with a 4-behavior pipeline: validation, feature gating, caching, and performance monitoring.

### 🔑 Enterprise Security
Unified Policy-Based Access Control (PBAC) engine uniting Role-Based (RBAC), Group-Based (GBAC), and Attribute-Based (ABAC) Access Control. Includes 2FA, Field-Level Restrictions, Rate Limiting, Session Management, and immutable Audit Trails.

### 🔑 Multi-Tenancy
Row-level tenant isolation with EF Core global query filters. Per-tenant settings, branding, and data scoping.

### 🔑 Flexible Database
Switch between SQL Server, PostgreSQL, or Oracle. Run all modules in a single shared database (Single mode) or give each module its own database (Multi mode) — controlled by a single config toggle.

### 🔑 Flexible Deployment
Deploy as monolith, microservices, or hybrid via a single MODULE_NAME environment variable.

### 🔑 Enterprise SSO & Identity Provider
Native OIDC/OAuth2 Identity Provider enabling true Single Sign-On across your ecosystem. Act as a primary IDP (like Keycloak) managing external client applications seamlessly.

## Architecture Topology

NEXORA operates in three deployment modes controlled entirely by a single environment variable. The same compiled binary can run as a monolith (all modules), a microservice (single module), or an API gateway (YARP proxy).

**Flow Description:**

- Client (Next.js 16) ➔ API Gateway (YARP)
- API Gateway (YARP) ➔ Host Layer — Program.cs
- Host Layer — Program.cs ➔ 10 Middleware Pipeline
- 10 Middleware Pipeline ➔ 18 REST Controllers
- 18 REST Controllers ➔ MediatR CQRS + 3 Behaviors
- MediatR CQRS + 3 Behaviors ➔ Domain Layer — 15 Entities
- Domain Layer — 15 Entities ➔ Infrastructure — Multi-DB + Cache

```mermaid
graph TD
    client["Client (Next.js 16)"]
    gateway["API Gateway (YARP)"]
    host["Host Layer — Program.cs"]
    middleware["10 Middleware Pipeline"]
    controllers["18 REST Controllers"]
    cqrs["MediatR CQRS + 3 Behaviors"]
    domain["Domain Layer — 15 Entities"]
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## Deployment Modes

The MODULE_NAME environment variable determines which modules load at startup. When empty, all modules register (monolith mode). When set to a module name, only that module loads (microservice mode). When set to 'Gateway', YARP reverse proxy activates.

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway | YARP proxy only, no modules | Microservice router |
| MODULE_NAME=Identity | Microservice | Identity module only | Independent scaling |
| MODULE_NAME=Inventory | Microservice | Inventory module only | Independent scaling |
| MODULE_NAME=Orders | Microservice | Orders module only | Independent scaling |

<!-- Program.cs — Deployment Detection -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// Gate each module behind a simple check:
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    mediatRAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}
```

## Technology Stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | MediatR | 12+ | Command/Query separation |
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

## Service Registration Order

The order of service registration in Program.cs is architecturally significant. Changing the order can cause runtime failures. Core infrastructure must register before modules, and MediatR needs module assembly markers collected first.

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddNexoraObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | MediatR + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> Do NOT reorder the service registrations in Program.cs. AddCoreInfrastructure must come before modules (they depend on ICurrentUser), and AddCoreApplication must come after modules (MediatR needs their assemblies).

## Environment Profiles

| Environment | Config File | Features |
| --- | --- | --- |
| Development | appsettings.Development.json | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle | appsettings.Oracle.example.json | Oracle provider configuration |
| PostgreSQL | appsettings.PostgreSQL.example.json | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: NEXORA_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> Only environment variables starting with NEXORA_ are loaded. For example, NEXORA_ConnectionStrings__DefaultConnection overrides the connection string. Double underscores (__) represent nesting in JSON config.

