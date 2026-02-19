# Target Industries

> NEXORA serves organizations requiring multi-tenant data isolation, bilingual support, and enterprise security.

---

## Primary Markets

### 1. Government & Public Sector

| Requirement | NEXORA Capability |
|-------------|------------------|
| On-premise deployment | Docker, IIS, bare metal — no cloud dependency |
| Data sovereignty | All data stays on-premise, no external calls |
| Arabic + English | Full RTL support, bilingual entities |
| Audit compliance | Every API request logged with user, IP, timestamp |
| Role-based access | 8-layer security with field-level projection |

**Deployment**: Monolith mode on government-controlled infrastructure.

### 2. SaaS Providers (Multi-Tenant Platforms)

| Requirement | NEXORA Capability |
|-------------|------------------|
| Tenant isolation | Global query filters, separate data per tenant |
| White-labeling | Per-tenant logos, colors, subdomains |
| Tier-based features | TenantPermission controls feature availability |
| Scalability | Start monolith → scale to microservices |
| API-first | 119 RESTful endpoints, webhook integration |

**Deployment**: Docker + Kubernetes in cloud with horizontal scaling.

### 3. Enterprise Conglomerates

| Requirement | NEXORA Capability |
|-------------|------------------|
| Organizational hierarchy | Parent/child tenants with materialized path |
| Subsidiary management | Each subsidiary = tenant with own admins |
| Centralized oversight | Root tenant sees all descendants |
| Per-subsidiary customization | Own roles, permissions, settings, branding |
| Cross-entity reporting | Dashboard aggregation across tenant tree |

**Deployment**: Gateway mode with module-level scaling.

### 4. Financial Services & Banking

| Requirement | NEXORA Capability |
|-------------|------------------|
| Regulatory compliance | Immutable audit trails, data retention |
| Encryption at rest | Database-level encryption + AES ID encryption |
| Session security | JWT rotation, device fingerprinting, OTP |
| Transaction integrity | Saga orchestrator for multi-step operations |
| High availability | Health probes, circuit breakers, retry policies |

**Deployment**: Microservice mode with Redis and load balancing.

---

## Regional Focus

### MENA Region (Middle East & North Africa)

NEXORA is purpose-built for MENA markets:

| Feature | Detail |
|---------|--------|
| **Arabic UI** | RTL layout, Cairo/Noto Kufi Arabic fonts |
| **Bilingual entities** | Every name stored in English AND Arabic |
| **Language switching** | Instant toggle, persisted to localStorage |
| **Direction-aware CSS** | Sidebars, breadcrumbs, tables adapt automatically |
| **Islamic calendar** | Extensible date formatting |

### Global Markets

| Feature | Detail |
|---------|--------|
| **Extensible i18n** | Add any language by creating a JSON dictionary file |
| **Database-agnostic** | Use whatever your region favors |
| **Compliance-ready** | SOC 2, GDPR patterns built-in |

---

## Deployment Size Recommendations

| Organization Size | Users | Recommended Mode | Infrastructure |
|-------------------|-------|------------------|---------------|
| **Startup** (1-50 users) | < 50 | Monolith | Single server, PostgreSQL |
| **Mid-market** (50-500) | 50-500 | Monolith or Gateway | 2-3 servers, SQL Server |
| **Enterprise** (500-5000) | 500-5K | Gateway | Kubernetes, Redis, load balancer |
| **Large Enterprise** (5000+) | 5K+ | Microservice | Full K8s cluster, service mesh |
