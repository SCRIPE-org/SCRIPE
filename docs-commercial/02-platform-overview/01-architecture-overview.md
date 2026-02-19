# Architecture Overview

## Platform Architecture

NEXORA is built on a **modular monolith** architecture — the modern successor to traditional monoliths and distributed microservices.

### What is a Modular Monolith?

A modular monolith combines the simplicity of a single deployment with the isolation and independence of microservices:

| Aspect | Traditional Monolith | Modular Monolith (NEXORA) | Microservices |
|--------|---------------------|--------------------------|---------------|
| Deployment | Single unit | Single unit OR multiple | Multiple units |
| Module coupling | Tight | Loose (isolated) | Independent |
| Communication | Direct calls | Events + shared kernel | Network calls |
| Complexity | Low | Medium | High |
| Team scalability | Limited | Good | Excellent |

### Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Backend API** | ASP.NET Core | 8.0 |
| **ORM** | Entity Framework Core | 8.0 |
| **CQRS** | MediatR | 12.0 |
| **Real-time** | SignalR | 8.0 |
| **Frontend** | Next.js | 14.x |
| **UI Framework** | React + Shadcn/ui | 18.x |
| **State Management** | TanStack Query + Zustand | v5 + v4 |

### Deployment Modes

NEXORA supports three deployment modes from a single codebase:

1. **Monolith Mode** — All modules in one process (default)
2. **Gateway Mode** — API gateway routing to module instances
3. **Microservice Mode** — Each module as an independent service

Switching between modes requires no code changes — only an environment variable change.
