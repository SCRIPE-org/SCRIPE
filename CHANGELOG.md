# Changelog

All notable changes to the SCRIPE platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Production deployment configuration
- Marketplace module for third-party extensions
- Plugin system for custom integrations
- Advanced analytics and reporting dashboards

---

## [0.9.0] — 2026-04-09

### 🏗️ Platform Foundation

#### Backend — ASP.NET Core 10

- **Modular Monolith Architecture** — Domain-Driven Design with 3-project pattern (Domain / Application / Infrastructure) per module
- **CQRS + AstraFlow pipeline** — Commands, Queries, and 7-stage pipeline behaviors (Exception → Validation → Authorization → Feature Check → Caching → Audit → Handler)
- **Dynamic RBAC** — Role-based access control with field-level projection and tenant-scoped permissions
- **Multi-Tenancy** — Hierarchical tenant tree with cascading settings, draft/live configuration, and data isolation
- **Multi-Database Support** — SQL Server, PostgreSQL, and Oracle with auto-detected migrations per provider
- **Identity Module** — Admin/User management, JWT + Refresh tokens, 2FA, session management, impersonation, SSO/OAuth
- **Entitlements Module** — Edition-based feature gating, tenant subscriptions, feature overrides, quota enforcement
- **Audit System** — Full request, entity, and security audit logging with real-time SignalR streaming
- **Recycle Bin** — Soft delete with bulk restore and configurable auto-cleanup background jobs
- **API Versioning** — URL-based versioning (`/api/v1/...`) with ETag caching and structured error responses
- **Security Hardening** — CSRF double-submit cookies, replay protection (nonce + timestamp), AES ID encryption, rate limiting
- **Redis Caching** — Distributed cache with in-memory fallback and automatic invalidation via `IInvalidatesCache`
- **Health Checks** — Liveness (`/health`) and readiness (`/health/ready`) probes
- **Background Jobs** — Multi-provider support (Native / Hangfire / Quartz.NET) with soft-delete cleanup jobs

#### Frontend — Next.js 15

- **Modular Clean Architecture** — Domain entities, data services/repositories/mappers, and presentation views/viewmodels per module
- **DI Container Pattern** — Centralized dependency injection with lazy-loaded module containers
- **Generic CRUD Engine** — Reusable table, form, filter, and statistics components with column helpers
- **TanStack Query v5** — Server state management with automatic cache invalidation
- **Zustand Stores** — Client state for auth, UI preferences, and tenant context
- **Bilingual Localization** — Arabic (RTL) + English (LTR) with eagerly-loaded module locale registry (zero-flash)
- **Permission System** — Frontend permission gates with `usePermission` hook and `PermissionGate` component
- **shadcn/ui Design System** — 75+ shared components with dark mode support
- **Technical Documentation** — 60+ page docs module with 7-language support and lazy-loaded per-page locales
- **Commercial Documentation** — Enterprise-facing commercial docs module

#### Tooling

- **SCRIPE CLI v3.0** — 62 commands across 14 categories (scaffolding, builds, migrations, Docker, quality gates, monitoring)
- **SCRIPE Studio** — Visual developer dashboard with real-time module management, diagnostics, and command execution
- **Helm Charts** — Kubernetes deployment configuration
- **GitHub Actions CI** — Automated test pipeline

### 🧩 Modules

| Module | Backend | Frontend | Description |
|--------|---------|----------|-------------|
| **Identity** | ✅ | ✅ | Admins, Users, Roles, Tenants, Auth, Sessions, Audit |
| **Entitlements** | ✅ | ✅ | Editions, Features, Subscriptions, Overrides |
| **Ecosystem** | — | ✅ | Plugins, Marketplace, Integrations, Workflows, Reports, Templates, Developer Portal, Bulk Operations |

---

## Version History Legend

- **Added** — New features
- **Changed** — Changes to existing functionality
- **Deprecated** — Features soon to be removed
- **Removed** — Features that were removed
- **Fixed** — Bug fixes
- **Security** — Vulnerability patches

---

[Unreleased]: https://github.com/seifmoustafa/SCRIPE/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/seifmoustafa/SCRIPE/releases/tag/v0.9.0
