# Phases 21-22: Integration Hub & Platform Polish — Detailed Design

> **Phase 21 Goal**: Build a comprehensive integration layer with webhooks, connectors, OAuth2 provider, and event bus.
> **Phase 22 Goal**: Performance optimization, observability, UX refinement, documentation, migration tooling.
> **Dependencies**: Phase 21 depends on Phases 15 + 19. Phase 22 depends on ALL previous phases.

---

# Phase 21: Integration Hub

## 1. Overview

| Engine | Purpose |
|---|---|
| **Webhook v2** | Signed outbound webhooks with retry, filtering, delivery logs |
| **Connector Framework** | Pre-built integrations (Slack, Teams, Email, SMS, Zapier, HTTP) |
| **OAuth2 Provider** | SCRIPE as identity provider for third-party apps |
| **Event Bus** | Domain event fanout to webhooks, connectors, plugins |

---

## 2. Backend Architecture

### 2.1 Module Structure

```
src/Modules/Integrations/
├── Integrations.Domain/
│   ├── Entities/
│   │   ├── WebhookEndpoint.cs            # Tenant-configured webhook URL
│   │   ├── WebhookDelivery.cs            # Individual delivery attempt record
│   │   ├── WebhookEventFilter.cs         # Which events trigger this webhook
│   │   ├── Connector.cs                  # Configured connector instance
│   │   ├── ConnectorDefinition.cs        # Connector type registry
│   │   ├── ConnectorCredential.cs        # OAuth tokens / API keys for connectors
│   │   ├── OAuthApplication.cs           # OAuth2 client registration
│   │   ├── OAuthAuthorizationCode.cs     # Authorization code grants
│   │   ├── OAuthAccessToken.cs           # Issued access tokens
│   │   ├── EventBusSubscription.cs       # Internal event routing rules
│   │   └── DeadLetterEvent.cs            # Failed event delivery
│   ├── Enums/
│   │   ├── WebhookStatus.cs              # Active, Paused, Failed (circuit-breaker)
│   │   ├── DeliveryStatus.cs             # Pending, Delivered, Failed, Retrying
│   │   ├── ConnectorType.cs             # Slack, Teams, Email, SMS, Zapier, CustomHttp, Webhook
│   │   ├── OAuthGrantType.cs            # AuthorizationCode, ClientCredentials, RefreshToken
│   │   └── EventPriority.cs             # Low, Normal, High, Critical
│   ├── Events/
│   │   ├── WebhookDeliveredEvent.cs
│   │   ├── WebhookFailedEvent.cs
│   │   ├── ConnectorExecutedEvent.cs
│   │   └── OAuthTokenIssuedEvent.cs
│   └── Interfaces/
│       ├── IWebhookEndpointRepository.cs
│       ├── IWebhookDeliveryRepository.cs
│       ├── IConnectorRepository.cs
│       ├── IOAuthApplicationRepository.cs
│       ├── IEventBusDispatcher.cs
│       └── IConnectorExecutor.cs
```

### 2.2 Webhook v2 Features

```csharp
public class WebhookEndpoint : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Url { get; set; }
    public string? Secret { get; set; }           // HMAC-SHA256 signing secret
    public WebhookStatus Status { get; set; }
    public int MaxRetries { get; set; } = 5;
    public int ConsecutiveFailures { get; set; }
    public int CircuitBreakerThreshold { get; set; } = 10; // Auto-pause after N failures
    public bool IsActive { get; set; } = true;
    public string? Description { get; set; }
    public DateTime? LastDeliveryAt { get; set; }

    public virtual ICollection<WebhookEventFilter> EventFilters { get; set; } = [];
}
```

**Delivery pipeline:**
```
Domain event raised → Event Bus picks up
    → Find matching webhook subscriptions (by event type + tenant)
    → For each endpoint:
        1. Serialize payload as JSON
        2. Sign with HMAC-SHA256 (X-Scripe-Signature header)
        3. Add timestamp (X-Scripe-Timestamp)
        4. POST to endpoint URL
        5. Record delivery attempt
        6. If failed → exponential backoff retry (1s, 2s, 4s, 8s, 16s...)
        7. After max retries → dead letter queue
        8. Circuit breaker: pause endpoint after N consecutive failures
```

### 2.3 Connector Framework

Pre-built connectors:

| Connector | Actions | Auth |
|---|---|---|
| **Slack** | Send message, create channel, add reaction | OAuth2 |
| **Microsoft Teams** | Send message, create channel | OAuth2 |
| **Email (SMTP)** | Send email with template | SMTP credentials |
| **SMS (Twilio)** | Send SMS | API key |
| **Zapier** | Trigger zap, receive zap action | Webhook |
| **Custom HTTP** | Any REST API call | Bearer/API Key/Basic |

```csharp
public interface IConnectorExecutor
{
    string ConnectorType { get; }  // "Slack", "Teams", etc.
    Task<ConnectorResult> ExecuteAsync(ConnectorAction action, CancellationToken ct);
}

// Each connector implements this interface
// Workflow engine's "SendNotification" action uses connectors
// Users configure connectors in Settings → Integrations
```

### 2.4 OAuth2 Provider (SCRIPE as IdP)

```
SCRIPE can issue OAuth2 tokens to third-party applications:

POST /oauth/authorize       → Authorization code flow
POST /oauth/token            → Token exchange
POST /oauth/revoke           → Revoke token
GET  /oauth/userinfo         → User info endpoint (OIDC)
GET  /.well-known/openid-configuration  → OIDC discovery

Scopes: read:profile, read:tenants, read:modules, write:modules, admin:full
```

This enables Tier 2 plugins and external apps to authenticate via SCRIPE.

### 2.5 Event Bus

```csharp
// Central event dispatcher
public interface IEventBusDispatcher
{
    Task DispatchAsync(DomainEventEnvelope envelope, CancellationToken ct);
}

// Routes events to:
// 1. Webhook endpoints (HTTP POST)
// 2. Connectors (Slack message, email, etc.)
// 3. Plugin webhook subscriptions
// 4. GraphQL subscriptions
// 5. Workflow triggers (start workflow on event)
```

**Dead letter queue**: Failed events are stored for manual retry or investigation.
**Event replay**: Admin can replay events from a specific date (for recovery).

---

## 3. Sub-Phases (Phase 21)

### Phase 21A: Webhook v2
- Domain entities, CRUD, signing, delivery pipeline
- Exponential backoff retry, circuit breaker
- Delivery logs with status tracking
- **Verify**: End-to-end webhook delivery test

### Phase 21B: Connector Framework
- Connector definition registry
- Slack, Teams, Email, SMS, Custom HTTP executors
- Credential management (encrypted storage)
- Integration with workflow engine actions
- **Verify**: Send test message via each connector

### Phase 21C: OAuth2 Provider
- OAuth2 authorization server implementation
- Authorization code + client credentials flows
- Token management (issue, refresh, revoke)
- OIDC discovery endpoint
- **Verify**: OAuth2 flow with test client

### Phase 21D: Event Bus & Frontend
- Event bus dispatcher (routes to webhooks, connectors, plugins, GraphQL)
- Dead letter queue + event replay
- Frontend: Integration settings UI (webhooks, connectors, OAuth apps)
- **Verify**: `scripe build backend` + `scripe build frontend`

---

## 4. Permissions (Phase 21)

```
Integrations.Webhooks.View
Integrations.Webhooks.Create
Integrations.Webhooks.Update
Integrations.Webhooks.Delete
Integrations.Webhooks.TestDelivery
Integrations.Webhooks.ViewDeliveryLogs
Integrations.Connectors.View
Integrations.Connectors.Configure
Integrations.Connectors.Test
Integrations.OAuth.ViewApps
Integrations.OAuth.ManageApps
Integrations.EventBus.View
Integrations.EventBus.Replay
Integrations.DeadLetter.View
Integrations.DeadLetter.Retry
```

---

---

# Phase 22: Platform Polish

## 1. Overview

Phase 22 is the **final polish pass** across the entire platform. No new major features — this is about quality, performance, and UX refinement.

| Area | Focus |
|---|---|
| **Performance** | Query tuning, caching, CDN, bundle optimization |
| **Observability** | OpenTelemetry APM, distributed tracing, dashboards |
| **Nexus UX** | Plugin workspace polish, command palette, notification center |
| **Documentation** | Docs portal pages for all new features (7 languages) |
| **Migration** | Data migration scripts for existing tenants |

---

## 2. Performance Optimization

### Backend
- **Database**: Add missing indexes, review slow query logs, optimize EF queries with `AsNoTracking`, `Select` projections
- **Caching**: Redis cluster configuration, cache warm-up on startup, selective invalidation
- **API**: Response compression (Brotli), HTTP/2, ETag caching for GET endpoints
- **Background jobs**: Queue prioritization, concurrent worker tuning
- **GraphQL**: DataLoader optimization, persisted queries, response caching

### Frontend
- **Bundle**: Tree-shaking analysis, code splitting by route, dynamic imports for heavy components (React Flow, chart libraries)
- **Images**: Next.js Image optimization, WebP format, lazy loading
- **State**: TanStack Query cache tuning (stale times, garbage collection)
- **Rendering**: Server components where possible, streaming SSR for dashboard pages
- **CDN**: Static asset caching headers, immutable file hashing

---

## 3. Observability

### OpenTelemetry Integration
```
Traces: HTTP requests → ScripeMediator pipeline → DB queries → Redis → External calls
Metrics: Request count, latency p50/p95/p99, error rate, queue depth
Logs: Structured logging via Serilog → OpenTelemetry Logs → Export to Seq/Grafana Loki
```

### Monitoring Dashboards
- **Platform Health**: Request rate, error rate, latency, active connections
- **Database Health**: Query duration, connection pool, deadlocks
- **Background Jobs**: Queue depth, success/failure rate, execution time
- **Plugin Health**: Tier 2 plugin response times, error rates, data usage
- **Workflow Engine**: Execution throughput, failure rate, queue depth
- **Security**: Login attempts, blocked IPs, active sessions

---

## 4. Nexus UX Refinements

### Universal Command Palette (Cmd+K / Ctrl+K)
```
┌──────────────────────────────────────┐
│  🔍 Search commands, pages, data...  │
│──────────────────────────────────────│
│  📄 Navigate to...                   │
│     Dashboard                        │
│     Admins                           │
│     Workflows                        │
│  ⚡ Actions                          │
│     Create Admin                     │
│     Start Workflow                    │
│     Export Report                     │
│  🔌 Plugins                          │
│     CRM Dialer Settings              │
│     Analytics Pro                    │
│  📊 Reports                          │
│     Monthly Revenue                  │
│     User Growth                      │
└──────────────────────────────────────┘
```

### Notification Center
```
┌──────────────────────────┐
│  🔔 Notifications    3   │
│──────────────────────────│
│  ✅ Approval needed       │
│  Invoice #1234 requires   │
│  your approval            │
│  2 minutes ago            │
│──────────────────────────│
│  🔌 Plugin update         │
│  CRM Dialer v2.1          │
│  available                │
│  1 hour ago               │
│──────────────────────────│
│  ⚠️ Security alert        │
│  3 failed logins from     │
│  unknown IP               │
│  3 hours ago              │
└──────────────────────────┘
```

### Plugin Workspace Polish
- Smooth workspace transitions when switching to plugin workspaces
- Plugin loading skeletons matching Nexus theme
- Plugin error boundaries with graceful recovery UI
- Plugin health indicators in secondary rail

---

## 5. Documentation

All new features must have docs portal pages in 7 languages:

| Feature | Category | Languages |
|---|---|---|
| Plugin Architecture | `features/` | EN, AR, FR, RU, ZH, ES, DE |
| Marketplace | `features/` | All 7 |
| Workflow Engine | `features/` | All 7 |
| BI & Analytics | `features/` | All 7 |
| GraphQL API | `api-reference/` | All 7 |
| Enterprise Security | `security/` | All 7 |
| Integration Hub | `infrastructure/` | All 7 |
| Plugin SDK (Developer Docs) | `tutorials/` | EN, AR |

---

## 6. Migration Tooling

For existing tenants upgrading to enterprise features:

```bash
# Enable PII encryption for existing tenant data
scripe security enable-encryption --tenant <id> --fields "email,phone"

# Migrate audit logs to hash-chain format
scripe security migrate-audit-chain --tenant <id>

# Register existing module data sources for BI
scripe analytics register-sources --all

# Seed default dashboard templates
scripe analytics seed-templates
```

---

## 7. Sub-Phases (Phase 22)

### Phase 22A: Performance Optimization
- Backend query tuning, caching strategy, compression
- Frontend bundle analysis, code splitting, lazy loading
- **Verify**: Performance benchmarks (response times, bundle sizes)

### Phase 22B: Observability
- OpenTelemetry instrumentation across all modules
- Health check endpoints for new subsystems
- Monitoring dashboard configurations
- **Verify**: Traces visible in APM tool, metrics flowing

### Phase 22C: Nexus UX Refinements
- Universal command palette (Cmd+K)
- Notification center with real-time updates
- Plugin workspace transition polish
- Loading states, error boundaries, skeleton screens
- **Verify**: `scripe build frontend` + visual review

### Phase 22D: Documentation & Migration
- Docs portal pages for all 8 features in 7 languages
- Migration scripts for existing tenants
- API documentation updates (REST + GraphQL)
- **Verify**: `scripe build frontend` + `scripe validate-locales --docs`

---

---

# Final Phase Dependency Timeline

```
Week 1-4:   Phase 15 (Plugin Architecture) — CRITICAL PATH
Week 3-4:   Phase 20A-B (Security Domain + Encryption) — PARALLEL START
Week 5-8:   Phase 16 (Marketplace) + Phase 20C-D (IP/Geo + Sessions)
Week 7-12:  Phase 17 (Workflow Engine)
Week 9-12:  Phase 18 (BI Suite) — can overlap with 17
Week 11-14: Phase 19 (GraphQL Gateway)
Week 13-16: Phase 20E-F (Audit + Security Frontend)
Week 15-18: Phase 21 (Integration Hub)
Week 17-20: Phase 22 (Platform Polish)
```

Total estimated duration: **20 weeks** (5 months) with a team working in parallel.

---

# Complete File Count Estimate

| Phase | Backend Files | Frontend Files | Total |
|---|---|---|---|
| 15 — Plugins | ~60 | ~35 | ~95 |
| 16 — Marketplace | ~75 | ~40 | ~115 |
| 17 — Workflows | ~80 | ~55 | ~135 |
| 18 — Analytics | ~65 | ~50 | ~115 |
| 19 — GraphQL | ~40 | ~15 | ~55 |
| 20 — Security | ~70 | ~45 | ~115 |
| 21 — Integrations | ~55 | ~25 | ~80 |
| 22 — Polish | ~20 | ~30 | ~50 |
| **Total** | **~465** | **~295** | **~760** |

---

> **This is Part 8 of 8. All artifacts complete.**
>
> **Ready for your review. Confirm to proceed to implementation planning (task.md + implementation_plan.md).**
