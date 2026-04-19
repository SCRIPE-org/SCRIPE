---
title: "Deployment Architectures"
description: "Three deployment topologies from a single codebase: Monolith, Distributed Gateway, and Independent Microservices."
category: "commercial-platform"
order: 4
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/deployment-modes"
health_score: 60
health_grade: "Good"
---

# Deployment Architectures

Three deployment topologies from a single codebase: Monolith, Distributed Gateway, and Independent Microservices.

NEXORA was engineered to solve the hardest problem in distributed systems: deciding when to split. Our architecture supports three deployment modes out-of-the-box from the exact same codebase, allowing you to start simple and scale infinitely without the cost of a massive refactor.

## Deployment Matrix

| commercial.deploymentModes.tblCompHeader1 | commercial.deploymentModes.tblCompHeader2 | commercial.deploymentModes.tblCompHeader3 | commercial.deploymentModes.tblCompHeader4 |
| --- | --- | --- | --- |
| commercial.deploymentModes.tblCompR1C1 | commercial.deploymentModes.tblCompR1C2 | commercial.deploymentModes.tblCompR1C3 | commercial.deploymentModes.tblCompR1C4 |
| commercial.deploymentModes.tblCompR2C1 | commercial.deploymentModes.tblCompR2C2 | commercial.deploymentModes.tblCompR2C3 | commercial.deploymentModes.tblCompR2C4 |
| commercial.deploymentModes.tblCompR3C1 | commercial.deploymentModes.tblCompR3C2 | commercial.deploymentModes.tblCompR3C3 | commercial.deploymentModes.tblCompR3C4 |
| commercial.deploymentModes.tblCompR4C1 | commercial.deploymentModes.tblCompR4C2 | commercial.deploymentModes.tblCompR4C3 | commercial.deploymentModes.tblCompR4C4 |
| commercial.deploymentModes.tblCompR5C1 | commercial.deploymentModes.tblCompR5C2 | commercial.deploymentModes.tblCompR5C3 | commercial.deploymentModes.tblCompR5C4 |
| commercial.deploymentModes.tblCompR6C1 | commercial.deploymentModes.tblCompR6C2 | commercial.deploymentModes.tblCompR6C3 | commercial.deploymentModes.tblCompR6C4 |
| commercial.deploymentModes.tblCompR7C1 | commercial.deploymentModes.tblCompR7C2 | commercial.deploymentModes.tblCompR7C3 | commercial.deploymentModes.tblCompR7C4 |

## The Modular Monolith

Start fast and reduce initial operational overhead. The entire NEXORA ecosystem—including all modules, the unified API, and the React frontend—compiles into a highly-optimized single deployment unit. Strict module isolation ensures the codebase remains immaculate even within a monolith.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    HR    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## Distributed Gateway

As your organization scales, the Gateway topology introduces Ocelot or YARP to decouple the frontend from backend services. This provides centralized SSL termination, unified rate limiting, and request routing without altering any internal module logic.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/hr       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   HR   │ │Inventory│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## Autonomous Microservices

When individual modules require distinct scaling profiles (e.g., the Messaging module handles millions of webhooks while the HR module sees low traffic), NEXORA allows you to deploy bounded contexts as fully autonomous microservices. Each microservice manages its own deployment pipeline and database.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   HR   │ │Inventory│ │ Finance │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## Frictionless Evolutionary Architecture

The transition between deployment modes is fluid. Moving from a monolith to microservices requires no logic rewrites—simply reconfigure DI containers, spin up a message broker (RabbitMQ/Kafka) using our pre-built abstractions, and deploy the modules to independent Docker containers.

### Step 1: 1. Bounded Context Creation

Define strict boundaries using Domain-Driven Design.

### Step 2: 2. Logical Isolation

Establish logical separation using internal APIs and interfaces.

### Step 3: 3. Asynchronous Decoupling

Move communication from in-memory function calls to asynchronous event buses.

### Step 4: 4. Physical Deployment

Deploy physical containers via Kubernetes or ECS orchestrators.

> [!WARNING]
> Architectural Guarantee

---

## See Also

- [Platform Architecture](../../commercial-docs/11-platform)
- [Infrastructure & System Requirements](../../commercial-docs/11-platform)

