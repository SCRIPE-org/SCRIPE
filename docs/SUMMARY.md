# Summary

## Getting Started
- [Documentation Index](README.md)

## Architecture
- [System Overview](01-architecture/01-system-overview.md)
- [Program.cs Anatomy](01-architecture/02-program-cs-anatomy.md)
- [Middleware Pipeline](01-architecture/03-middleware-pipeline.md)
- [Dependency Injection Map](01-architecture/04-dependency-injection-map.md)
- [Clean Architecture Layers](01-architecture/05-clean-architecture-layers.md)
- [Module System](01-architecture/06-module-system.md)
- [Configuration Hierarchy](01-architecture/07-configuration-hierarchy.md)
- [Kestrel Server Limits](01-architecture/08-kestrel-limits.md)
- [Response Compression](01-architecture/09-response-compression.md)

## Domain
- [Entity Hierarchy](02-domain/01-entity-hierarchy.md)
- [Primitives & Interfaces](02-domain/02-primitives.md)
- [Identity Entities](02-domain/03-identity-entities.md)
- [Specifications](02-domain/04-specifications.md)
- [Domain Events](02-domain/05-domain-events.md)
- [Enums & Constants](02-domain/06-enums-constants.md)

## Database
- [BaseDbContext Deep Dive](03-database/01-base-dbcontext-deep-dive.md)
- [Multi-Database Provider](03-database/02-multi-database-provider.md)
- [Identity DbContext](03-database/03-identity-dbcontext.md)
- [Migrations Strategy](03-database/04-migrations-strategy.md)
- [Seeding](03-database/05-seeding.md)
- [Unit of Work](03-database/06-unit-of-work.md)
- [Query Filters](03-database/07-query-filters.md)

## Security
- [Authentication Flow](04-security/01-authentication-flow.md)
- [Authorization System](04-security/02-authorization-system.md)
- [CSRF Protection](04-security/03-csrf-protection.md)
- [Replay Protection](04-security/04-replay-protection.md)
- [Field Projection](04-security/05-field-projection.md)
- [ID Encryption](04-security/06-id-encryption.md)
- [Security Headers](04-security/07-security-headers.md)
- [Rate Limiting](04-security/08-rate-limiting.md)
- [Compliance Guide](04-security/compliance-guide.md)
- [Security Configuration Guide](04-security/security-config-guide.md)

## Features
- [Multi-Tenancy](05-features/01-multi-tenancy.md)
- [Audit System](05-features/02-audit-system.md)
- [Notification System](05-features/03-notification-system.md)
- [Email System](05-features/04-email-system.md)
- [Webhook System](05-features/05-webhook-system.md)
- [Menu System](05-features/06-menu-system.md)
- [Recycle Bin](05-features/07-recycle-bin.md)
- [Role & Permission System](05-features/08-role-permission-system.md)
- [User Management](05-features/09-user-management.md)
- [File Upload System](05-features/10-file-upload-system.md)
- [Download & Export](05-features/11-download-export.md)
- [Message Templates](05-features/12-message-templates.md)
- [Feature Gating](05-features/13-feature-gating.md)
- [SSO & OAuth](05-features/14-sso-oauth.md)
- [Login Customizer Studio](05-features/15-login-customizer-studio.md)
- [System-Wide Global Defaults](05-features/16-system-wide-global-defaults.md)
- [Theme Marketplace](05-features/17-theme-marketplace.md)
- [Multi-Page Authentication Branding](05-features/18-multi-page-branding.md)
- [Login Page Builder](05-features/19-login-page-builder.md)
- [Dashboard Builder](05-features/20-dashboard-builder.md)
- [API Reference](05-features/api-reference.md)
- [Module Builder Guide](05-features/module-builder-guide.md)
- [Entitlements Module](05-features/21-entitlements-module.md)
- [Dashboard Builder M11](M11-dashboard-builder.md)

## Infrastructure
- [Outbox Pattern](06-infrastructure/01-outbox-pattern.md)
- [Distributed Locking](06-infrastructure/02-distributed-locking.md)
- [Event Bus](06-infrastructure/03-event-bus.md)
- [Caching](06-infrastructure/04-caching.md)
- [Blob Storage](06-infrastructure/05-blob-storage.md)
- [Resilience](06-infrastructure/06-resilience.md)
- [Saga Orchestrator](06-infrastructure/07-saga-orchestrator.md)
- [Background Jobs](06-infrastructure/08-background-jobs.md)
- [Observability](06-infrastructure/09-observability.md)
- [Localization](06-infrastructure/10-localization.md)
- [Payment Gateway](06-infrastructure/11-payment-gateway.md)

## Mediator (NEXORA)
- [Pipeline Behaviors](07-mediator/01-pipeline-behaviors.md)
- [Command & Query Patterns](07-mediator/02-command-query-patterns.md)
- [Domain Event Dispatch](07-mediator/03-domain-event-dispatch.md)

## API Layer
- [Controller Inventory](08-api/01-controller-inventory.md)
- [API Versioning](08-api/02-api-versioning.md)
- [Health Checks](08-api/03-health-checks.md)
- [CORS Configuration](08-api/04-cors-configuration.md)
- [Deployment & Operations Guide](09-deployment/deployment-ops-guide.md)
- [Multi-Region Blueprint](multi-region-blueprint.md)
- [Serialization](08-api/05-serialization.md)
- [ETag Caching](08-api/06-etag-caching.md)

## Frontend
- [Project Structure](09-frontend/01-project-structure.md)
- [CRUD System](09-frontend/02-crud-system.md)
- [Providers](09-frontend/03-providers.md)
- [State Management](09-frontend/04-state-management.md)
- [ViewModel Patterns](09-frontend/05-viewmodel-patterns.md)
- [Notification Frontend](09-frontend/06-notification-frontend.md)
- [Localization](09-frontend/07-localization.md)
- [Middleware & Layout](09-frontend/08-middleware-and-layout.md)
- [UI Components](09-frontend/09-ui-components.md)
- [System Modules](09-frontend/10-system-modules.md)

## CLI Tools
- [NEXORA CLI Tooling](06-infrastructure/nexora-cli.md)

## Developer Tools
- [NEXORA Studio](12-studio/01-studio-overview.md)
- [Studio Security Model](12-studio/02-studio-security.md)
- [Studio CLI Commands](12-studio/03-studio-commands.md)

## Production Servers
- [nexora start](13-production/01-start-command.md)
- [nexora build](13-production/02-build-command.md)
- [nexora dev](13-production/03-dev-command.md)

## Performance
- [Zero-Allocation Patterns](11-performance/01-zero-allocation.md)
- [Managed Code Guarantee](11-performance/02-managed-code-guarantee.md)
- [DateTime Discipline](11-performance/03-datetime-discipline.md)

