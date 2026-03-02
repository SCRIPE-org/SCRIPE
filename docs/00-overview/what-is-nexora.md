# What is NEXORA?

NEXORA is an **enterprise-grade multi-tenant SaaS platform** built on Clean Architecture principles. It provides a complete foundation for building modular, scalable business applications with built-in identity management, subscription/entitlements, and multi-tenancy.

## Core Capabilities

| Capability | Description |
|-----------|-------------|
| **Multi-Tenancy** | Hierarchical tenant tree with materialized paths, unlimited depth, BFS cascade operations |
| **Identity & Access** | JWT authentication, RBAC with ABAC extensions, permission caching, 2FA, user groups |
| **Entitlements** | Edition-based feature gating, subscription lifecycle, trial management, pooled quotas |
| **Communication** | Email templates, webhook system, real-time notifications via SignalR |
| **Media** | Multi-backend file storage (local, S3, Azure Blob), upload/download with streaming |

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────┐
│                    Host (API Gateway)                     │
├─────────────────────────────────────────────────────────┤
│   Identity   │  Entitlements  │  Communication  │ Media  │
│   Module     │  Module        │  Module         │ Module │
├─────────────────────────────────────────────────────────┤
│                   Core (Shared Kernel)                    │
│  Contracts · Events · DI · Caching · Network · Locales   │
└─────────────────────────────────────────────────────────┘
```

Each module is a fully isolated bounded context with its own:
- Domain entities and interfaces
- Application commands/queries (CQRS via MediatR)
- Infrastructure (repositories, services, background jobs)
- Database context and migrations

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Backend | .NET 8, ASP.NET Core, MediatR, EF Core |
| Frontend | Next.js 15, TypeScript, TanStack Query, Zustand |
| Database | SQL Server, PostgreSQL, Oracle (multi-DB) |
| Caching | IMemoryCache (L1) + Redis (L2) hybrid |
| Real-time | SignalR |
| CLI | Node.js (`nexora` CLI tool) |

## Module Boundary Rules

Modules are **isolated islands**. They communicate only through:
1. **Core contracts** (shared interfaces in `Core.Application`)
2. **Domain events** (MediatR `INotification`)
3. **URL navigation** (frontend cross-module linking)

Modules **never** import from each other directly. If code must be shared, it goes into `Core/`.

## Getting Started

- [Architecture Overview](./architecture-overview.md) — How the system is structured
- [Module Index](./module-index.md) — All available modules and their capabilities
- See also: [docs/01-architecture/](../01-architecture/) for deep-dive architecture docs
