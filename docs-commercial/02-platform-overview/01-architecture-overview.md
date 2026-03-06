# Architecture Overview

> NEXORA is built as a **modular monolith** — combining the simplicity of monolithic deployment with the scalability promise of microservices.

---

## What Is a Modular Monolith?

```mermaid
graph TB
    subgraph "Traditional Monolith"
        TM[Single tangled codebase<br/>No boundaries<br/>Cannot split later]
    end
    
    subgraph "Microservices"
        MS1[Service A] -.->|HTTP| MS2[Service B]
        MS2 -.->|Events| MS3[Service C]
        MS1 -.->|HTTP| MS3
    end
    
    subgraph "Modular Monolith (NEXORA)"
        MM1[Identity Module]
        MM2[HR Module]
        MM3[Inventory Module]
        CORE[Shared Core]
        MM1 --> CORE
        MM2 --> CORE
        MM3 --> CORE
    end
    
    style TM fill:#f55,color:#fff
    style CORE fill:#4a9,color:#fff
```

| Approach | Deployment | Scalability | Complexity | Cost |
|----------|-----------|-------------|-----------|------|
| Traditional Monolith | Simple | Limited | Low (initially) | Low |
| Microservices | Complex (K8s, mesh) | Individual services | Very high | High |
| **Modular Monolith** | **Simple → Complex** | **Module-level** | **Moderate** | **Scales with need** |

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────┐
│  Presentation Layer (Next.js 15)                     │
│  MVVM pattern: Views → ViewModels → Repositories     │
├─────────────────────────────────────────────────────┤
│  API Layer (ASP.NET Core 8)                          │
│  18 Controllers → MediatR → NEXORA Handlers            │
├─────────────────────────────────────────────────────┤
│  Application Layer                                    │
│  Commands, Queries, Validators, Pipeline Behaviors    │
├─────────────────────────────────────────────────────┤
│  Domain Layer                                         │
│  Entities, Value Objects, Domain Events, Specs        │
├─────────────────────────────────────────────────────┤
│  Infrastructure Layer                                 │
│  EF Core, Caching, Email, Storage, Webhooks           │
├─────────────────────────────────────────────────────┤
│  Cross-Cutting Concerns                               │
│  Security, Audit, Logging, Localization               │
└─────────────────────────────────────────────────────┘
```

---

## Module Isolation

Modules **cannot** import from each other — enforced at compile time via TypeScript path mapping (frontend) and project references (.NET backend):

| Allowed | Forbidden |
|---------|-----------|
| `@core/*` (shared infrastructure) | `@modules/other-module/*` |
| Own module files | Cross-module entity references |
| External packages | Direct database queries to other modules |

Cross-module communication happens only through:
- **Domain Events** — Async, decoupled (via event bus)
- **URL Navigation** — Frontend routes to other modules
- **Shared IDs** — Store foreign module's ID, not the entity

---

## Deployment Modes

### Mode 1: Monolith (Default)

```
Single Process → Single Database
All modules loaded in one ASP.NET Core application
```
**Best for**: Development, small-to-medium deployments, single-server hosting.

### Mode 2: Gateway

```
Ocelot API Gateway → Module A (process) + Module B (process)
Shared or separate databases
```
**Best for**: When specific modules need independent scaling.

### Mode 3: Microservice

```
Kubernetes → Service Mesh → Independent services
Each module = own container, own database, own scaling
```
**Best for**: Large enterprise, independent team ownership per module.

**The key insight**: You don't choose a deployment mode at architecture time. You choose it at deploy time. The code remains identical.
