# NEXORA ERP Platform — Commercial Documentation

> Enterprise-grade modular monolith platform for multi-tenant business operations.

---

## Quick Facts

| Attribute | Detail |
|-----------|--------|
| **Platform Type** | Modular Monolith ERP |
| **Backend** | .NET 8.0 (C# 12) — ASP.NET Core, Entity Framework Core 8 |
| **Frontend** | Next.js 15 (React 19, TypeScript 5) |
| **Databases** | SQL Server, Oracle, PostgreSQL (feature parity) |
| **Authentication** | JWT + OTP (TOTP/Email) with refresh token rotation |
| **Multi-Tenancy** | Full data isolation with hierarchical tenant trees |
| **Localization** | English + Arabic (RTL), extensible to any language |
| **Deployment** | Docker, IIS, Kubernetes — Monolith, Gateway, or Microservice mode |
| **API** | RESTful with API versioning, ~119 endpoints across 18 controllers |
| **Real-Time** | SignalR WebSocket hubs for notifications and audit streaming |
| **Storage** | Local, Azure Blob, AWS S3, MinIO — unified API |
| **Observability** | OpenTelemetry tracing, structured JSON logging, health probes |

---

## Documentation Sections

### [01 — Executive Summary](01-executive-summary/01-executive-summary.md)
Platform positioning, competitive advantages, and target industries.

### [02 — Platform Overview](02-platform-overview/01-architecture-overview.md)
Architecture, deployment modes, technology stack, and module catalog.

### [03 — Security](03-security/01-security-overview.md)
8-layer security architecture, authentication/authorization, and data protection.

### [04 — Enterprise Features](04-enterprise-features/01-multi-tenancy.md)
Multi-tenancy, audit trails, real-time capabilities, localization, and analytics.

### [05 — Technical Specifications](05-technical/01-performance-scalability.md)
Performance benchmarks, database support, storage, resilience, and observability.

### [06 — Integration](06-integration/01-rest-api-reference.md)
REST API reference, webhooks, email templates, and deployment options.

---

## Why NEXORA?

```
┌─────────────────────────────────────────────────────┐
│              Traditional ERPs                        │
│  ❌ Vendor lock-in to single database                │
│  ❌ Monolithic — can't scale individual features     │
│  ❌ Months to deploy                                 │
│  ❌ Separate codebase per deployment model           │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│              NEXORA ERP Platform                     │
│  ✅ Switch database with one config line             │
│  ✅ Modular — deploy as monolith or microservices    │
│  ✅ Docker deployment in minutes                     │
│  ✅ Single codebase → all deployment modes           │
└─────────────────────────────────────────────────────┘
```

---

## Target Audience

| Role | Key Interests | Relevant Sections |
|------|--------------|-------------------|
| **CTO / VP Engineering** | Architecture, scalability, cost | 01, 02, 05 |
| **CISO / Security Lead** | Compliance, data protection | 03 |
| **IT Director** | Deployment, integration, infrastructure | 02, 05, 06 |
| **Product Manager** | Features, multi-tenancy, localization | 04 |
| **Solutions Architect** | API design, database support, patterns | 02, 05, 06 |
