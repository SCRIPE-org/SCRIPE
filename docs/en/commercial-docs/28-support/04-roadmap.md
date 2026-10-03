# Engineering Roadmap

A transparent overview of our strategic architectural initiatives, upcoming feature modules, and engineering milestones.

SCRIPE is continuously evolving. Our engineering roadmap is public, predictable, and aggressively focused on eliminating boilerplate for massive enterprise development teams.

## The Current Epoch

| Capability / Module | Scope & Architectural Pattern | Release Status |
| --- | --- | --- |
| Clean Architecture Modular Monolith | Domain-Driven Design with strict in-process transaction boundaries | Production Ready (v1.0) |
| Multi-Tenancy & Data Isolation | Discriminator column and separate database per tenant strategies | Production Ready (v1.0) |
| Multi-Database Engine Support | PostgreSQL, SQL Server, and SQLite EF Core providers | Production Ready (v1.0) |
| Role-Based Access Control (RBAC) | Granular permissions, custom roles, and hierarchical inheritance | Production Ready (v1.0) |
| Full Internationalization (i18n) | 7 languages (EN, AR, DE, ES, FR, RU, ZH) with native RTL support | Production Ready (v1.0) |
| Audit Logging & Security Stream | Tamper-evident append-only event logging with export capabilities | Production Ready (v1.0) |
| Regulatory Compliance Engine | GDPR, CCPA, RoPA inventory, automated DSR, and consent tracking | Production Ready (v1.0) |
| Billing & Subscription Engine | Editions, tenant plans, user subscriptions, and invoicing | Production Ready (v1.0) |
| Dynamic Plugin System | Extensible sandbox iframe architecture with scoped token bridging | Production Ready (v1.0) |
| Automated Background Jobs | Provider-agnostic auto-discovery (Native, Hangfire, Quartz) | Production Ready (v1.0) |

## Active Engineering

| Initiative | Technical Scope | Target Milestone |
| --- | --- | --- |
| Distributed Message Broker Delivery | RabbitMQ and Kafka integrations replacing in-process event bus for microservices | Q3 2026 |
| Enterprise SSO & SCIM Directory Sync | Automated user and group provisioning via Okta, Azure AD, and Google Workspace | Q3 2026 |
| GraphQL Unified Schema Gateway | Federated GraphQL layer spanning all bounded context modules | Q4 2026 |

## The Next Horizon

| Horizon Initiative | Architectural Focus | Expected Delivery |
| --- | --- | --- |
| Active-Active Multi-Region Replication | Globally distributed masterless topologies with geo-routed tenancy | 2027 Horizon |
| AI-Powered Workflow Automation | LLM agents for automated DSR investigation and support ticket routing | 2027 Horizon |
| Native Mobile SDKs | React Native and Flutter wrappers for white-label tenant client apps | 2027 Horizon |
| Zero-Trust Service Mesh | mTLS and automated service-to-service identity verification via SPIFFE/SPIRE | 2027 Horizon |
| Event Sourcing Event Store Integration | High-throughput immutable ledger for complete state replayability | 2027 Horizon |
| Decentralized Credential Verification | W3C Verifiable Credentials support for coach and staff identity proofs | 2027 Horizon |

## Predictable Release Cadence

| Cadence Tier | Scope of Changes | Frequency |
| --- | --- | --- |
| Patch Releases (x.y.Z) | Bug fixes, security updates, minor UI improvements, and doc patches | Weekly / As Needed |
| Minor Releases (x.Y.0) | New modules, non-breaking features, and platform capabilities | Monthly |
| Major Releases (X.0.0) | Architectural evolutions, framework upgrades, and schema transitions | Annual |

## The Long-Term Architectural Vision

We don't chase trends. Our roadmap focuses exclusively on compounding the ROI of our enterprise partners by automating architectural complexity and expanding the catalog of pre-built business domains.

### zap Gen-AI Module Generation

Generate entire full-stack bounded contexts merely by describing the domain in natural language.

### globe Active-Active Multi-Region

Natively supported architectures for globally distributed, masterless database topologies.

### layers Dynamic Plugin Architecture

Load pre-compiled C# DLLs and React components at runtime without restarting the host process.

> [!TIP]
> Got a critical requirement? Enterprise License holders determine our backlog priorities. Reach out to the architecture team.

---

## See Also

- [FAQ](../../commercial-docs/28-support)
- [Why Choose SCRIPE?](../../commercial-docs/20-why-scripe)

