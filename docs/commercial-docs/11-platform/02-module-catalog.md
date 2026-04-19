---
title: "Enterprise Module Catalog"
description: "A comprehensive directory of the pre-built, production-ready enterprise bounded contexts included within the NEXORA platform."
category: "commercial-platform"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/module-catalog"
health_score: 60
health_grade: "Good"
---

# Enterprise Module Catalog

A comprehensive directory of the pre-built, production-ready enterprise bounded contexts included within the NEXORA platform.

NEXORA ships with a massive library of enterprise-grade, pre-tested bounded contexts. From day one, you possess the operational maturity of a 5-year-old SaaS application.

## The Core Foundation

The Foundation layer provides the absolute non-negotiables: the Identity Provider, multi-tenant resolution strategies, EF Core context abstractions, and the centralized MediatR dispatcher. It is the rock-solid bedrock upon which your entire application scales.

| commercial.moduleCatalog.tblCoreHeader1 | commercial.moduleCatalog.tblCoreHeader2 | commercial.moduleCatalog.tblCoreHeader3 |
| --- | --- | --- |
| commercial.moduleCatalog.tblCoreR1C1 | commercial.moduleCatalog.tblCoreR1C2 | commercial.moduleCatalog.tblCoreR1C3 |
| commercial.moduleCatalog.tblCoreR2C1 | commercial.moduleCatalog.tblCoreR2C2 | commercial.moduleCatalog.tblCoreR2C3 |
| commercial.moduleCatalog.tblCoreR3C1 | commercial.moduleCatalog.tblCoreR3C2 | commercial.moduleCatalog.tblCoreR3C3 |
| commercial.moduleCatalog.tblCoreR4C1 | commercial.moduleCatalog.tblCoreR4C2 | commercial.moduleCatalog.tblCoreR4C3 |
| commercial.moduleCatalog.tblCoreR5C1 | commercial.moduleCatalog.tblCoreR5C2 | commercial.moduleCatalog.tblCoreR5C3 |
| commercial.moduleCatalog.tblCoreR6C1 | commercial.moduleCatalog.tblCoreR6C2 | commercial.moduleCatalog.tblCoreR6C3 |
| commercial.moduleCatalog.tblCoreR7C1 | commercial.moduleCatalog.tblCoreR7C2 | commercial.moduleCatalog.tblCoreR7C3 |

## Communication & Webhooks

| commercial.moduleCatalog.tblCommHeader1 | commercial.moduleCatalog.tblCommHeader2 | commercial.moduleCatalog.tblCommHeader3 |
| --- | --- | --- |
| commercial.moduleCatalog.tblCommR1C1 | commercial.moduleCatalog.tblCommR1C2 | commercial.moduleCatalog.tblCommR1C3 |
| commercial.moduleCatalog.tblCommR2C1 | commercial.moduleCatalog.tblCommR2C2 | commercial.moduleCatalog.tblCommR2C3 |
| commercial.moduleCatalog.tblCommR3C1 | commercial.moduleCatalog.tblCommR3C2 | commercial.moduleCatalog.tblCommR3C3 |
| commercial.moduleCatalog.tblCommR4C1 | commercial.moduleCatalog.tblCommR4C2 | commercial.moduleCatalog.tblCommR4C3 |

## Data & Auditing

| commercial.moduleCatalog.tblDataHeader1 | commercial.moduleCatalog.tblDataHeader2 | commercial.moduleCatalog.tblDataHeader3 |
| --- | --- | --- |
| commercial.moduleCatalog.tblDataR1C1 | commercial.moduleCatalog.tblDataR1C2 | commercial.moduleCatalog.tblDataR1C3 |
| commercial.moduleCatalog.tblDataR2C1 | commercial.moduleCatalog.tblDataR2C2 | commercial.moduleCatalog.tblDataR2C3 |
| commercial.moduleCatalog.tblDataR3C1 | commercial.moduleCatalog.tblDataR3C2 | commercial.moduleCatalog.tblDataR3C3 |
| commercial.moduleCatalog.tblDataR4C1 | commercial.moduleCatalog.tblDataR4C2 | commercial.moduleCatalog.tblDataR4C3 |

## Accelerated Business Logic

NEXORA isn't an empty shell; it's a functioning enterprise ecosystem from day one. Use our existing business modules—such as User Management, Audit Logging, and Notifications—as immediate starting points, or clone them to rapidly build proprietary features.

> [!TIP]
> [commercial.moduleCatalog.dbAgnosticTip]

### users Identity & Access Management

Control granular role-based permissions, JWT lifetimes, and directory synchronizations.

### boxes Asset Tracking Module

Map complex hierarchical inventories and track state changes through strictly applied domain events.

### bar-chart Invoicing & Billing Engine

Generate PDF invoices, manage tax localities, and integrate with Stripe or custom payment gateways.

### building Headless CRM Module

Manage organizational hierarchies, client relationships, and custom attributes with a fully API-driven CRM architecture.

### briefcase Workflow & Project Module

Manage complex state machines and multi-step organizational approval workflows.

### book Proprietary Integration Module

A pristine sandbox utilizing the exact same Clean Architecture boundaries to house your unique industry logic.

## Cryptographic Module Isolation

Every module in the catalog is strictly isolated. The Notification module shares zero state with the User Management module. They communicate purely through asynchronous events, guaranteeing that a catastrophic failure in one domain never cascades to another.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with NEXORA CLI
nexora new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [Platform Architecture](../../commercial-docs/11-platform)
- [The Enterprise Technology Stack](../../commercial-docs/11-platform)

