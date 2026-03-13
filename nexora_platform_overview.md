# NEXORA

### The Enterprise Application Platform

> *Build. Scale. Dominate.*
> *.NET 10 · Next.js 16 · Clean Architecture · Multi-Tenant · Multi-Database*

---

## I. The Enterprise Challenge

Every organization building enterprise software faces the same devastating trap:

Before writing a single line of business logic, engineering teams spend **12–18 months** and **$225K–$395K** solving the same foundational problems that have been solved a thousand times before — authentication, authorization, multi-tenancy, audit trails, security compliance, and deployment infrastructure.

The result? Bloated budgets. Missed market windows. Engineering talent wasted on plumbing instead of innovation.

**NEXORA exists to eliminate this problem permanently.**

---

## II. The NEXORA Vision

NEXORA is a **production-ready enterprise application platform** that delivers the architectural maturity of a 5-year-old SaaS product on Day 1.

It is not a boilerplate. It is not a starter kit. It is a **meticulously engineered foundation** — 45,000+ lines of battle-tested C# backend, 35,000+ lines of precision TypeScript frontend, ~119 API endpoints, 9 layers of defense-in-depth security, and a deterministic CLI that generates complete full-stack modules in under 60 seconds.

Your engineering team starts where most companies finish.

```
Traditional Approach                    The NEXORA Approach

Month 1–6:   Build auth, RBAC, tenancy  Day 1:   All of this is built
Month 7–12:  Build audit, email, files   Week 1:  Your first business module
Month 13–18: Production hardening        Month 3: Production-ready MVP
─────────────────────────────────────────────────────────────────
Result: 18 months, $395K invested        Result: 3 months, fraction of cost
         before first feature                     shipping features from Day 1
```

---

## III. Architectural Foundation

### The Modular Monolith

NEXORA follows the **evolutionary modular monolith** pattern — the same architecture endorsed by Microsoft, Amazon, and Google for new enterprise projects. Start with radical operational simplicity. Scale to microservices when your business demands it. Never rewrite.

```
                    Single Codebase
    ┌───────────────────────────────────────┐
    │                                       │
    │  ┌──────────┐  ┌─────────┐  ┌──────┐ │
    │  │ Identity │  │  Your   │  │ Your │ │
    │  │  Module  │  │ Module  │  │Module │ │
    │  └────┬─────┘  └───┬─────┘  └──┬───┘ │
    │       └─────────────┼───────────┘     │
    │                     │                 │
    │         ┌───────────┴──────────┐      │
    │         │   Shared Core        │      │
    │         │ Security · Audit     │      │
    │         │ Events · Caching     │      │
    │         │ CQRS · DI · Logging  │      │
    │         └───────────┬──────────┘      │
    │                     │                 │
    │      ┌──────────────┼────────────┐    │
    │      ▼              ▼            ▼    │
    │  Monolith       Gateway     Micro-    │
    │  Deploy         Deploy      services  │
    └───────────────────────────────────────┘
```

**Three deployment modes. One codebase. Zero rewrites.**

| Mode | When to Use | Complexity |
|------|------------|-----------|
| **Monolith** | MVPs, teams < 10 developers, maximum simplicity | ★☆☆☆☆ |
| **API Gateway** | Growing organizations needing module-level scaling | ★★★☆☆ |
| **Microservices** | Enterprise scale with independent deployment cycles | ★★★★★ |

### Clean Architecture + CQRS + DDD

Every module follows a strict 4-layer architecture:

```
                  ┌─────────────────────┐
                  │   Presentation      │  ← Controllers, API endpoints
                  │   (depends on ↓)    │
                  ├─────────────────────┤
                  │   Application       │  ← Commands, Queries, MediatR Handlers
                  │   (depends on ↓)    │
                  ├─────────────────────┤
                  │   Domain            │  ← Entities, Value Objects, Interfaces
                  │   (depends on NOTHING) │
                  ├─────────────────────┤
                  │   Infrastructure    │  ← EF Core, Repositories, External Services
                  │   (implements ↑)    │
                  └─────────────────────┘
```

Your business logic sits at the **protected nucleus**. It never touches HTTP. It never touches SQL. It remains perfectly readable, testable, and technologically agnostic — for decades.

---

## IV. How It Works — The Logical Flow

### A Request's Journey Through NEXORA

Every API request traverses a precision-engineered pipeline before a single line of your business logic executes:

```
Client Request
     │
     ▼
┌─  1. Forwarded Headers + Transport Security ──┐
│    Real IP, TLS 1.2+, HSTS, Security Headers  │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  2. Rate Limiting ───────────────────────────┐
│    7-tier: Per-IP, Per-User, Per-Endpoint      │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  3. Authentication ──────────────────────────┐
│    JWT validation, token expiry, 2FA check     │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  4. CSRF + Input Sanitization ───────────────┐
│    Double-submit cookie, HTML tag stripping    │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  5. Tenant Resolution ──────────────────────┐
│    Extract tenant from JWT, scope all data    │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  6. Replay Protection ──────────────────────┐
│    Mandatory nonce + timestamp validation     │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  7. MediatR Pipeline ───────────────────────┐
│    Validation → Caching → Authorization →     │
│    Performance → Feature Check → Handler      │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  8. Business Logic ─────────────────────────┐
│    YOUR code executes here — clean, focused   │
└────────────────────────────────────────────────┘
     │
     ▼
┌─  9. Audit Capture ──────────────────────────┐
│    Immutable before/after snapshot recorded    │
└────────────────────────────────────────────────┘
     │
     ▼
┌─ 10. Field Projection ──────────────────────┐
│    Restricted fields nullified per role       │
└────────────────────────────────────────────────┘
     │
     ▼
  Response (Result<T> — predictable, typed)
```

**Every** request — whether it's a login, a file upload, or a custom business operation — inherits this entire pipeline automatically. Your code only lives in step 8.

### The Data Isolation Guarantee

Every database query is automatically scoped to the authenticated tenant:

```csharp
// What the developer writes:
var users = await repository.GetAllAsync();

// What EF Core actually executes (Global Query Filter):
SELECT * FROM Users WHERE TenantId = @currentTenantId AND IsDeleted = 0
```

Cross-tenant data access is **architecturally impossible**. Not through configuration. Through the compiler itself.

---

## V. The Complete Platform

### Identity & Access Management

A standalone enterprise IAM engine — not a wrapper around a third-party service.

| Capability | What You Get |
|-----------|-------------|
| **Authentication** | JWT + refresh rotation, BCrypt (cost 12), account lockout, OTP verification |
| **Two-Factor** | TOTP (Google Authenticator), QR provisioning, 10 backup codes, 60s replay prevention |
| **Sessions** | Active session listing, per-device revocation, revoke-all-others |
| **External OAuth** | Google, Facebook, Apple, Microsoft — automatic account linking |
| **Impersonation** | Admin-to-admin with full audit trail and instant revert |

### Enterprise Multi-Tenancy

| Capability | What You Get |
|-----------|-------------|
| **Data Isolation** | Row-level EF Core global query filters — mathematically provable separation |
| **Hierarchy** | Parent-child tenants with cascading permissions, settings, and deletion |
| **Per-Tenant Config** | Password policies, JWT lifetimes, MFA rules, feature flags, UI themes, language |
| **White-Labeling** | Custom logos, brand colors, CSS variables, email domains per tenant |
| **Permission Pools** | Parents define which permissions their children can access |

### Granular Access Control

| Capability | What You Get |
|-----------|-------------|
| **Dynamic RBAC** | Capability-based permissions, not brittle role string checks |
| **Field-Level Security** | Per-role field masking — salary hidden for Viewers, visible for HR |
| **Tenant-Scoped Roles** | "Manager" in Tenant A ≠ "Manager" in Tenant B |
| **User Groups** | Batch role assignment, additive security merge, cascading operations |
| **Anti-Escalation** | Users cannot grant permissions they don't possess |

### SSO & Identity Federation

NEXORA doubles as a **standalone OIDC/OAuth2 Identity Server** — eliminating Auth0, Keycloak, or Okta.

| Mode | What You Get |
|------|-------------|
| **Client Mode** | Federate Azure AD, Google Workspace, Okta — zero-code Admin Panel setup |
| **Server Mode** | Register SPAs, mobile apps, partner portals as OAuth clients against NEXORA |
| **Tenant Isolation** | Each tenant configures their own IdP — invisible to other tenants |
| **White-Label Login** | Branded SSO buttons per tenant with custom colors, labels, and SVG icons |

### Entitlements & SaaS Monetization

A complete feature gating engine for differentiating SaaS plans — built directly into the CQRS pipeline.

| Component | Purpose |
|-----------|---------|
| **Features** | Boolean, Numeric, String capabilities (e.g., `MaxUsers: 50`, `ApiAccess: true`) |
| **Editions** | Named plans (Basic, Pro, Enterprise) bundling feature values |
| **Subscriptions** | Full lifecycle with multi-currency pricing (9+ currencies) and promo codes |
| **Overrides** | Per-tenant feature customization with optional expiry and audit trail |
| **Quota Enforcement** | Real-time usage tracking against limits — automatic rejection at capacity |
| **Versioned Rollouts** | Immediate, Canary, or Scheduled edition deployments |

### Forensic Audit System

| Capability | What You Get |
|-----------|-------------|
| **4-Source Pipeline** | HTTP requests, entity changes (before/after JSON), security events, business ops |
| **Real-Time Streaming** | Live audit events via SignalR WebSocket broadcast |
| **Export** | CSV, styled Excel (XLSX), branded PDF reports |
| **Immutable** | Full-text search, date filtering, entity type filtering — all tenant-scoped |

### Communication Suite

| Channel | What You Get |
|---------|-------------|
| **Notifications** | SignalR push to tenant groups, mark read/unread, live bell badge |
| **Email** | Queue-based async, Scriban templates (bilingual), SMTP/SendGrid, retry backoff |
| **Webhooks** | HMAC-SHA256 signed outbound, event subscriptions, exponential retry |
| **Message Templates** | Turing-complete Scriban engine, bilingual rendering, live sandbox preview |

### Data Management

| Capability | What You Get |
|-----------|-------------|
| **File Upload** | Chunked, image pipeline, virus-scan ready, 4 storage backends |
| **Downloads** | Resumable (HTTP Range), ETag caching, session-based tokens |
| **Recycle Bin** | Soft-delete everything, restore cascade, configurable auto-purge |
| **User Management** | 27 admin endpoints — CRUD, bulk ops, impersonation, transfer, protection |

### Analytics Dashboard

KPIs, login activity charts, event distribution, security intelligence, top blocked IPs — with CSV/Excel/PDF export.

### Internationalization

7 languages (EN, AR, FR, DE, ES, ZH, JA) with full structural RTL support — not a CSS patch. Bilingual entities at the data model level. Backend localization of validation errors and audit logs.

---

## VI. Engineering Excellence

### The NEXORA CLI

Your most powerful engineering multiplier. **66 Handlebars templates** generate production-quality, architecturally perfect code.

| Command | Result | Time |
|---------|--------|------|
| `nexora new-module Products` | Full-stack module (3 backend projects + frontend + all wiring) | < 60 seconds |
| `nexora new-feature Products Invoice -p "..."` | Complete CRUD vertical (18 backend + 8 frontend files) | < 30 seconds |
| `nexora db add-migration Initial -m Identity` | Migrations for SQL Server + Oracle + PostgreSQL simultaneously | < 10 seconds |
| `nexora remove-module Products` | Clean removal + unwiring from every project file | < 10 seconds |

**Property DSL**: Define entities with a compact syntax:
```
Title:string:required:max(200), Amount:decimal:min(0),
Status:enum(Draft|Sent|Paid):default(Draft), ClientId:FK:Client:required
```

Auto-generates: C# entity, repository interface, specification, 3 command handlers, 2 query handlers, 4 DTOs, mapping profile, EF configuration, REST controller, Zod schema, TypeScript model, mapper, frontend repository, ViewModel, ListView, and route page.

### Multi-Database Freedom

| Provider | Switch Command |
|----------|---------------|
| SQL Server | `"Provider": "SqlServer"` |
| PostgreSQL | `"Provider": "PostgreSql"` |
| Oracle | `"Provider": "Oracle"` |

One config line. Zero code changes. Per-module DbContexts with provider-specific migration folders.

### Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | .NET 10, ASP.NET Core, EF Core 10, MediatR, FluentValidation, SignalR, Serilog, Polly, Scriban, OpenIddict |
| **Frontend** | Next.js 16, React 19, TypeScript 5.8, TanStack Query v5, Zustand, React Hook Form, Zod, Recharts, Framer Motion, shadcn/ui (65+ components) |
| **Infrastructure** | SQL Server / PostgreSQL / Oracle, Redis, Azure Blob / AWS S3 / MinIO, Docker, GitHub Actions |

---

## VII. Security Posture

**9 layers. Zero trust. OWASP Top 10 compliant. 9.5/10 audit score.**

| Layer | What It Stops |
|-------|-------------|
| Forwarded Headers | IP spoofing behind reverse proxies — real client IP resolution |
| Transport Security | Protocol downgrade attacks, header injection (HSTS forced) |
| Rate Limiting | Brute force, DDoS, API abuse (7-tier: per-IP, per-user, per-endpoint) |
| Authentication | Credential stuffing, session hijacking, token forgery |
| CSRF Protection | Cross-site request forgery via double-submit cookie (timing-safe) |
| Input Sanitization | XSS via HTML tag stripping on all JSON inputs |
| Authorization | Privilege escalation, unauthorized data access |
| Replay Protection | Replayed requests via mandatory timestamp + nonce validation |
| Data Isolation | Cross-tenant data leakage via global query filters + encrypted IDs |
| Audit Trail | Forensic accountability for every mutation in the system |

**Compliance Accelerator**: SOC 2, SOX, GDPR/CCPA, HIPAA, ISO 27001 — the audit trails, data isolation, secrets management, and consent infrastructure are already built.

---

## VIII. Why NEXORA Wins

| Dimension | Without NEXORA | With NEXORA |
|-----------|---------------|-------------|
| **Infrastructure cost** | $225K–$395K | Included |
| **Time to production** | 12–18 months | 3–6 months |
| **Team required** | 8–11 engineers | 2–5 engineers |
| **Security audit readiness** | Months of remediation | Day 1 compliant |
| **Database lock-in** | Rewrite to switch | One config line |
| **New module (full-stack)** | 2–4 weeks | 1 CLI command (< 60 seconds) |
| **Authentication system** | 4–8 weeks to build | Already built |
| **Multi-tenancy** | 8–16 weeks to build | Already built |

---

## IX. Platform Metrics

| Metric | Value |
|--------|-------|
| API Endpoints | ~119 across 18 controllers |
| Backend Code | ~45,000 lines (C# .NET 10) |
| Frontend Code | ~35,000 lines (Next.js 16, TypeScript) |
| Modules | 15+ pre-built |
| Database Entities | 30+ domain-driven, fully auditable |
| Security Layers | 9 (forwarded headers through audit trail) |
| CLI Templates | 66 Handlebars templates |
| Documentation | 100+ pages (technical + commercial) |
| Supported Languages | 7 (EN, AR, FR, DE, ES, ZH, JA) + full RTL |
| Storage Backends | 4 (Local, Azure Blob, AWS S3, MinIO) |
| Database Providers | SQL Server, Oracle, PostgreSQL |
| Deployment Modes | 3 (Monolith, Gateway, Microservices) |

---

> *"Don't build what's already been perfected. Build what makes you money."*
>
> **NEXORA — The Enterprise Application Platform.**
