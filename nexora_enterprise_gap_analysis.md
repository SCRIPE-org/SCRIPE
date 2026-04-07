# NEXORA Enterprise Gap Analysis & Roadmap

> **Goal**: Identify and close every gap to make NEXORA a fully enterprise-scale, procurement-ready B2B SaaS super-platform.
> **Approach**: 4-phase prioritized roadmap — 52 gaps across 8 categories.
> **Date**: 2026-04-06

---

## Understanding Summary

- **What**: NEXORA is a meta-platform hosting ERP, CRM, e-commerce, and unlimited modules
- **Why**: Eliminate the 12–18 month infrastructure tax for enterprise software
- **Who**: CTOs, Enterprise Architects, Technical Founders, ISVs (all four personas)
- **Scale**: Provably scalable, no hard ceiling
- **Compliance**: Maximum — SOC 2, GDPR, CCPA, ISO 27001, HIPAA, SOX, PCI-DSS readiness
- **Two-tier subscriptions**: Entitlements (tenant→modules) + User Subscriptions (end-user→module features)
- **Non-goal**: Mobile app (future phase)

---

## Phase Overview

```
Phase 1: CRITICAL FOUNDATION    🔴 Blocker        (14 gaps)  ← CAN'T SELL WITHOUT
Phase 2: REVENUE ENGINE         🔴 Blocker        (13 gaps)  ← CAN'T COLLECT MONEY
Phase 3: ENTERPRISE READINESS   🟡 Required       (15 gaps)  ← CAN'T PASS PROCUREMENT
Phase 4: ECOSYSTEM & SCALE      🟢 Differentiator (10 gaps)  ← CAN'T DOMINATE MARKET
Phase 5: DOCUMENTATION          🔵 Continuous     (8 gaps)   ← DOCUMENT AS YOU BUILD
```

**Total**: 60 gaps → 40 decisions documented → 5 phases → Enterprise-ready platform

---

---

# PHASE 1: CRITICAL FOUNDATION

> Without these, no enterprise will evaluate NEXORA. These are table stakes.

---

## 1A. Observability Stack

### Gap 1.1 — Distributed Tracing (OpenTelemetry)

**Status**: ✅ Done — `TracingBehavior` in Core, OTLP exporter in Program.cs
**Standard**: OpenTelemetry (CNCF graduated project — industry standard)

**Decision**: Implement OpenTelemetry SDK across the entire .NET backend.

| Trace Point | What Gets Traced |
|---|---|
| HTTP Requests | Method, route, status, duration, tenant ID |
| MediatR Pipeline | Each behavior (validation, auth, cache, handler) as child spans |
| EF Core Queries | SQL statement, duration, rows affected |
| Redis Operations | Key, operation type, hit/miss, duration |
| External HTTP | Outbound calls to any service |
| Background Jobs | Job name, duration, success/failure |

**Architecture**:
```
App → OpenTelemetry SDK → OTLP Exporter → Collector → Jaeger/Tempo
```

**Decision Rationale**: OpenTelemetry is vendor-neutral. Export to Jaeger (OSS), Tempo (Grafana), or Datadog/New Relic (paid) — no lock-in.

---

### Gap 1.2 — Metrics Collection

**Status**: ✅ Done — `MapPrometheusScrapingEndpoint` in Host, `/metrics` endpoint
**Standard**: Prometheus + OpenTelemetry Metrics

**Decision**: Expose Prometheus-compatible `/metrics` endpoint with custom business metrics.

| Metric Category | Examples |
|---|---|
| **System** | CPU, memory, GC pressure, thread pool |
| **HTTP** | Request rate, error rate (4xx/5xx), latency histograms (P50/P95/P99) |
| **Business** | Active tenants, logins/hour, API calls per tenant, feature usage |
| **Security** | Failed logins, rate limit hits, CSRF rejections, blocked IPs |
| **Database** | Query duration, connection pool usage, slow queries (>500ms) |
| **Cache** | Redis hit rate, miss rate, eviction count |

**Architecture**:
```
App → /metrics endpoint → Prometheus scraper → Grafana dashboards
```

---

### Gap 1.3 — Dashboards & Visualization

**Status**: ✅ Done — Grafana config in `infrastructure/monitoring/grafana/`
**Standard**: Grafana (industry standard, OSS)

**Decision**: Pre-built Grafana dashboard templates shipped with NEXORA.

| Dashboard | Audience | Key Panels |
|---|---|---|
| **System Overview** | DevOps | Request rate, error rate, latency, resource usage |
| **Tenant Analytics** | Platform Admin | Active tenants, API usage per tenant, feature adoption |
| **Security** | Security Team | Failed logins heatmap, blocked IPs, rate limit events |
| **Module Health** | Developers | Per-module request volume, error rates, slow endpoints |
| **Database** | DBA | Query performance, connection pool, deadlocks |
| **SLA Compliance** | Management | Uptime %, P99 latency, error budget remaining |

**Rationale**: Pre-built dashboards = instant value. Customers see professional monitoring from Day 1.

---

### Gap 1.4 — Alerting

**Status**: ⚠️ Partial — Prometheus config exists, needs pre-built alert rules
**Standard**: Alertmanager (Prometheus) / Grafana Alerts

**Decision**: Pre-configured alert rules with multi-channel notification.

| Alert | Threshold | Channel |
|---|---|---|
| Error rate spike | >5% of requests in 5min window | PagerDuty / Slack / Email |
| Latency breach | P99 > 2s for 3 consecutive minutes | Slack + On-call |
| Tenant anomaly | 10x normal API volume from single tenant | Email to admin |
| DB connection exhaustion | >80% pool used | PagerDuty (critical) |
| Disk space | <15% remaining | Email (warning) |
| Certificate expiry | <14 days remaining | Email + Slack |
| Failed login burst | >20 failed logins from same IP in 5min | Security webhook |

---

### Gap 1.5 — Log Aggregation

**Status**: ✅ Done — Serilog Loki sink integrated, structured logging with correlation IDs
**Standard**: Structured logging → Loki/ELK/Seq

**Decision**: Serilog → Loki (Grafana stack) with correlation IDs.

**Every log entry MUST include**:
```json
{
  "timestamp": "2026-04-06T12:00:00Z",
  "level": "Information",
  "message": "User created",
  "correlationId": "abc-123",
  "tenantId": "tenant-456",
  "userId": "user-789",
  "module": "Identity",
  "action": "CreateUser",
  "duration_ms": 142
}
```

**Rationale**: Loki integrates natively with Grafana (same stack as metrics). Correlation ID links logs ↔ traces ↔ audit trail.

---

## 1B. High Availability & Disaster Recovery

### Gap 1.6 — Deep Health Checks

**Status**: ✅ Done — `AddHealthChecks()` with DB + Redis probes, `/health/ready`
**Standard**: ASP.NET Health Checks with dependency probes

**Decision**: Implement granular health check endpoints.

| Endpoint | Checks | Used For |
|---|---|---|
| `/health` | Process alive (always 200) | Kubernetes liveness probe |
| `/health/ready` | DB + Redis + Storage + all module contexts | Kubernetes readiness probe |
| `/health/startup` | DB migrations applied, seed data present | Kubernetes startup probe |
| `/health/deep` | All of the above + external services (SMTP, OAuth providers) | Monitoring dashboard |

Each module registers its own health checks via DI:
```csharp
services.AddHealthChecks()
    .AddCheck<IdentityDbHealthCheck>("identity-db")
    .AddCheck<RedisHealthCheck>("redis")
    .AddCheck<SmtpHealthCheck>("smtp");
```

---

### Gap 1.7 — Database Failover & Resilience

**Status**: ✅ Done — Polly retry + CircuitBreaker configured
**Standard**: Polly retry + Circuit Breaker + Read Replicas

**Decision**: Three-layer database resilience.

| Layer | Pattern | Configuration |
|---|---|---|
| **Retry** | Polly retry with exponential backoff | 3 retries, 200ms → 400ms → 800ms |
| **Circuit Breaker** | Trip after 5 consecutive failures | 30s break, half-open test |
| **Read Replicas** | EF Core `UseReadReplica()` for query handlers | All `IQuery<T>` handlers use read connection |
| **Connection Pooling** | Per-module configurable pool size | Default: min 5, max 100 |

**Architecture**:
```
Write Operations → Primary DB (with retry + circuit breaker)
Read Operations  → Read Replica (with automatic fallback to primary)
```

---

### Gap 1.8 — Backup Automation

**Status**: ❌ Missing
**Standard**: Automated scheduled backups with point-in-time recovery

**Decision**: Configurable backup strategy in `appsettings.json`.

| Strategy | Schedule | Retention |
|---|---|---|
| **Full backup** | Daily at 2:00 AM UTC | 30 days |
| **Differential** | Every 6 hours | 7 days |
| **Transaction log** | Every 15 minutes | 48 hours |
| **Point-in-time recovery** | Any moment within retention | Based on log backups |

**Storage**: Backups to Azure Blob / AWS S3 / MinIO (same storage backends NEXORA already supports).

**Verification**: Monthly automated restore-and-verify to staging DB.

---

### Gap 1.9 — Zero-Downtime Deployments

**Status**: ✅ Done — K8s rolling update configs in `infrastructure/`
**Standard**: Blue/Green or Rolling deployments

**Decision**: Rolling deployment with health gates.

| Component | Strategy |
|---|---|
| **Kubernetes** | Rolling update with `maxUnavailable: 0`, `maxSurge: 1` |
| **Docker Compose** | Blue/green with Nginx reverse proxy |
| **Database migrations** | Two-phase: (1) backward-compatible migration, (2) deploy new code, (3) cleanup migration |

**Rule**: ALL database migrations MUST be backward-compatible. No dropping columns in the same release that removes the code using them.

---

### Gap 1.10 — Load Testing & Benchmarks

**Status**: ❌ Missing
**Standard**: k6 / NBomber performance tests

**Decision**: Ship pre-built load test scripts with NEXORA.

| Scenario | Target | Pass Criteria |
|---|---|---|
| Auth flow | Login + refresh + logout | P99 < 500ms at 1000 concurrent users |
| CRUD operations | Create + list + update + delete | P99 < 300ms at 500 concurrent users |
| Multi-tenant isolation | 100 tenants querying simultaneously | Zero cross-tenant data leakage |
| File upload | 10MB chunked upload | Complete < 10s on 100Mbps connection |
| Report export | Generate PDF with 10,000 rows | Complete < 30s |

---

## 1C. Audit Trail Evolution

### Gap 1.11 — Module-Scoped Partitioning

**Status**: ✅ Done — `ModuleTag` column in audit entities, shared pipeline

**Decision**: Shared audit pipeline with `ModuleTag` column + table partitioning.

```
┌──────────────────────────────────────────────────┐
│              Audit Event Pipeline                │
│                                                  │
│  HTTP → MediatR → Entity Change → Security       │
│         All events flow through ONE pipeline     │
├──────────────────────────────────────────────────┤
│  Storage: Partitioned by ModuleTag               │
│                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │ Identity │ │   ERP    │ │   CRM    │  ...    │
│  │Partition │ │Partition │ │Partition │        │
│  └──────────┘ └──────────┘ └──────────┘        │
├──────────────────────────────────────────────────┤
│  Querying: Single engine, filter by module       │
│  Dashboards: One dashboard, module selector      │
└──────────────────────────────────────────────────┘
```

**Why not separate per module**: Enterprise buyers want ONE audit view. SOC 2 auditors don't want to check 15 different systems.

---

### Gap 1.12 — Audit Analytics Dashboard

**Status**: ❌ Missing

**Decision**: Built-in audit analytics with pre-computed aggregations.

| Widget | Data |
|---|---|
| **Activity Timeline** | Real-time stream of all mutations |
| **Top Actors** | Most active users in last 24h/7d/30d |
| **Mutation Heatmap** | Entity changes by hour-of-day (detect unusual patterns) |
| **Security Events** | Failed logins, permission denials, rate limits — by geo |
| **Module Breakdown** | Pie chart of audit events by module |
| **Anomaly Alerts** | Flagged events: bulk deletes, privilege changes, after-hours activity |

---

### Gap 1.13 — Long-Term Audit Archival

**Status**: ❌ Missing
**Standard**: Hot/Warm/Cold tiered storage

**Decision**: Three-tier archival strategy.

| Tier | Storage | Retention | Query Speed |
|---|---|---|---|
| **Hot** | Primary DB (partitioned table) | 90 days | < 100ms |
| **Warm** | Compressed table / read replica | 1 year | < 2s |
| **Cold** | Blob storage (Azure/S3/MinIO) as JSON archives | 7 years (compliance) | Minutes (restore required) |

**Automated pipeline**: Background job moves records between tiers based on `CreatedAt`.

---

### Gap 1.14 — Compliance-Oriented Audit Views

**Status**: ❌ Missing

**Decision**: Pre-built compliance report templates.

| Report | Compliance | Content |
|---|---|---|
| **Access Review** | SOC 2 / ISO 27001 | Who has access to what, when permissions changed |
| **PII Access Log** | GDPR / CCPA | Every time PII fields were read or exported |
| **Privilege Escalation** | SOC 2 / SOX | All role/permission changes with before/after |
| **Data Modification** | SOX / HIPAA | All entity mutations with full before/after diff |
| **Login & Session** | All frameworks | Login attempts, locations, devices, session duration |
| **Scheduled Export** | All | Auto-email weekly/monthly report to compliance officers |

---

## Phase 1 — Decision Log

| # | Decision | Alternatives Considered | Why Chosen |
|---|---|---|---|
| D1 | OpenTelemetry for tracing | Jaeger SDK direct, Application Insights | Vendor-neutral, CNCF standard, export anywhere |
| D2 | Prometheus + Grafana for metrics | Datadog, New Relic, Application Insights | OSS, no per-host cost, industry standard |
| D3 | Loki for log aggregation | ELK, Seq, Splunk | Native Grafana integration, lightweight, cheap |
| D4 | Alertmanager for alerts | PagerDuty native, Grafana alerts only | Standard with Prometheus, flexible routing |
| D5 | Shared audit pipeline + module partitioning | Separate DB per module, separate tables | One query engine, one dashboard, SOC 2 compliant |
| D6 | Hot/Warm/Cold audit archival | Keep everything in DB, delete after 1 year | 7-year compliance retention without DB bloat |
| D7 | Rolling deployments | Blue/green, canary | Simpler, Kubernetes-native, sufficient for most |
| D8 | k6 for load testing | JMeter, Locust, NBomber | Modern, JS-based, CI/CD friendly |
| D9 | Polly retry + circuit breaker for DB | Custom retry, no resilience | Industry standard, already in NEXORA deps |

---

---

# PHASE 2: REVENUE ENGINE

> Without these, you can define plans but can't collect money. Your tenants can't monetize their end-users.

---

## 2A. Billing & Payments Integration

### Gap 2.1 — Payment Gateway (Stripe)

**Status**: ✅ Done — `IPaymentGateway` → `StripePaymentGateway` (Checkout, subs, refunds, webhooks)
**Standard**: Stripe (90%+ B2B SaaS market share)

**Decision**: Stripe as primary payment provider, abstracted behind `IPaymentGateway` interface.

**Architecture**:
```
┌─────────────────────────────────────────────┐
│  IPaymentGateway (Core.Application)         │
│    CreateCustomer()                          │
│    CreateSubscription()                      │
│    CancelSubscription()                      │
│    ProcessRefund()                           │
│    GetPaymentMethods()                       │
│    HandleWebhook()                           │
├─────────────────────────────────────────────┤
│  StripePaymentGateway (Infrastructure)      │  ← Default
│  PayPalPaymentGateway (Infrastructure)      │  ← Future
│  ManualPaymentGateway (Infrastructure)      │  ← For offline/wire
└─────────────────────────────────────────────┘
```

**Tenant mapping**: Each tenant has a `StripeCustomerId`. When a tenant subscribes to an edition, a Stripe subscription is created.

**Webhook handling**: Stripe webhooks → NEXORA endpoint → domain events:
- `invoice.paid` → Activate/renew subscription
- `invoice.payment_failed` → Trigger dunning flow
- `customer.subscription.deleted` → Deactivate tenant

---

### Gap 2.2 — Invoice Generation

**Status**: ✅ Done — `InvoiceGenerationService` + `Invoice` entity + CQRS handlers
**Standard**: Automated PDF invoices with legal compliance

**Decision**: Scriban-based invoice templates (same engine as email templates).

| Invoice Data | Source |
|---|---|
| Company name, address, VAT ID | Tenant settings |
| Line items | Edition + add-ons subscribed |
| Currency, tax, total | Stripe / pricing config |
| Invoice number | Auto-incrementing per tenant |
| Payment status | Stripe webhook |

**Output**: PDF generated via same export pipeline (already exists), accessible via tenant portal.

**Compliance**: Sequential invoice numbering, PDF/A archival format, bilingual (tenant language).

---

### Gap 2.3 — Subscription Lifecycle State Machine

**Status**: ✅ Done — Full state machine in `SubscriptionCommandHandlers` (2000+ LOC)
**Standard**: Finite state machine for subscription status

**Decision**: Explicit state machine with audit trail at each transition.

```
                    ┌──────────┐
          ┌────────▶│  TRIAL   │◀─── Initial signup
          │         └────┬─────┘
          │              │ trial_expired OR payment_received
          │              ▼
          │         ┌──────────┐
          │    ┌───▶│  ACTIVE  │◀─── Renewal / payment success
          │    │    └────┬─────┘
          │    │         │ payment_failed
          │    │         ▼
          │    │    ┌──────────┐
          │    │    │ PAST_DUE │──── Dunning: Day 1, Day 3, Day 7
          │    │    └────┬─────┘
          │    │         │ payment_recovered     │ dunning_exhausted
          │    │         │                       ▼
          │    └─────────┘                 ┌──────────┐
          │                                │SUSPENDED │──── Read-only access
          │                                └────┬─────┘
          │                                     │ 14 days no payment
          │                                     ▼
          │                                ┌──────────┐
          └────── reactivate ◀─────────────│CANCELLED │
                                           └──────────┘
```

Each transition:
- Emits a domain event (`SubscriptionActivatedEvent`, etc.)
- Logs to audit trail
- Triggers notification (email + in-app)
- Updates Entitlements feature access

---

### Gap 2.4 — Usage Metering

**Status**: ✅ Done — `DatabaseMeteringService` + `UsageMeteringFlushJob` (tenant + user level)
**Standard**: Event-driven metering for usage-based billing

**Decision**: Lightweight metering pipeline for quota-tracked features.

```csharp
// When a feature is consumed:
await _meteringService.RecordUsage(tenantId, "api_calls", quantity: 1);
await _meteringService.RecordUsage(tenantId, "storage_bytes", quantity: fileSize);

// At billing cycle end:
var usage = await _meteringService.GetPeriodUsage(tenantId, billingPeriod);
// → Sent to Stripe as metered billing line items
```

**Storage**: Redis for real-time counters, flushed to DB every 5 minutes for persistence.

**Dashboard**: Usage graph per tenant showing consumption vs quota limits.

---

### Gap 2.5 — Multi-Currency Pricing

**Status**: ⚠️ Partial (9+ currencies in Entitlements but no payment collection)

**Decision**: Stripe handles currency conversion. NEXORA stores pricing in tenant's display currency.

| Config | Storage |
|---|---|
| Edition prices | Defined per currency in `EditionPricing` table |
| Tenant currency | Set during signup, changeable by admin |
| Invoice currency | Matches tenant currency |
| FX conversion | Stripe handles at payment time |

---

### Gap 2.6 — Tax Calculation

**Status**: ✅ Done — Stripe Tax: `AutomaticTax` in `StripePaymentGateway`, `EnableTax` in settings
**Standard**: Stripe Tax / TaxJar

**Decision**: Stripe Tax (simplest integration, auto-detects VAT/GST/Sales Tax by region).

| Region | Tax Type | Rate |
|---|---|---|
| EU | VAT | Auto-detected by country (17–27%) |
| US | Sales Tax | Auto-detected by state/county |
| UK | VAT | 20% |
| MENA | VAT | 5–15% |
| Other | Configurable | Per-country override |

**B2B vs B2C**: VAT reverse charge for B2B (tenant provides VAT ID → 0% tax).

---

### Gap 2.7 — Dunning (Failed Payment Recovery)

**Status**: ✅ Done — `DunningBackgroundJob` with 4-stage escalation (retry→warn→suspend→cancel)
**Standard**: Automated retry + escalation

**Decision**: 4-stage dunning flow.

| Stage | When | Action |
|---|---|---|
| **Retry 1** | Day 1 | Silent retry, no notification |
| **Retry 2** | Day 3 | Email: "Payment failed, please update" |
| **Retry 3** | Day 7 | Email: "Account will be suspended in 7 days" |
| **Suspend** | Day 14 | Read-only access, banner in UI, email to all admins |
| **Cancel** | Day 30 | Full deactivation, data retained 90 days |

**Recovery**: At any stage, successful payment → instant reactivation + notification.

---

## 2B. User Subscription Engine (Tier 2)

### Gap 2.8 — Module Feature Registry

**Status**: ✅ Done — `ModuleFeatureDefinition` entity + `ModuleFeatureRegistryService` + `IModuleFeatureSeeder`

**Decision**: Modules register features via code, similar to how permissions are seeded today.

```csharp
// In ERP module's DependencyInjection.cs:
public class ErpFeatureSeeder : IModuleFeatureSeeder
{
    public IEnumerable<ModuleFeatureDefinition> GetFeatures() => new[]
    {
        // Enforceable (code-checked)
        new ModuleFeatureDefinition
        {
            Key = "erp.max_invoices_per_month",
            Module = "ERP",
            DisplayName = "Max Invoices Per Month",
            Type = FeatureValueType.Numeric,
            DefaultValue = "50",
            IsEnforceable = true,  // MediatR pipeline checks this
        },
        new ModuleFeatureDefinition
        {
            Key = "erp.free_delivery",
            Module = "ERP",
            DisplayName = "Free Delivery",
            Type = FeatureValueType.Boolean,
            DefaultValue = "false",
            IsEnforceable = true,
        },
        // Soft/display-only
        new ModuleFeatureDefinition
        {
            Key = "erp.priority_support",
            Module = "ERP",
            DisplayName = "Priority Support",
            Type = FeatureValueType.Label,
            DefaultValue = "Standard",
            IsEnforceable = false,  // Just for plan description
        },
    };
}
```

**Key rules**:
- Only modules can register `Enforceable` features
- Tenants can create `Label`-type features only (soft/descriptive)
- Features are scoped: tenant admin only sees features from modules their Entitlements allow

---

### Gap 2.9 — Tenant Plan Builder

**Status**: ✅ Done — `TenantPlan` + `TenantPlanFeature` entities + CQRS handlers + BillingController

**Decision**: Tenant admin UI to create user plans from registered module features.

**Data model**:
```
TenantPlan
  ├── Id (Guid)
  ├── TenantId (FK)
  ├── Name ("Gold", "Silver", "Free")
  ├── Description
  ├── Price (decimal)
  ├── Currency
  ├── BillingCycle (Monthly/Yearly/OneTime/Free)
  ├── IsActive (bool)
  ├── SortOrder (int)
  └── TenantPlanFeatures[]
        ├── ModuleFeatureKey ("erp.free_delivery")
        ├── Value ("true")
        └── IsIncluded (bool)
```

**Visibility rule**: Tenant admin can ONLY assign features from modules their Tier 1 Entitlements include. If tenant doesn't have ERP access, they can't offer ERP features in user plans.

---

### Gap 2.10 — User Plan Assignment & Resolution

**Status**: ✅ Done — `UserSubscription` + `UserPlanOverride` + resolution chain (Override→Plan→Default)

**Decision**: Resolution chain for user features:

```
User Feature Check
      │
      ▼
┌─ 1. UserPlanOverride ────┐  Per-user exception
│  (admin gave extra quota) │  ("John gets 200 invoices")
└──────────┬───────────────┘
           │ not found?
           ▼
┌─ 2. UserPlan ────────────┐  Plan the user subscribes to
│  ("Gold Plan: 100/month") │
└──────────┬───────────────┘
           │ not found?
           ▼
┌─ 3. TenantDefault ──────┐  Default for unsubscribed users
│  ("Free: 10/month")     │
└──────────────────────────┘
```

**Merge rule for multiple plans** (if user has Gold + Addon):
- Boolean → OR (true wins)
- Numeric → MAX (highest wins, -1 = unlimited)
- Label → First plan wins

Same pattern as Tier 1 Entitlements — proven, consistent.

---

### Gap 2.11 — User Subscription Lifecycle

**Status**: ✅ Done — Subscribe/Upgrade/Downgrade/Cancel handlers + Stripe Connect + Admin-Only

**Decision**: Separate state machine for user subscriptions (tenant-managed).

| Flow | Description |
|---|---|
| **Subscribe** | User selects plan → payment (if paid) → assign features |
| **Upgrade** | User switches plan → prorate billing → update features immediately |
| **Downgrade** | User switches plan → apply at end of billing cycle |
| **Cancel** | User cancels → features remain until cycle end → revert to TenantDefault |
| **Expire** | Auto-cancel after grace period if non-renewal |

**Payment handling**:
- **If tenant uses Stripe Connect**: User pays directly, tenant receives funds (platform takes commission)
- **If tenant manages payments externally**: Admin manually assigns plans (no payment integration needed)
- **If free plans**: No payment, instant assignment

---

### Gap 2.12 — User Feature Enforcement (MediatR Pipeline)

**Status**: ✅ Done — `UserFeatureCheckBehavior` + `IRequireUserFeature` registered as MediatR pipeline behavior

**Decision**: New pipeline behavior `UserFeatureCheckBehavior` alongside existing `FeatureCheckBehavior`.

```csharp
// Mark commands that require user-level feature check:
public record CreateInvoiceCommand(...) : ICommand<Guid>, IRequireUserFeature
{
    public string FeatureKey => "erp.max_invoices_per_month";
    public UserFeatureCheckType CheckType => UserFeatureCheckType.QuotaIncrement;
}

// Pipeline behavior checks BEFORE handler executes:
// 1. Resolve user's current plan features
// 2. Check usage against quota
// 3. Allow or reject with clear error message
```

**Two check types**:
- `BooleanCheck` — feature must be `true` (e.g., `erp.free_delivery`)
- `QuotaIncrement` — usage + 1 must be ≤ limit (e.g., `erp.max_invoices_per_month`)

---

### Gap 2.13 — User Feature Usage Dashboard (Tenant Admin)

**Status**: ⚠️ Partial — Revenue summary query exists, per-user usage widgets (plan distribution, usage bars, churn risk) not yet built

**Decision**: Tenant admin sees their users' feature consumption.

| Widget | Data |
|---|---|
| **Plan Distribution** | Pie chart: 40% Gold, 35% Silver, 25% Free |
| **Revenue** | Monthly revenue from user subscriptions |
| **Usage vs Quota** | Per-feature usage bars (e.g., "Invoices: 73/100 this month") |
| **Top Users** | Most active users by feature consumption |
| **Churn Risk** | Users on paid plans with declining usage |

---

## Phase 2 — Decision Log

| # | Decision | Alternatives Considered | Why Chosen |
|---|---|---|---|
| D10 | Stripe as primary gateway | PayPal, Paddle, custom | 90% market share, best API, handles tax/FX |
| D11 | `IPaymentGateway` abstraction | Direct Stripe SDK calls | Swappable provider, testable, clean architecture |
| D12 | Scriban for invoice templates | wkhtmltopdf, iText | Already in NEXORA (email templates), consistent |
| D13 | State machine for subscription lifecycle | Status flags, enum only | Explicit transitions, prevents invalid states |
| D14 | Redis for real-time metering | DB counters, in-memory | Fast increments, persistent enough, already in stack |
| D15 | Stripe Tax for tax calculation | TaxJar, Avalara, manual | Simplest integration, auto-detects by region |
| D16 | Centralized User Subscription engine | Per-module subscription code | One UI, one billing flow, consistent across modules |
| D17 | Modules register features via code | Tenant creates freely, admin panel only | Prevents garbage features, enables code enforcement |
| D18 | Label-only tenant custom features | Full custom feature creation | Soft features (like "24/7 support") don't need code enforcement |
| D19 | Same resolution chain as Entitlements | Different resolution logic | Proven pattern, developer familiarity, consistent |
| D20 | Stripe Connect for user payments | Custom payment per tenant | Handles compliance, payouts, platform commission |

---

---

# PHASE 3: ENTERPRISE READINESS

> Without these, procurement teams will reject NEXORA. CISOs will block the purchase. Compliance will fail.

---

## 3A. Compliance & Data Governance

### Gap 3.1 — Data Retention Policies

**Status**: ❌ Missing
**Standard**: Configurable per-entity, per-tenant retention with automated enforcement

**Decision**: Policy engine with tenant-level overrides.

```
RetentionPolicy
  ├── EntityType ("AuditLog", "User", "Invoice")
  ├── DefaultRetentionDays (2555 = 7 years for audit, 730 = 2 years for users)
  ├── Action (Archive | Anonymize | HardDelete)
  └── TenantOverride (optional — tenant can set stricter, never looser)
```

**Enforcement**: Background job runs daily, applies retention rules, logs every action to audit trail.

**Compliance mapping**:
| Framework | Requirement | How NEXORA Handles |
|---|---|---|
| GDPR | Data minimization | Auto-purge after retention period |
| SOX | 7-year financial records | Archive action preserves read-only |
| HIPAA | 6-year medical records | Configurable per entity type |
| PCI-DSS | Log retention minimum 1 year | Audit archival (Phase 1) |

---

### Gap 3.2 — Right to Erasure (GDPR Article 17)

**Status**: ❌ Missing
**Standard**: Automated Data Subject Request (DSR) workflow

**Decision**: `DataSubjectRequest` entity with pipeline workflow.

```
DSR Request Flow:
  1. Request received (API or admin panel)
  2. Identity verification (email confirmation)
  3. Data discovery scan (find all PII across modules)
  4. Impact assessment (what gets affected)
  5. Admin review & approval
  6. Execution (anonymize or delete)
  7. Confirmation email to data subject
  8. Audit trail (request itself is retained — GDPR allows this)
```

**Anonymization strategy**: Replace PII with hashed/randomized data, keep record structure for referential integrity.

```csharp
// Before: { Name: "John Smith", Email: "john@acme.com", Phone: "+1234" }
// After:  { Name: "REDACTED-a1b2c3", Email: "redacted@anon.nexora", Phone: "REDACTED" }
```

**Multi-module**: Each module registers a `IDataSubjectHandler` that knows how to find and purge its PII.

---

### Gap 3.3 — Consent Management

**Status**: ❌ Missing
**Standard**: Granular consent records with version tracking

**Decision**: Consent registry with full history.

```
ConsentRecord
  ├── UserId
  ├── TenantId
  ├── Purpose ("marketing_emails", "analytics", "data_sharing")
  ├── Version (int — increments when T&C change)
  ├── Status (Granted | Withdrawn | Expired)
  ├── GrantedAt (DateTime)
  ├── WithdrawnAt (DateTime?)
  ├── IpAddress (recorded at grant time)
  └── PolicyDocumentUrl (link to version of T&C)
```

**Rules**:
- Consent withdrawal is immediate and irrevocable for that version
- New T&C version requires re-consent
- All consent changes logged to audit trail
- API for third-party consent management platforms (OneTrust, Cookiebot)

---

### Gap 3.4 — Data Processing Agreements (DPA)

**Status**: ❌ Missing
**Standard**: Self-service DPA with tracking

**Decision**: DPA template system.

| Feature | Implementation |
|---|---|
| Template generation | Scriban template with tenant data auto-filled |
| Digital acceptance | Tenant admin signs via checkbox + timestamp |
| Version tracking | DPA version history with diff |
| Export | Download signed DPA as PDF |
| Renewal | Auto-notify when DPA expires or T&C change |

---

### Gap 3.5 — Compliance Evidence Package

**Status**: ❌ Missing
**Standard**: One-click evidence generation for auditors

**Decision**: Automated compliance report generator.

| Package | Contents |
|---|---|
| **SOC 2 Type II** | Access controls, change management logs, encryption config, incident log, uptime report |
| **ISO 27001** | Asset inventory, risk register, access review, policy documents, audit trail export |
| **GDPR** | DPA records, consent log, DSR log, data flow map, retention policy, anonymization proof |
| **HIPAA** | Access logs, encryption attestation, BAA records, security incident log |
| **PCI-DSS** | Network segmentation, encryption, access controls, vulnerability scan results |

**Output**: ZIP archive with structured folders, ready to hand to external auditor.

---

### Gap 3.6 — Application-Level PII Encryption

**Status**: ⚠️ Partial (DB-level TDE exists, but no field-level)
**Standard**: AES-256 field-level encryption for PII

**Decision**: `IFieldEncryptionService` for sensitive fields.

```csharp
// In entity configuration:
builder.Property(x => x.SocialSecurityNumber)
    .HasConversion(new EncryptedStringConverter(_encryptionService))
    .HasMaxLength(512); // encrypted values are longer

// Transparent to handlers — they see plaintext
// DB stores ciphertext — impossible to read via SQL alone
```

**Fields to encrypt**: SSN, tax ID, bank account numbers, medical IDs, credit card tokens.

**Key management**: Keys stored in Azure Key Vault / AWS KMS / HashiCorp Vault — never in appsettings.

---

### Gap 3.7 — Key Rotation Automation

**Status**: ❌ Missing
**Standard**: Zero-downtime key rotation

**Decision**: Dual-key rotation strategy.

```
Rotation Flow:
  1. Generate new key (Key B)
  2. Add Key B alongside Key A (both active)
  3. New encryptions use Key B
  4. Background job re-encrypts existing data from Key A → Key B
  5. Remove Key A from active keys
  6. Total downtime: ZERO
```

**Applies to**: JWT signing key, ID encryption key, field encryption key, API keys.

**Schedule**: Configurable — default every 90 days, alerts at 14 days before rotation.

---

## 3B. Security Hardening

### Gap 3.8 — SIEM Integration

**Status**: ❌ Missing
**Standard**: Security event export via standard protocols

**Decision**: Security events → configurable SIEM sink.

| Sink | Protocol |
|---|---|
| Azure Sentinel | Log Analytics API |
| Splunk | HEC (HTTP Event Collector) |
| ELK / OpenSearch | Elasticsearch API |
| Generic | Syslog (RFC 5424) / Webhook |

**Events exported**: All security audit events (login, permission change, rate limit, CSRF block, etc.)

**Format**: Common Event Format (CEF) — industry standard for SIEM ingestion.

---

### Gap 3.9 — Anomaly Detection

**Status**: ❌ Missing
**Standard**: Rule-based + statistical anomaly detection

**Decision**: Lightweight, rule-based anomaly engine (no heavy ML dependency).

| Rule | Trigger | Action |
|---|---|---|
| API volume spike | User > 10x daily average | Alert admin + temporary throttle |
| Impossible travel | Login from NYC, then London in 30 min | Force re-auth + alert |
| Bulk data export | > 1000 records exported in single session | Alert + audit flag |
| Off-hours activity | Critical mutations outside business hours | Alert + require MFA |
| Permission escalation | User grants themselves higher permissions | Block + alert + audit |
| Mass deletion | > 50 soft-deletes in 5 minutes | Require admin confirmation |

**Storage**: Rules configurable per-tenant in settings. Statistics computed from audit trail data.

---

### Gap 3.10 — IP Allowlisting

**Status**: ❌ Missing
**Standard**: Per-tenant CIDR-based access control

**Decision**: Tenant-configurable IP restrictions.

```
TenantIpPolicy
  ├── TenantId
  ├── Mode (AllowAll | AllowList | BlockList)
  ├── Rules[]
  │     ├── CIDR ("203.0.113.0/24")
  │     ├── Description ("Office network")
  │     └── ExpiresAt (optional)
  └── EnforceForAdminsOnly (bool — optionally skip for end-users)
```

**Enforcement**: Middleware, before authentication — blocked IPs get 403 immediately.

---

### Gap 3.11 — Geo-Blocking

**Status**: ❌ Missing
**Standard**: GeoIP-based country restrictions

**Decision**: MaxMind GeoLite2 database (free, offline, no external API calls).

| Config | Level |
|---|---|
| Platform-level | Platform owner blocks specific countries globally |
| Tenant-level | Tenant restricts access to allowed countries |
| Combination | Platform blocks first, then tenant policy applies |

**Update schedule**: GeoIP database refreshed monthly via background job.

---

### Gap 3.12 — Advanced Session Management

**Status**: ⚠️ Partial (active sessions exist, basic revocation)
**Standard**: Device fingerprinting + concurrent limits

**Decision**: Enhanced session security.

| Feature | Implementation |
|---|---|
| **Device fingerprinting** | Browser + OS + screen resolution hash — detect new devices |
| **Trusted devices** | "Remember this device" — skip MFA for 30 days |
| **Concurrent limit** | Max active sessions per user (configurable per tenant, default: 5) |
| **Session binding** | Bind JWT to IP + device fingerprint — reject if either changes |
| **Force logout** | Admin can terminate any session instantly via SignalR push |

---

## 3C. Developer Experience

### Gap 3.13 — Developer Portal

**Status**: ⚠️ Partial (Swagger exists, but not developer-friendly)
**Standard**: Interactive API documentation with playground

**Decision**: Dedicated developer portal (can be part of existing docs site).

| Feature | Content |
|---|---|
| **Quick Start** | 5-minute guide: install → run → first API call |
| **Auth Playground** | Get JWT token interactively, test endpoints with real auth |
| **Code Samples** | C#, TypeScript, Python, Go, PHP — for every endpoint |
| **Webhook Tester** | Send test webhooks, inspect payload, verify HMAC |
| **Rate Limit Dashboard** | See your current usage and limits |
| **Changelog** | API version history with breaking change highlights |

---

### Gap 3.14 — Sandbox / Demo Environment

**Status**: ❌ Missing
**Standard**: One-command demo with realistic data

**Decision**: `nexora demo seed` CLI command.

```bash
nexora demo seed              # Creates demo tenant with 500 users, sample data
nexora demo reset             # Wipes and re-seeds
nexora demo export            # Export demo data as JSON (for customer demos)
```

**Seed data includes**: 3 tenants, 10 roles, 500 users, sample:
- ERP invoices, products, clients
- CRM contacts, deals, pipelines
- Audit trail entries, notifications
- All editions, subscriptions, feature configurations

---

### Gap 3.15 — SDK Packages

**Status**: ❌ Missing
**Standard**: Published packages for module builders

**Decision**: Two SDKs:

| Package | Registry | Purpose |
|---|---|---|
| `Nexora.Module.SDK` | NuGet | Backend module scaffolding — base entities, CQRS abstractions, pipeline behaviors |
| `@nexora/react-sdk` | npm | Frontend module scaffolding — hooks, CRUD engine, DI container, auth context |

**Includes**: TypeScript types auto-generated from Swagger, React hooks for common patterns, CLI integration.

---

## Phase 3 — Decision Log

| # | Decision | Alternatives Considered | Why Chosen |
|---|---|---|---|
| D21 | Configurable retention policies per entity | Global retention only, no retention | Per-entity flexibility needed for multi-compliance |
| D22 | Anonymization over hard-delete for GDPR | Full delete, soft-delete only | Preserves referential integrity, compliant |
| D23 | Consent registry with version tracking | Simple boolean consent | Re-consent on T&C change required by GDPR |
| D24 | Automated compliance evidence packages | Manual evidence gathering | Saves weeks of auditor prep time |
| D25 | AES-256 field-level encryption | DB-level TDE only | TDE doesn't protect against SQL injection or DB access |
| D26 | Dual-key zero-downtime rotation | Stop-the-world key change | Enterprise can't afford downtime for key rotation |
| D27 | CEF format for SIEM export | Custom JSON, raw logs | Industry standard, every SIEM supports it |
| D28 | Rule-based anomaly detection | ML-based detection | Simpler, explainable, no training data needed |
| D29 | MaxMind GeoLite2 for geo-blocking | IP-based API calls | Offline, free, no external dependency |
| D30 | Device fingerprint session binding | IP-only binding | IP changes on mobile; fingerprint is more stable |

---

---

# PHASE 4: ECOSYSTEM & SCALE

> Without these, NEXORA is a product. With these, it becomes a **platform** — with a moat.

---

## 4A. Extensibility & Marketplace

### Gap 4.1 — Plugin Architecture

**Status**: ❌ Missing
**Standard**: Hook-based plugin system with lifecycle management

**Decision**: Plugin manifest system with defined extension points.

```
Plugin Manifest (plugin.nexora.json):
{
  "name": "slack-integration",
  "version": "1.0.0",
  "author": "NEXORA Community",
  "hooks": [
    {
      "event": "user.created",
      "handler": "SlackNotifyHandler"
    },
    {
      "event": "invoice.paid",
      "handler": "SlackInvoiceHandler"
    }
  ],
  "ui_panels": [
    {
      "location": "tenant-settings",
      "component": "SlackConfigPanel"
    }
  ],
  "permissions_required": ["notifications.manage"],
  "requires_modules": ["Identity"]
}
```

**Extension points**:
| Point | What Plugins Can Do |
|---|---|
| **Domain Events** | Subscribe to any domain event (user.created, invoice.paid, etc.) |
| **UI Panels** | Inject custom panels into tenant settings, dashboards, entity detail pages |
| **MediatR Behaviors** | Add custom pipeline behaviors (logging, custom validation) |
| **API Endpoints** | Register additional REST endpoints under `/api/plugins/{name}/` |
| **Scheduled Jobs** | Register background jobs |

**Security**: Plugins run in sandboxed scope — cannot access other tenants, cannot bypass auth.

---

### Gap 4.2 — Module Marketplace

**Status**: ❌ Missing
**Standard**: Discoverability + installation + dependency resolution

**Decision**: CLI + web marketplace.

```bash
nexora marketplace search "crm"          # Search available modules
nexora marketplace info crm-pro          # View details, reviews, compatibility
nexora marketplace install crm-pro       # Install with dependency resolution
nexora marketplace update crm-pro        # Update to latest version
nexora marketplace uninstall crm-pro     # Clean removal
```

**Web UI**: Browse, preview screenshots, read reviews, check compatibility matrix.

**Categories**: ERP, CRM, HR, Finance, E-Commerce, Analytics, Communication, Custom.

**Versioning**: SemVer with NEXORA platform version compatibility matrix.

---

### Gap 4.3 — Integration Framework

**Status**: ❌ Missing
**Standard**: Pre-built connectors with standard interface

**Decision**: `IIntegrationConnector` abstraction with pre-built connectors.

```csharp
public interface IIntegrationConnector
{
    string Name { get; }                    // "slack", "teams", "jira"
    Task<bool> TestConnectionAsync();       // Validate credentials
    Task SendAsync(IntegrationEvent event); // Push event
    Task<T> FetchAsync<T>(string resource); // Pull data
}
```

**Pre-built connectors** (shipped with NEXORA):
| Connector | Category | Capabilities |
|---|---|---|
| Slack | Communication | Send notifications to channels, DMs |
| Microsoft Teams | Communication | Adaptive card notifications |
| Jira | Project Management | Create issues from events |
| HubSpot | CRM | Sync contacts, deals |
| Salesforce | CRM | Bidirectional sync |
| Zapier | Automation | Webhook relay to 5000+ apps |
| Google Workspace | Productivity | Calendar, Drive, GMail |
| Azure AD / Entra | Identity | User sync, group mapping |

**Tenant UI**: Tenant admin configures which integrations are active, provides credentials, maps event triggers.

---

### Gap 4.4 — Template Gallery

**Status**: ❌ Missing
**Standard**: Community-contributed starter templates

**Decision**: Template registry that extends the CLI.

```bash
nexora templates list                    # Show available templates
nexora templates preview hr-management   # Preview structure
nexora templates apply hr-management     # Scaffold from template
```

**Template includes**: Backend entities, DTOs, handlers, frontend views, seed data, locale files.

**Community contributions**: GitHub-based submission → review → publish pipeline.

---

## 4B. Advanced Platform Features

### Gap 4.5 — Workflow / Approval Engine

**Status**: ❌ Missing
**Standard**: Visual workflow builder with conditional logic

**Decision**: JSON-based workflow definitions with visual builder UI.

```json
{
  "name": "Invoice Approval",
  "trigger": { "event": "invoice.created", "condition": "amount > 10000" },
  "steps": [
    {
      "type": "approval",
      "assignee": { "role": "Finance Manager" },
      "timeout": "48h",
      "on_timeout": "escalate"
    },
    {
      "type": "condition",
      "if": "amount > 50000",
      "then": {
        "type": "approval",
        "assignee": { "role": "CFO" }
      }
    },
    {
      "type": "action",
      "action": "update_status",
      "params": { "status": "Approved" }
    },
    {
      "type": "notification",
      "channels": ["email", "in-app"],
      "template": "invoice_approved"
    }
  ]
}
```

**Step types**: Approval, Condition, Action, Notification, Delay, Webhook, Sub-workflow.

**Execution**: Background engine processes steps async. Status tracked per instance. Full audit trail.

**UI**: Drag-and-drop visual builder (React Flow based) for non-technical users.

---

### Gap 4.6 — Report / BI Engine

**Status**: ❌ Missing (dashboard exists but not customizable)
**Standard**: Drag-and-drop report builder

**Decision**: Tenant-configurable report builder.

| Feature | Implementation |
|---|---|
| **Data Sources** | Any module entity the tenant has access to |
| **Field Picker** | Select columns with aggregation (SUM, AVG, COUNT, MIN, MAX) |
| **Filters** | Date range, status, category — tenant-configurable |
| **Chart Types** | Bar, line, pie, table, KPI card, heatmap |
| **Scheduling** | Auto-generate and email reports on schedule |
| **Export** | PDF, Excel, CSV |
| **Sharing** | Share reports with roles / user groups |
| **Templates** | Pre-built reports per module (e.g., "Monthly Sales Summary") |

**Security**: Report engine respects RBAC — users only see data their permissions allow.

---

### Gap 4.7 — Bulk Operations API

**Status**: ❌ Missing
**Standard**: Batch import/export with progress tracking

**Decision**: Async bulk operations with SignalR progress.

```
Bulk Import Flow:
  1. Upload CSV/JSON file
  2. Server validates schema + data types
  3. Dry-run: show preview of changes (10 rows)
  4. User confirms
  5. Background job processes rows
  6. SignalR pushes progress (0%...50%...100%)
  7. Result report: 980 success, 20 failed (with error details)
  8. Download error report as CSV
```

**Supported operations**: Import users, import entities, bulk update, bulk delete, data migration.

**Limits**: Configurable per-tenant (default: 10,000 rows per batch, max: 100,000).

---

### Gap 4.8 — GraphQL Gateway (Optional)

**Status**: ❌ Missing
**Standard**: Auto-generated GraphQL from CQRS queries

**Decision**: Optional GraphQL layer using Hot Chocolate (most popular .NET GraphQL server).

```graphql
# Auto-generated from existing CQRS queries:
query {
  invoices(first: 10, where: { status: { eq: PAID } }) {
    nodes {
      id
      title
      amount
      client { name }
    }
    totalCount
  }
}
```

**Architecture**: GraphQL resolvers map directly to existing MediatR queries — no new business logic needed.

**Opt-in**: Module registers GraphQL types in `DependencyInjection.cs`. Disabled by default.

**Security**: Same auth pipeline (JWT + RBAC + tenant isolation) applies to GraphQL endpoint.

---

## 4C. Scale Infrastructure

### Gap 4.9 — Kubernetes Helm Charts

**Status**: ❌ Missing (Docker Compose only)
**Standard**: Production-ready Helm charts

**Decision**: Helm chart package with enterprise defaults.

```
nexora-helm/
  ├── charts/
  │     ├── nexora-api/           # Main API deployment
  │     ├── nexora-worker/        # Background job worker
  │     ├── nexora-gateway/       # API Gateway (multi-service mode)
  │     ├── nexora-frontend/      # Next.js static export + Nginx
  │     ├── redis/                # Redis sidecar
  │     └── monitoring/           # Prometheus + Grafana + Loki stack
  ├── values.yaml                 # Default config
  ├── values-production.yaml      # Production overrides
  └── values-ha.yaml              # High-availability overrides
```

**Included**: HPA (auto-scaling), PDB (pod disruption budget), resource limits, health probes, Ingress with TLS, ConfigMaps for appsettings, Secrets for credentials.

**One command**: `helm install nexora ./nexora-helm -f values-production.yaml`

---

### Gap 4.10 — Multi-Region Architecture

**Status**: ❌ Missing
**Standard**: Active-passive with geo-routing

**Decision**: Multi-region blueprint (not mandatory, but documented).

```
                    ┌──────────────┐
                    │  CloudFlare  │
                    │  / AWS Route │
                    │   Geo-Route  │
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                                 ▼
  ┌───────────────┐                ┌───────────────┐
  │  Region: EU   │                │ Region: US    │
  │  (Primary)    │                │ (Secondary)   │
  │               │                │               │
  │  API + Worker │                │  API (read)   │
  │  DB Primary   │─── replication──▶ DB Replica   │
  │  Redis Primary│─── replication──▶ Redis Replica│
  │  Blob Storage │─── replication──▶ Blob Mirror  │
  └───────────────┘                └───────────────┘
```

**Data residency**: GDPR requires EU data stays in EU. Tenant setting: `DataRegion: EU | US | APAC`.

**Failover**: Automated DNS failover if primary health check fails (< 60 seconds).

---

## Phase 4 — Decision Log

| # | Decision | Alternatives Considered | Why Chosen |
|---|---|---|---|
| D31 | Plugin manifest system | Shared library DLLs, microservice per plugin | Safe, sandboxed, discoverable |
| D32 | CLI + web marketplace | Web-only, CLI-only | CLI for devs, web for decision-makers |
| D33 | `IIntegrationConnector` interface | Direct API calls per integration | Swappable, testable, consistent |
| D34 | JSON workflow definitions | BPMN, code-only workflows | Readable, UI-buildable, versionable |
| D35 | Hot Chocolate for GraphQL | GraphQL.NET, Strawberry Shake | Best .NET perf, best DX, active community |
| D36 | Helm charts | Docker Compose in prod, Terraform | K8s standard for container orchestration |
| D37 | Active-passive multi-region | Active-active | Simpler, sufficient for most enterprise needs |

---

---

# PHASE 5: DOCUMENTATION & DOCS PORTAL

> One undocumented feature is a feature that doesn't exist to the buyer.
> Document as you build — after each phase, never at the end.

---

## Documentation Strategy

> [!IMPORTANT]
> **Rule: Document after completing each phase, NOT at the end.**
> This prevents knowledge loss and ensures docs are always up-to-date.

```
Phase 1 complete → Document Phase 1 features → ✅
Phase 2 complete → Document Phase 2 features → ✅
Phase 3 complete → Document Phase 3 features → ✅
Phase 4 complete → Document Phase 4 features → ✅
Final pass       → Full review + platform overview rewrite → ✅
```

---

## 5A. Documentation Gaps

### Gap 5.1 — Architecture Docs Update

**When**: After Phase 1
**Status**: 📝 Needs major update

**What to add**:
- Observability architecture (OpenTelemetry, Prometheus, Grafana, Loki)
- HA/DR architecture (failover, read replicas, backup strategy)
- Audit trail architecture (module partitioning, tiered archival)
- Health check endpoints
- Load testing methodology

---

### Gap 5.2 — API Reference Docs

**When**: After each phase (incremental)
**Status**: ⚠️ Swagger exists but no prose docs

**What to add**:
- Endpoint descriptions with business context
- Request/response examples for every endpoint
- Error response catalog
- Rate limit documentation per endpoint
- Authentication flow walkthrough
- Code samples in C#, TypeScript, Python, Go, PHP

---

### Gap 5.3 — Billing & Subscription Guide

**When**: After Phase 2
**Status**: 🆕 Doesn't exist

**What to document**:
- Stripe integration setup
- Edition pricing configuration
- Subscription lifecycle (state machine diagram)
- Invoice generation and customization
- Dunning flow configuration
- Usage metering setup
- Multi-currency configuration
- Tax calculation (Stripe Tax setup)

---

### Gap 5.4 — User Subscription Engine Guide

**When**: After Phase 2
**Status**: 🆕 Doesn't exist

**What to document**:
- Two-tier subscription model explanation
- Module Feature Registry: how to define features in your module
- Tenant Plan Builder: how tenant admins create plans
- User Plan Assignment: resolution chain explained
- Feature enforcement: `IRequireUserFeature` usage
- Usage dashboard for tenant admins
- Stripe Connect setup (for user payments)

---

### Gap 5.5 — Compliance Guide

**When**: After Phase 3
**Status**: 🆕 Doesn't exist

**What to document**:
- GDPR compliance: data retention, right to erasure, consent management
- SOC 2 readiness: what NEXORA provides out-of-the-box
- HIPAA considerations: field encryption, access logging
- Compliance evidence package: how to generate
- Data Processing Agreements: self-service setup
- Data residency options

---

### Gap 5.6 — Security Configuration Guide

**When**: After Phase 3
**Status**: 📝 Needs major update

**What to add**:
- IP allowlisting configuration
- Geo-blocking setup (MaxMind GeoIP)
- Anomaly detection rules configuration
- SIEM integration (Azure Sentinel, Splunk, ELK)
- Advanced session management (device fingerprinting, trusted devices)
- Key rotation procedures
- Field-level encryption configuration

---

### Gap 5.7 — Module Builder Guide

**When**: After Phase 4
**Status**: 🆕 Doesn't exist (critical for ISVs)

**What to document**:
- Module architecture overview
- Step-by-step: building your first module
- Plugin system: how to create plugins
- Extension points reference
- Integration connector development
- Module marketplace submission process
- SDK reference (`Nexora.Module.SDK` + `@nexora/react-sdk`)

---

### Gap 5.8 — Deployment & Operations Guide

**When**: After Phase 4
**Status**: 📝 Needs major update

**What to add**:
- Kubernetes deployment with Helm charts
- Monitoring setup (Prometheus + Grafana + Loki)
- Backup and restore procedures
- Disaster recovery runbook
- Multi-region setup guide
- Performance tuning guide
- Troubleshooting common issues

---

## 5B. Docs Portal Pages — Complete Inventory

| # | Page | Phase | Type | Languages |
|---|---|---|---|---|
| 1 | Observability & Monitoring | Phase 1 | 🆕 New | 7 (EN, AR, FR, DE, ES, ZH, RU) |
| 2 | High Availability & DR | Phase 1 | 🆕 New | 7 |
| 3 | Audit Trail Architecture | Phase 1 | 📝 Update | 7 |
| 4 | Billing Integration | Phase 2 | 🆕 New | 7 |
| 5 | User Subscription Engine | Phase 2 | 🆕 New | 7 |
| 6 | Payment & Invoicing | Phase 2 | 🆕 New | 7 |
| 7 | Data Privacy & GDPR | Phase 3 | 🆕 New | 7 |
| 8 | Compliance Evidence | Phase 3 | 🆕 New | 7 |
| 9 | Security Hardening | Phase 3 | 📝 Update | 7 |
| 10 | Developer Portal & SDKs | Phase 3 | 🆕 New | 7 |
| 11 | Plugin & Extension System | Phase 4 | 🆕 New | 7 |
| 12 | Marketplace | Phase 4 | 🆕 New | 7 |
| 13 | Workflow Engine | Phase 4 | 🆕 New | 7 |
| 14 | Report Builder | Phase 4 | 🆕 New | 7 |
| 15 | Kubernetes Deployment | Phase 4 | 🆕 New | 7 |
| 16 | Platform Overview (full rewrite) | Final | 📝 Rewrite | 7 |

**Total**: 12 new pages + 4 major updates = **16 documentation work items × 7 languages = 112 locale files**

---

## Phase 5 — Decision Log

| # | Decision | Alternatives Considered | Why Chosen |
|---|---|---|---|
| D38 | Document per phase (not at end) | Document everything at end | Prevents forgetting, small batches are manageable |
| D39 | 7-language parity for all new pages | English first, translate later | Established pattern, consistent UX across languages |
| D40 | Full platform overview rewrite at end | Incremental overview updates | Final pass ensures coherent narrative |

---

---

# FINAL SUMMARY

## Complete Gap Inventory

| Phase | Category | Gaps | Decisions |
|---|---|---|---|
| **Phase 1** | Observability | 5 | D1–D4 |
| **Phase 1** | HA / DR | 5 | D7–D9 |
| **Phase 1** | Audit Evolution | 4 | D5–D6 |
| **Phase 2** | Billing & Payments | 7 | D10–D15 |
| **Phase 2** | User Subscription Engine | 6 | D16–D20 |
| **Phase 3** | Compliance & Governance | 7 | D21–D26 |
| **Phase 3** | Security Hardening | 5 | D27–D30 |
| **Phase 3** | Developer Experience | 3 | — |
| **Phase 4** | Extensibility & Marketplace | 4 | D31–D33 |
| **Phase 4** | Advanced Features | 4 | D34–D35 |
| **Phase 4** | Scale Infrastructure | 2 | D36–D37 |
| **Phase 5** | Documentation | 8 | D38–D40 |
| | **TOTAL** | **60 gaps** | **40 decisions** |

## Effort Estimation (Rough)

| Phase | Estimated Effort | Team Size | Duration |
|---|---|---|---|
| **Phase 1** | Large | 2–3 backend + 1 DevOps | 6–8 weeks |
| **Phase 2** | Very Large | 2–3 backend + 1–2 frontend | 8–12 weeks |
| **Phase 3** | Large | 2 backend + 1 security + 1 frontend | 6–10 weeks |
| **Phase 4** | Very Large | 2–3 backend + 2 frontend + 1 DevOps | 10–14 weeks |
| **Phase 5** | Medium (continuous) | 1 technical writer + 1 translator | Ongoing per phase |
| | **Total** | | **30–44 weeks (~7–11 months)** |

## After Completion: NEXORA Will Have

- ✅ 60 closed gaps
- ✅ Full observability stack (traces, metrics, logs, dashboards, alerts)
- ✅ High availability with zero-downtime deployments
- ✅ Complete billing with Stripe + invoicing + dunning
- ✅ Two-tier subscription engine (tenant + user level)
- ✅ Maximum compliance readiness (SOC 2, GDPR, HIPAA, ISO 27001, SOX, PCI-DSS)
- ✅ Advanced security (SIEM, anomaly detection, geo-blocking, IP allowlisting)
- ✅ Plugin architecture + marketplace + integration framework
- ✅ Workflow engine + report builder + bulk operations
- ✅ Kubernetes-ready with Helm charts
- ✅ Multi-region architecture blueprint
- ✅ 16 documentation pages in 7 languages
- ✅ Developer portal + SDKs + sandbox

**Result: Enterprise procurement has ZERO objections. The platform is complete.**

---

> *"Don't build what's already been perfected. Build what makes you money."*
> **NEXORA — The Enterprise Application Platform.**
