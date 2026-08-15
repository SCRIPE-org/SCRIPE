# SCRIPE Enterprise Business Foundation — Ultimate Implementation Master Plan


> [!CAUTION]
> **SUPERSEDED FOR CURRENT EXECUTION — 2026-07-16.**  
> This file is retained for historical architecture/migration archaeology. Its old phase sequence does not govern the current Sports Operations OS roadmap. Any migration decision is valid only where restated by `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md` and the current authority stack.  
> In particular, the current canonical model separates **Party & Relationship Kernel** from **CRM**, preserves `CRM.PlatformSales` and `CRM.TenantCRM`, keeps SCRIPE platform subscriptions in **Entitlements**, places tenant sellable plans/prices in **Catalog & Pricing**, and places tenant-business money in **Finance**.


> **Release:** Release 1 — Enterprise Business Foundation
> **Status:** ✅ MASTER REFERENCE — LOCKED & APPROVED (2026-07-06)  
> **Version:** 1.3 — Blueprint Aligned + Dialog/Permission Sprint (2026-07-08)
> **Source Documents:**
> - [SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md)
> - [SCRIPE_AI_CONTEXT_MASTER.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_AI_CONTEXT_MASTER.md)
> - [SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md)
> - [SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md)

---

## 0. Executive Summary

SCRIPE is transitioning from a **pure SaaS infrastructure platform** (Identity, Entitlements, Compliance, Plugins, Marketplace) into a **full Enterprise Business Foundation** — the horizontal base required before any vertical (Football Academy OS, Healthcare, Real Estate, etc.) can be built correctly.

This plan covers:
1. **Gap Analysis** — What exists vs. what the blueprint requires
2. **Refactor Plan** — Extract misplaced concerns from Identity and Entitlements
3. **16 Horizontal Module Blueprints** — Complete entity maps, APIs, permissions, and dependencies
4. **Sports Core + Football Pack Vertical** — The first vertical module set
5. **Phased Execution Roadmap** — 11 phases in dependency order

> **Canonical source of truth:** All module missions and capability maps defer to [`SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md) §6.1–6.15 and the vertical direction documents at [`SCRIPE-Vertical/football-academy-os/`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/).

> [!IMPORTANT]
> **Governing Principle:** Refactor before build. No business module implementation begins before Phase 1 Foundation Refactor is complete. No vertical module begins before its horizontal dependencies are ready.

---

## 1. Current State — Gap Analysis

### 1.1 Existing Backend Modules (5)

| Module | Status | Entity Count | Notes |
|---|---|---|---|
| **Identity** | Production | 36 entities | Auth, admins, users, tenants, roles, permissions, settings, themes, workspaces. **ALSO contains:** SmtpEmailSender, TwilioSmsSender, DevEmailSender, DevSmsSender — these are Communication concerns trapped inside Identity. |
| **Entitlements** | Production | 67 entities | Editions, features, quotas, subscriptions, billing, payment gateways, Stripe/Paymob integration. **ALSO contains:** PlatformLead, LeadActivity, LeadCommunicationLog, TenantPlan, TenantPlanFeature, TenantPlanPrice, TenantPlanPromotion, PlatformCommission, CommissionInvoice, CommissionLedgerEntry — these are CRM/Catalog/Finance concerns trapped inside Entitlements. |
| **Compliance** | Production | ~5-10 entities | GDPR, consent, audit |
| **Plugins** | Foundation | ~5 entities | Plugin registry, lifecycle |
| **Marketplace** | Foundation | ~5 entities | Marketplace listings, not Release 1 focus |

### 1.2 Existing Frontend Modules (15)

| Module | Status | Sub-modules |
|---|---|---|
| auth | Production | Login, register, SSO |
| identity | Production | Admins, users, roles, permissions, tenants |
| entitlements | Production | Editions, features, subscriptions, billing |
| compliance | Production | GDPR, consent |
| messaging | **MISPLACED** | email-composer, message-templates, notification-sender, webhooks — should be Communication |
| customization | Production | Theme, branding |
| docs | Production | Documentation portal (7 languages) |
| ecosystem | Foundation | Platform ecosystem |
| home | Production | Dashboard |
| hotel | **REMOVE/FREEZE** | Vertical prototype — not Release 1 |
| marketplace | Foundation | Plugin marketplace |
| monitoring | Production | System health |
| plugins | Foundation | Plugin management |
| profile | Production | User profile |
| _template | Utility | Module template |

### 1.3 Critical Misplacements to Fix

```mermaid
flowchart TD
    subgraph Identity["Identity Module (CURRENT)"]
        AuthCore["✅ Auth, Admin, User, Tenant, Roles"]
        EmailSvc["❌ SmtpEmailSender"]
        SmsSvc["❌ TwilioSmsSender / DevSmsSender"]
        DevEmail["❌ DevEmailSender"]
    end

    subgraph Entitlements["Entitlements Module (CURRENT)"]
        EditionCore["✅ Editions, Features, Subscriptions"]
        PlatformLead["❌ PlatformLead, LeadActivity"]
        LeadComm["❌ LeadCommunicationLog"]
        TenantPlan["⚠️ TenantPlan, TenantPlanFeature"]
        Commission["❌ CommissionInvoice, CommissionLedger"]
        PlatformComm["❌ PlatformCommission"]
    end

    subgraph Targets["TARGET MODULES"]
        Communication["Communication Module"]
        CRM["CRM Module"]
        Catalog["Catalog Module"]
        Finance["Finance Module"]
    end

    EmailSvc -->|Extract| Communication
    SmsSvc -->|Extract| Communication
    DevEmail -->|Extract| Communication
    PlatformLead -->|Extract| CRM
    LeadComm -->|Extract| CRM
    TenantPlan -->|Fence then migrate| Catalog
    Commission -->|Extract| Finance
    PlatformComm -->|Extract| Finance
```

### 1.4 Missing Modules (15 to build)

| # | Module | Type | Phase | Blueprint Ref | Dependencies |
|---|---|---|---|---|---|
| 1 | **Communication** | Horizontal foundation | Phase 1 ✅ DONE | Blueprint §6.1 | Identity (actor), Entitlements (gates) |
| 2 | **Integrations** | Horizontal foundation | Phase 1 ✅ DONE | Blueprint §6.13 | Identity (actor), Entitlements (gates) |
| 3 | **Media** | Horizontal foundation | Phase 1 ✅ DONE | Not in §6 (cross-cutting) | Identity (actor), Entitlements (storage quota) |
| 4 | **Organization** | Business foundation | Phase 2 | Blueprint §6.2 | Identity (actor), Entitlements (quota) |
| 5 | **HRMS** | Business foundation | Phase 2 | Blueprint §6.3 | Organization, Identity (link contracts) |
| 6 | **CustomFields** | Business engine | Phase 2 | Blueprint §6.14 | Identity, Entitlements, entity contracts |
| 7 | **WorkManagement** | Business foundation | Phase 2 | Blueprint §6.6 | Identity, Organization (refs), Communication |
| 8 | **Analytics** | Business engine | Phase 2+ | Blueprint §6.8 | All modules emit contracts/events |
| 9 | **CRM** | Business module | Phase 3 | Blueprint §6.4 | Organization, HRMS, CustomFields, WorkManagement, Communication, Analytics |
| 10 | **Documents** | Business module | Phase 4 | Blueprint §6.5 | Media, Workflow, WorkManagement, CustomFields |
| 11 | **ServiceManagement** | Business module | Phase 5 | Blueprint §6.15 | CRM, Documents, WorkManagement, Workflow |
| 12 | **Scheduling/Booking** | Business engine | Phase 5.5 | Blueprint §6.12 | Organization, HRMS, Catalog, Communication |
| 13 | **Workflow** | Business engine | Phase 6 | Blueprint §6.7 | Identity, Organization, WorkManagement |
| 14 | **Catalog** | Business module | Phase 7 | Blueprint §6.9 | Entitlements (gates), CustomFields, Analytics |
| 15 | **Finance** | Business module | Phase 8 | Blueprint §6.10 | Catalog, Workflow, Communication, Integrations |
| 16 | **Inventory** | Business module | Phase 9 | Blueprint §6.11 | Catalog, Organization, Workflow |

---

## 2. Architecture Guardrails (Non-Negotiable)

> [!CAUTION]
> Violation of ANY of these rules constitutes an architecture failure. No exceptions.

### 2.1 Module Boundary Rules
- **NO cross-module EF navigation properties** — Use IDs, contracts, events, and read models
- **NO direct module-to-module references** — Use Core abstractions (interfaces, contracts, events)
- **Dependency flows inward** — Domain → Application → Infrastructure. Never reverse.
- **Each module owns its data** — No module reads another module's tables directly
- **No God modules** — Entitlements/Identity must NOT absorb new business concerns

### 2.2 Entity Rules
- ALWAYS inherit from `AuditableEntity`
- ALWAYS use `Guid` for IDs
- ALWAYS `string.Empty` for string defaults
- ALWAYS `virtual` navigation properties
- ALWAYS explicit enum integer values
- NEVER `List<T>` — use `ICollection<T>` or `IReadOnlyCollection<T>`
- NEVER `DateTime.Now` — use `DateTime.UtcNow`

### 2.3 Full-Stack Definition of Done
Every feature MUST have:
- Backend: Domain + Application + Infrastructure (3-project pattern)
- Frontend: Domain + Data + Presentation (sub-module pattern)
- Permissions seeded
- Feature gates registered
- Quotas registered (where relevant)
- Analytics events/contracts declared
- Localization keys (EN + AR)
- Docs portal page updated
- Tests (unit + integration)
- `scripe build backend` = 0 errors
- `scripe build frontend` = compiles

### 2.4 Naming Rules
- Use full business names: CRM, HRMS, Finance, Inventory — NEVER append "Lite"
- Official names: SCRIPE, Football Academy OS, Academy Operating System, Coach Intelligence
- Official contact: `support@scripe.org`
- Never personal names, emails, WhatsApp, LinkedIn, or Pitchmark branding in official docs

---

## 3. Phase 1 — Foundation Refactor

> **Objective:** Extract misplaced concerns. Fence legacy boundaries. Establish clean foundation for business modules.
> **Blocking:** ALL subsequent phases depend on Phase 1 completion.

### 3.1 Communication Module (NEW)

**Mission:** Own ALL message delivery — email, SMS, push, in-app notifications, templates, delivery logs, preferences, and channel configuration. Communication is a horizontal service consumed by every module.

#### 3.1.1 Extraction from Identity

| Source | File | Action |
|---|---|---|
| Identity.Infrastructure | [SmtpEmailSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/SmtpEmailSender.cs) | **MOVE** to Communication.Infrastructure |
| Identity.Infrastructure | [TwilioSmsSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TwilioSmsSender.cs) | **MOVE** to Communication.Infrastructure |
| Identity.Infrastructure | [DevEmailSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/DevEmailSender.cs) | **MOVE** to Communication.Infrastructure |
| Identity.Infrastructure | [DevSmsSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/DevSmsSender.cs) | **MOVE** to Communication.Infrastructure |
| Identity.Infrastructure | [SmsSettings.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Settings/SmsSettings.cs) | **MOVE** to Communication.Infrastructure |
| Identity.Application | Any `IEmailSender` / `ISmsSender` interfaces | **MOVE** contracts to Core.Application, implementations to Communication |
| Frontend | [messaging module](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/messaging) | **RENAME** to `communication`, restructure into sub-modules |

#### 3.1.2 Backend Structure

```
src/Modules/Communication/
├── Communication.Domain/
│   ├── Entities/
│   │   ├── MessageTemplate.cs          # Versioned, multi-channel templates
│   │   ├── MessageTemplateVersion.cs   # Immutable published versions
│   │   ├── SentMessageLog.cs           # Delivery audit trail
│   │   ├── NotificationPreference.cs   # Per-user/tenant channel preferences
│   │   ├── NotificationChannel.cs      # Email/SMS/Push/InApp/WhatsApp
│   │   ├── ChannelConfiguration.cs     # Provider config per tenant
│   │   └── DeliveryAttempt.cs          # Retry tracking
│   ├── Enums/
│   │   ├── MessageChannel.cs           # Email, SMS, Push, InApp, WhatsApp
│   │   ├── DeliveryStatus.cs           # Pending, Sent, Delivered, Failed, Bounced
│   │   ├── TemplateCategory.cs         # Auth, System, Business, Marketing
│   │   └── NotificationPriority.cs     # Critical, High, Normal, Low
│   ├── Interfaces/
│   │   ├── IMessageTemplateRepository.cs
│   │   ├── ISentMessageLogRepository.cs
│   │   └── INotificationPreferenceRepository.cs
│   └── Events/
│       ├── MessageSent.cs
│       ├── MessageDelivered.cs
│       ├── MessageFailed.cs
│       └── TemplatePublished.cs
├── Communication.Application/
│   ├── Commands/
│   │   ├── Templates/                  # CreateTemplate, UpdateTemplate, PublishTemplate
│   │   ├── Send/                       # SendEmail, SendSms, SendNotification, SendBulk
│   │   └── Preferences/               # UpdatePreferences
│   ├── Queries/
│   │   ├── Templates/                  # GetTemplates, GetTemplateById
│   │   ├── Logs/                       # GetSentMessages, GetDeliveryStatus
│   │   └── Preferences/               # GetPreferences
│   ├── DTOs/
│   ├── Mapping/
│   ├── Validators/
│   └── DependencyInjection.cs
└── Communication.Infrastructure/
    ├── Persistence/
    │   ├── CommunicationDbContext.cs
    │   └── EntityConfigurations/
    ├── Services/
    │   ├── SmtpEmailSender.cs          # FROM Identity
    │   ├── TwilioSmsSender.cs          # FROM Identity
    │   ├── DevEmailSender.cs           # FROM Identity
    │   ├── DevSmsSender.cs             # FROM Identity
    │   └── PushNotificationSender.cs   # NEW
    ├── BackgroundJobs/
    │   ├── MessageRetryJob.cs
    │   └── CommunicationSoftDeleteCleanupJob.cs
    └── DependencyInjection.cs
```

#### 3.1.3 Permissions
```
communication.templates.view
communication.templates.create
communication.templates.update
communication.templates.delete
communication.send.email
communication.send.sms
communication.send.notification
communication.send.bulk
communication.logs.view
communication.preferences.manage
communication.channels.configure
communication.export
```

#### 3.1.4 Feature Gates
```
Communication.Enabled
Communication.Email.Enabled
Communication.SMS.Enabled
Communication.Push.Enabled
Communication.InApp.Enabled
Communication.WhatsApp.Enabled
Communication.BulkSend.Enabled
Communication.Templates.Enabled
```

#### 3.1.5 Quotas
```
Communication.MessagesPerMonth
Communication.MaxTemplates
Communication.WhatsAppSessions
Communication.BulkRecipientsMax
```

#### 3.1.6 Identity Adapter
After extraction, Identity will consume Communication through a `Core.Application` contract:
```csharp
// In Core.Application (shared)
public interface IMessageDispatcher
{
    Task SendAsync(MessageRequest request, CancellationToken ct = default);
}

// Identity uses IMessageDispatcher for:
// - Welcome emails
// - Password reset
// - OTP delivery
// - Tenant invitation
// - Admin notifications
```

---

### 3.2 Integrations Module (NEW)

**Mission:** Own machine-to-machine integration: API keys, outgoing webhooks, incoming webhooks, event routing, and external system connections.

#### 3.2.1 Extraction Notes
- Webhook configurations currently in Entitlements/Identity need to move here
- API key management (if any exists in Identity) moves here
- **Communication does NOT own webhooks** — Integrations does

#### 3.2.2 Domain Entities
```
IntegrationConnection     # Named connection to external system
ApiKey                    # Tenant-scoped API key with permissions
OutgoingWebhook           # Webhook endpoint subscribed to events
IncomingWebhook           # External system → SCRIPE event endpoint
WebhookDeliveryLog        # Delivery attempt audit
IntegrationEvent          # Normalized event from external source
EventSubscription         # Which events trigger which webhooks
WebhookSecret             # HMAC signing secrets
```

#### 3.2.2 Permissions
```
integrations.connections.view / create / update / delete
integrations.apikeys.view / create / revoke
integrations.webhooks.view / create / update / delete
integrations.events.view
integrations.export
```

---

### 3.3 Media Module (NEW)

**Mission:** Own raw binary file storage — upload, download, streaming, temporary links, virus scanning hooks, storage quota enforcement, and provider abstraction (local, S3, Azure Blob, GCS).

#### 3.3.1 Domain Entities
```
MediaFile                 # File metadata (name, type, size, hash, provider key)
MediaFolder               # Optional folder organization
MediaUploadSession        # Chunked upload tracking
MediaAccessGrant          # Temporary link generation
StorageProvider           # Provider configuration per tenant
```

#### 3.3.2 Key Rule
**Media ≠ Documents.** Media owns raw binary storage. Documents (Phase 4) owns business semantics (versioning, approval, expiry, requirements). Documents *consumes* Media for storage.

---

### 3.4 Entitlements Boundary Fence

**Mission:** Fence existing Entitlements entities that will eventually migrate to CRM/Catalog/Finance. Do NOT move them yet — just document the boundaries and add code comments.

| Entity | Current Owner | Future Owner | Fence Action |
|---|---|---|---|
| `PlatformLead` | Entitlements | CRM.PlatformSales | Add `// FENCE: Future CRM.PlatformSales` comment. Do not add new features. |
| `LeadActivity` | Entitlements | CRM.PlatformSales | Same |
| `LeadCommunicationLog` | Entitlements | CRM.PlatformSales | Same |
| `TenantPlan` | Entitlements | Catalog | Fence. Future migration to Catalog.CustomerPlan |
| `TenantPlanFeature` | Entitlements | Catalog | Same |
| `TenantPlanPrice` | Entitlements | Catalog | Same |
| `TenantPlanPromotion` | Entitlements | Catalog | Same |
| `TenantPlanVersion` | Entitlements | Catalog | Same |
| `CommissionInvoice` | Entitlements | Finance | Same |
| `CommissionLedgerEntry` | Entitlements | Finance | Same |
| `PlatformCommission` | Entitlements | Finance | Same |
| `Invoice` (Platform) | Entitlements | **STAYS** | Platform billing stays in Entitlements |
| `TenantSubscription` | Entitlements | **STAYS** | Platform subscription stays |
| `UserSubscription` | Entitlements | **STAYS** | User-level platform subscription stays |

> [!WARNING]
> **DO NOT MOVE these entities in Phase 1.** Only fence them with comments and documentation. Actual migration happens when CRM (Phase 3), Catalog (Phase 7), and Finance (Phase 8) are ready to receive them.

---

### 3.5 Analytics Foundation (Phase 1 contracts only)

Every module from Phase 1 onward must declare analytics contracts. The Analytics foundation starts in Phase 1 with:

```
MetricDefinition          # What can be measured
MetricEvent               # Something happened that affects a metric
```

Full Analytics module is built in Phase 2 and expanded in Phase 10.

---

### 3.6 Phase 1 Frontend Changes

| Change | Action |
|---|---|
| `messaging` module → `communication` | Rename directory, update imports, update `module-registry.ts` |
| Add `integrations` module | New sub-module structure |
| Add `media` module | New sub-module structure |
| Update navigation | Add Communication, Integrations, Media menu items |
| Update permissions | Add new permission constants |
| Update `api-endpoints.ts` | Add new module endpoints |
| Update `.env` | Add new module API URLs |

---

## 4. Phase 2 — Business Foundation Kernel

> **Objective:** Build the horizontal primitives every business module needs — branches, staff, custom fields, tasks/notes/comments, and analytics foundation.

### 4.1 Organization Module (NEW)

**Mission:** Own operational hierarchy — branches, departments, teams, locations, and branch quota allocation.

#### 4.1.1 Domain Entities
```
Branch                    # Operational unit within tenant
BranchSettings            # Per-branch configuration
Department                # Functional org unit within branch
Team                      # Work group within department
Location                  # Physical/logical place
BranchQuotaAllocation     # Quota allocation from tenant ceiling
OrganizationChart         # Reporting hierarchy
```

#### 4.1.2 Key Architectural Rule
```
Branch ≠ SubTenant.
Branch = operational/access/reporting boundary INSIDE a tenant.
SubTenant = commercial/workspace boundary with its own subscription.
```

#### 4.1.3 Branch Quota Model
```
Tenant quota = upper limit
Branch allocation = carved from tenant quota
Sum(branch allocations) ≤ tenant quota
Unallocated quota = available to any branch or head office
```

#### 4.1.4 Permissions
```
organization.branches.view / create / update / delete
organization.departments.view / create / update / delete
organization.teams.view / create / update / delete
organization.locations.view / create / update / delete
organization.quotas.manage
organization.chart.view / manage
organization.export
```

---

### 4.2 HRMS Module (NEW)

**Mission:** Own employee/staff profiles, employment records, branch assignments, and the link between Identity admin accounts and business staff records.

#### 4.2.1 Domain Entities
```
StaffMember               # Employee profile (NOT a login identity)
StaffBranchAssignment     # Multi-branch assignment
EmploymentRecord          # Employment history
StaffDocument             # Staff document links (uses Documents module)
StaffRole                 # Business role (Manager, Specialist, etc.)
StaffContactInfo          # Work contact details
```

#### 4.2.2 Key Architectural Rule
```
StaffMember ≠ Admin (Identity)
StaffMember is a business profile.
Admin is a login identity.
An Admin MAY be linked to a StaffMember via a Guid reference.
A StaffMember MAY exist without any login (non-digital employee).
```

#### 4.2.3 Permissions
```
hrms.staff.view / create / update / delete
hrms.staff.sensitive.view
hrms.assignments.manage
hrms.employment.view / manage
hrms.export
```

---

### 4.3 CustomFields Module (NEW)

**Mission:** Own tenant-configurable field definitions per entity type — with type validation, sensitivity flags, visibility/permission rules, searchable/reportable flags, export masking, and audit.

#### 4.3.1 Domain Entities
```
CustomFieldDefinition     # Field metadata (name, type, entity type, tenant)
CustomFieldValue          # Stored value per entity instance
CustomFieldGroup          # Logical grouping of fields
CustomFieldOption         # Options for Select/MultiSelect types
CustomFieldRule           # Validation/visibility rules
```

#### 4.3.2 Supported Field Types
Text, Long Text, Number, Decimal, Money, Date, DateTime, Boolean, Select, Multi-Select, Lookup, File Reference, Phone, Email, URL, Restricted JSON

#### 4.3.3 Why This Exists
Without CustomFields, every module stores random `MetadataJson` columns creating security holes, slow queries, broken reports, and unmaintainable migrations.

---

### 4.4 WorkManagement Module (NEW)

**Mission:** Own generic work primitives — tasks, notes, comments, tags, timeline entries, and entity relationship links. Every business module uses these primitives instead of building isolated versions.

#### 4.4.1 Domain Entities
```
WorkTask                  # Generic task with status, assignee, due date
WorkNote                  # Free-form note on any entity
WorkComment               # Threaded comment on any entity
WorkTag                   # Tag/label system
WorkTimeline              # Audit/activity timeline per entity
EntityRelation            # Generic entity-to-entity relationship link
WorkAttachment            # File attachment link (via Media)
```

#### 4.4.2 Key Rule
**NEVER** build tasks/notes/comments separately in each module. ALL modules consume WorkManagement primitives via entity type + entity ID references.

#### 4.4.3 Permissions
```
workmanagement.tasks.view / create / update / delete / assign
workmanagement.notes.view / create / update / delete
workmanagement.comments.view / create / update / delete
workmanagement.tags.manage
workmanagement.timeline.view
workmanagement.export
```

---

### 4.5 Analytics Module Foundation (Phase 2 depth)

**Mission:** Own dashboards, metrics, widgets, saved reports, report builder foundation, exports, snapshots, and permission-aware analytics.

#### 4.5.1 Domain Entities
```
MetricDefinition          # What can be measured (code, category, type, scale)
MetricEvent               # Something happened (emitted by any module)
Dashboard                 # User/tenant dashboard definition
DashboardWidget           # Widget on a dashboard
ReportDefinition          # Report template/definition
ReportColumn              # Column in a report
ReportFilter              # Filter on a report
SavedView                 # User-saved filter/view combination
ExportJob                 # Async export job (PDF, Excel, CSV)
AggregationSnapshot       # Pre-computed aggregation for performance
WidgetPermission          # Per-widget access control
```

#### 4.5.2 Every Module Must Declare
- Metric events
- KPI cards
- Dashboard widgets
- Reportable fields
- Exportable fields
- Field-level restrictions in reports
- Branch/team/user filters
- Time-period filters
- Drill-down routes

---

## 5. Phase 3 — CRM

> **Objective:** Build the commercial relationship engine with dual bounded areas: PlatformSales (SCRIPE selling to tenants) and TenantCRM (tenants selling to their customers).

### 5.1 CRM Module (NEW)

**Mission:** Own leads, accounts, contacts, opportunities, sales activities, and conversion flows for both platform and tenant contexts.

#### 5.1.1 Domain Entities

**PlatformSales Bounded Area:**
```
PlatformLead              # MIGRATED from Entitlements
PlatformProspectCompany   # Company behind the lead
PlatformSalesActivity     # Sales actions on platform leads
PlatformLeadConversion    # Lead → Tenant conversion record
```

**TenantCRM Bounded Area:**
```
TenantLead                # Tenant's own leads (NOT in Identity/Entitlements!)
Account                   # Customer company/individual
Contact                   # Person related to account
AccountContact            # Many-to-many relationship
Opportunity               # Sales opportunity with pipeline stages
OpportunityStage          # Configurable pipeline stages
CrmActivity               # Sales activities (calls, emails, meetings)
LeadConversionRecord      # Lead → Account+Contact+Opportunity
CrmSource                 # Lead source tracking
AccountBranchRelationship # Multi-branch account assignment
```

#### 5.1.2 Critical Migration from Entitlements
When CRM is ready, these entities migrate FROM Entitlements:
- `PlatformLead` → `CRM.PlatformSales.PlatformLead`
- `LeadActivity` → `CRM.PlatformSales.PlatformSalesActivity`
- `LeadCommunicationLog` → `CRM.PlatformSales.PlatformLeadCommunicationLog`

#### 5.1.3 Anti-Patterns
- **DO NOT** store platform leads in Entitlements long-term
- **DO NOT** reuse tenant CRM Account as the Tenant entity
- **DO NOT** allow tenants to see PlatformSales data
- **DO NOT** use Contact as login identity (Contact is CRM, User is Identity)
- **DO NOT** put TenantLead in Identity — it belongs to CRM

#### 5.1.4 Core Business Flows

**Platform Lead → Tenant Conversion:**
```
PlatformSalesAdmin → CRM.PlatformSales: Create/qualify PlatformLead
CRM → Entitlements: Resolve PlatformEdition
CRM → Tenancy: Create Tenant
Tenancy → Identity: Create Tenant Admin invite
Tenancy → Entitlements: Create PlatformSubscription
CRM → Communication: Send welcome messages
```

**Tenant Lead → Account/Contact/Opportunity:**
```
TenantAdmin → CRM.TenantCRM: Create TenantLead
CRM → Organization: Validate branch/team scope
CRM → WorkManagement: Create timeline item
CRM → Analytics: Emit LeadCreated metric
Admin → CRM: Convert lead
CRM: Create Account + Contact + Opportunity
CRM → Analytics: Emit LeadConverted metric
```

---

## 6. Phase 4 — Documents

> **Objective:** Business document management with versioning, requirements, approval, expiry, and access control.

### 6.1 Documents Module (NEW)

#### 6.1.1 Domain Entities
```
Document                  # Business document record
DocumentVersion           # Immutable version of a document
DocumentRequirement       # Required document for an entity type
DocumentRequirementRule   # Rules for when requirement applies
DocumentVisibilityRule    # Who can see the document
DocumentApproval          # Approval decision record
DocumentAccessGrant       # Temporary access grant
DocumentRelatedEntity     # Link to any business entity
DocumentCategory          # Document categorization
DocumentExpiryRule        # Expiry policy
```

#### 6.1.2 Key Rule
**Document ≠ Media.** Documents owns business semantics. Media owns binary storage. Documents calls Media to store/retrieve files.

---

## 7. Phase 5 — ServiceManagement

> **Objective:** Generic service request/case engine with SLA, escalation, and cross-module links.

### 7.1 ServiceManagement Module (NEW)

#### 7.1.1 Domain Entities
```
ServiceRequest            # Case/ticket/request
ServiceCaseType           # Configurable case types
ServiceCaseStatus         # Status lifecycle
ServicePriority           # Priority levels
ServiceRequester          # Who raised the request
ServiceAssignment         # Who is handling it
ServiceSlaPolicyReference # SLA policy link
ServiceEscalation         # Escalation record
ServiceCaseDocumentLink   # Document attachment
ServiceCaseResolution     # Resolution record
```

#### 7.1.2 Anti-Patterns
- **DO NOT** make it only support tickets — it is a generic case engine
- **DO NOT** put comments implementation here — use WorkManagement
- **DO NOT** hardcode statuses per vertical — statuses are configurable

---

## 8. Phase 6 — Workflow / Approvals

> **Objective:** Business process definitions, approval policies, status transitions, delegation, escalation, and decision audit.

### 8.1 Workflow Module (NEW)

#### 8.1.1 Domain Entities
```
WorkflowDefinition        # Process template
WorkflowStep              # Step in a workflow
WorkflowTransition        # Transition between steps
WorkflowCondition         # Guard condition on transition
ApprovalPolicy            # Who can approve, under what rules
ApprovalRequest           # Pending approval
ApprovalDecision          # Approve/reject record with reason
ApproverRule              # Dynamic approver resolution
ApprovalDelegation        # Delegation of approval authority
WorkflowExecution         # Running instance of workflow
WorkflowStatusHistory     # Audit trail of status changes
```

#### 8.1.2 Key Rule
Release 1 builds a stable engine. Visual builder is deferred. Do NOT allow approver to approve their own sensitive action.

---

## 9. Phase 7 — Catalog

> **Objective:** Define what can be sold — products, services, packages, offerings, price books, customer plans, and subtenant packages.

### 9.1 Catalog Module (NEW)

#### 9.1.1 Domain Entities
```
CatalogItem               # Base sellable item
Product                   # Physical/digital product
Service                   # Service offering
Package                   # Bundle of products/services
Offering                  # Tenant-facing purchasable offering
PriceBook                 # Named price list
Price                     # Price entry in a price book
TaxCategory               # Tax classification
DiscountRule              # Discount policy
CustomerPlan              # MIGRATED from Entitlements.TenantPlan
SubTenantPackage          # Package for subtenant provisioning
OfferingFeature           # Feature included in offering
```

#### 9.1.2 Critical Migration from Entitlements
When Catalog is ready:
- `TenantPlan` → `Catalog.CustomerPlan`
- `TenantPlanFeature` → `Catalog.CustomerPlanFeature`
- `TenantPlanPrice` → `Catalog.CustomerPlanPrice`
- `TenantPlanPromotion` → `Catalog.CustomerPlanPromotion`

**PlatformEdition STAYS in Entitlements** — it is platform-level, not tenant-business-level.

---

## 10. Phase 8 — Finance

> **Objective:** Tenant-to-customer business billing — invoices, payments, receipts, refunds, commissions, settlements, gateway connections.

### 10.1 Finance Module (NEW)

#### 10.1.1 Domain Entities
```
CustomerInvoice           # Tenant's invoice to their customer
CustomerInvoiceLine       # Line item
CustomerPayment           # Payment received
Receipt                   # Payment receipt
Refund                    # Refund issued
CreditNote                # Credit note
CommissionRule            # Commission calculation rule
CommissionEntry           # Calculated commission
SettlementRecord          # Settlement with providers
PaymentGatewayConnection  # Tenant's payment gateway config
TaxRule                   # Tax calculation rules
FinanceAccountReference   # Future ledger readiness
```

#### 10.1.2 Critical Migration from Entitlements
When Finance is ready:
- `CommissionInvoice` → `Finance.CommissionInvoice`
- `CommissionLedgerEntry` → `Finance.CommissionEntry`
- `PlatformCommission` → `Finance.PlatformCommissionRule`

**Platform billing (Invoice, PaymentTransaction) STAYS in Entitlements.**

---

## 11. Phase 9 — Inventory

> **Objective:** Stock operations — warehouses, stock locations, balances, movements, transfers, adjustments, reservations, expiry tracking.

### 11.1 Inventory Module (NEW)

#### 11.1.1 Domain Entities
```
Warehouse                 # Storage facility
StockLocation             # Location within warehouse
InventoryItem             # Item in stock (linked to Catalog)
StockBalance              # Current quantity
StockMovement             # In/out movement record
StockTransfer             # Transfer between locations
StockAdjustment           # Manual adjustment with reason
StockReservation          # Reserved stock for orders
Batch                     # Batch tracking (optional)
SerialNumber              # Serial tracking (optional)
ExpiryRecord              # Expiry date tracking
```

---

## 12. Phase 10 — Advanced Analytics

> **Objective:** User-configurable dashboards, report builder, scheduled reports, PDF/Excel exports, snapshots.

This phase expands the Analytics module built in Phase 2 with:
- User-configurable dashboard builder
- Report builder with column/filter selection
- Saved reports with scheduling
- PDF/Excel export with branding
- Advanced permissions and field masking
- Cross-module aggregation snapshots

---

## 13. Sports Core + Football Pack (Vertical)

> **Objective:** The first vertical module set. Runs IN PARALLEL with horizontal phases once Phase 2 is complete. Depends on Organization, HRMS, Communication, Analytics, and WorkManagement.

### 13.1 Architecture Hierarchy

```mermaid
flowchart TD
    SCRIPE["SCRIPE Platform (Horizontal)"]
    SCRIPE --> Identity
    SCRIPE --> Entitlements
    SCRIPE --> Communication
    SCRIPE --> Organization
    SCRIPE --> HRMS
    SCRIPE --> Analytics
    SCRIPE --> WorkManagement
    SCRIPE --> CRM
    SCRIPE --> Documents
    
    SportsCore["Sports Core Module (Vertical Foundation)"]
    SCRIPE --> SportsCore
    
    SportsCore --> Sport["Sport Registry"]
    SportsCore --> Season["Season Management"]
    SportsCore --> Program["Training Programs"]
    SportsCore --> AgeGroup["Age Group System"]
    SportsCore --> Squad["Squad Management"]
    SportsCore --> Player["Player Registry"]
    SportsCore --> Guardian["Guardian Relationships"]
    SportsCore --> Session["Training Sessions"]
    SportsCore --> Attendance["Attendance System"]
    SportsCore --> Evaluation["Evaluation Engine"]
    SportsCore --> Metrics["Metric Library"]
    SportsCore --> DevPlan["Development Plans"]
    
    FootballPack["Football Intelligence Pack"]
    SportsCore --> FootballPack
    
    FootballPack --> Position["Football Positions"]
    FootballPack --> RoleStyle["Role Styles"]
    FootballPack --> Formation["Formations"]
    FootballPack --> PitchZone["Pitch Zones"]
    FootballPack --> Trial["Position Trial Engine"]
    FootballPack --> FitScore["Position Fit Scoring"]
    FootballPack --> Baseline["Fixed Position Baselines"]
    FootballPack --> FBTemplate["Football Eval Templates"]
```

### 13.2 Sports Core Domain Entities

```
Sport                     # General sports registry (Football first)
Season                    # Academic/sport season
Program                   # Training product (U12 Elite, Weekend Fundamentals)
AgeGroup                  # U7/U9/U11/U13/U15/U17 etc.
Squad                     # Training/team group
Player                    # Athlete profile (NOT a User identity)
GuardianRelationship      # Parent/guardian (data only, no login in MVP)
CoachSportProfile         # Sports profile linked to StaffMember
TrainingSession           # Planned/completed session
SessionAttendance         # Per-player per-session attendance
Evaluation                # Submitted evaluation instance
EvaluationMetricValue     # Metric value within evaluation
MetricDefinition          # Reusable metric definition
DevelopmentPlan           # Player improvement plan
DevelopmentTask           # Actionable task in plan
OfflineSyncEnvelope       # Mobile sync unit
```

### 13.3 Football Pack Domain Entities

```
FootballPosition          # GK, CB, FB/WB, DM, CM, AM, Winger, ST
FootballRoleStyle         # Inverted winger, Ball-playing CB, etc.
Formation                 # 4-3-3, 4-2-3-1, 3-5-2, etc.
PitchZone                 # Field zones for evaluation context
PlayerSegment             # Time/position segment during session
PositionTrial             # Multi-session trial for player at position
PositionFitScore          # Computed/reviewed fit score
FixedPositionBaseline     # Approved fixed position with baselines
```

### 13.4 Scoring Engine

```
WeightedMetricScore = Σ(metricValueNormalized × metricWeight) / Σ(metricWeight)
EvidenceCompleteness = observedContexts / totalContexts × min(1, sessions / required)
ConsistencyScore = 1 - normalizedVariance(recentSessions)
TrendScore = slope(recentMetricScores over window)
TrialConfidence = weighted(EvidenceCompleteness, ConsistencyScore, evaluatorCoverage, recency)
PositionFitScore = WeightedMetricScore × TrialConfidence × contextFlags
```

### 13.5 Position Trial State Machine

```
Draft → Active → EvidenceBuilding → ReadyForReview
ReadyForReview → Fixed (approve) → DevelopmentPlanCreated
ReadyForReview → Extended (more evidence needed) → EvidenceBuilding
ReadyForReview → AlternativeSuggested → Draft (new position)
ReadyForReview → Rejected → [end]
NeedsMoreEvidence → EvidenceBuilding
```

### 13.6 Metric Library (100+ metrics across 10 categories)

| Category | Count | Examples |
|---|---|---|
| Universal Technical | 7 | First touch, Short passing, Dribbling, Weak-foot, Shooting |
| Universal Tactical | 7 | Scanning, Positioning, Decision speed, Pressing response |
| Universal Physical | 7 | Acceleration, Top speed, Agility, Stamina, Strength |
| Universal Mental | 7 | Concentration, Coachability, Resilience, Discipline |
| Goalkeeper | 7 | Handling, Shot stopping, Distribution, Cross claiming |
| Center Back | 7 | Aerial duels, Line control, 1v1 defending, Progressive passing |
| Fullback/Wingback | 7 | Overlap timing, Crossing, Recovery runs, Channel awareness |
| Defensive Mid | 7 | Screening, Interceptions, Ball circulation, Press resistance |
| Central Mid | 7 | Tempo control, Passing range, Support triangles, Late runs |
| Attacking Mid | 7 | Between-lines, Final pass, Chance creation, Creativity |
| Winger | 7 | 1v1 attacking, Crossing/cutback, Inside/outside decision |
| Striker | 7 | Finishing, Movement in box, Hold-up, Pressing trigger |

### 13.7 Flutter Coach App (Parallel Track)

The Flutter coach app is built alongside the web portal and requires:
- Offline-first architecture with idempotent sync envelopes
- Local SQLite storage for assigned data
- Attendance capture with bulk-friendly UX
- Quick/detailed evaluation forms
- Pitch builder with drag-drop player positioning
- Position trial evidence capture
- Conflict resolution on sync

---

## 14. Module Dependency Matrix

```mermaid
flowchart LR
    subgraph Phase1["Phase 1 - Foundation Refactor"]
        Communication
        Integrations
        Media
    end

    subgraph Phase2["Phase 2 - Business Kernel"]
        Organization
        HRMS
        CustomFields
        WorkManagement
        AnalyticsF["Analytics Foundation"]
    end

    subgraph Phase3["Phase 3 - CRM"]
        CRM
    end

    subgraph Phase4to6["Phase 4-6"]
        Documents
        ServiceMgmt["ServiceManagement"]
        Workflow
    end

    subgraph Phase7to9["Phase 7-9"]
        Catalog
        Finance
        Inventory
    end

    subgraph Vertical["Vertical (after Phase 2)"]
        SportsCore["Sports Core"]
        FootballPack["Football Pack"]
    end

    Communication --> Organization
    Communication --> CRM
    Communication --> Documents
    Organization --> HRMS
    Organization --> CRM
    HRMS --> CRM
    CustomFields --> CRM
    CustomFields --> Documents
    WorkManagement --> CRM
    WorkManagement --> Documents
    WorkManagement --> ServiceMgmt
    CRM --> ServiceMgmt
    Documents --> ServiceMgmt
    Media --> Documents
    Workflow --> Documents
    Workflow --> Finance
    Workflow --> Inventory
    Catalog --> Finance
    Catalog --> Inventory
    Organization --> Inventory
    
    Organization --> SportsCore
    HRMS --> SportsCore
    AnalyticsF --> SportsCore
    SportsCore --> FootballPack
```

---

## 15. Execution Roadmap Summary

| Phase | Name | Modules | Complexity | Status | Prerequisites | Blueprint Ref |
|---|---|---|---|---|---|---|
| **Sprint 0** | Architecture & Planning | — | 1-2 weeks | ✅ DONE | This document approved | Blueprint §1 |
| **Phase 1** | Foundation Refactor | Communication, Integrations, Media, Entitlements Fence | High | ✅ DONE | Sprint 0 | Blueprint §6.1, §6.13 |
| **Phase 2** | Business Kernel | Organization, HRMS, CustomFields, WorkManagement, Analytics Foundation | Very High (5 new modules) | 🔵 NEXT | Phase 1 | Blueprint §6.2, §6.3, §6.6, §6.8, §6.14 |
| **Phase 2.V** | Sports Vertical Start | Sports Core, Football Pack | Very High (complex domain) | ⚪ PLANNED | Phase 2 | AI Context Master §13 |
| **Phase 3** | CRM | CRM (PlatformSales + TenantCRM) | High | ⚪ PLANNED | Phase 2 | Blueprint §6.4 |
| **Phase 4** | Documents | Documents | Medium | ⚪ PLANNED | Phase 1 (Media), Phase 6 | Blueprint §6.5 |
| **Phase 5** | ServiceManagement | ServiceManagement | Medium | ⚪ PLANNED | Phase 3, Phase 4 | Blueprint §6.15 |
| **Phase 5.5** | Scheduling/Booking | Scheduling/Booking | Medium | ⚪ PLANNED | Organization, HRMS, Catalog, Communication | Blueprint §6.12 |
| **Phase 6** | Workflow | Workflow / Approvals | Medium-High | ⚪ PLANNED | Phase 2 | Blueprint §6.7 |
| **Phase 7** | Catalog | Catalog | Medium | ⚪ PLANNED | Phase 2 | Blueprint §6.9 |
| **Phase 8** | Finance | Finance | High | ⚪ PLANNED | Phase 7 (Catalog) | Blueprint §6.10 |
| **Phase 9** | Inventory | Inventory | Medium | ⚪ PLANNED | Phase 7, Phase 2 (Organization) | Blueprint §6.11 |
| **Phase 10** | Advanced Analytics | Analytics Expansion | Medium | ⚪ PLANNED | Phase 2 (Analytics Foundation) | Blueprint §6.8 |

---

## 16. Verification Plan

### Automated Verification
```bash
# After EVERY module implementation:
scripe build backend          # MUST be 0 errors
scripe build frontend         # MUST compile
scripe test backend           # All tests pass
scripe test frontend          # All tests pass
scripe check                  # Full quality gate
scripe arch-check             # Architecture compliance
scripe validate-locales       # EN↔AR parity
```

### Per-Phase Verification
- **Phase 1:** Identity still builds after extraction. Communication sends emails/SMS correctly. No broken auth flows.
- **Phase 2:** Organization branch hierarchy works. HRMS staff profiles link to Identity admins. CustomFields can add fields to any entity. WorkManagement tasks appear on any entity.
- **Phase 3:** CRM leads convert to accounts/contacts. PlatformSales remains isolated from TenantCRM.
- **Phase 2.V:** Sports Core entities persist correctly. Football Pack scoring engine produces correct PositionFitScores. Position Trial state machine transitions are validated.

---

## ✅ Locked Architecture Decisions (Approved 2026-07-06)

> [!IMPORTANT]
> These decisions are locked. They may only be changed by a new explicit Decision Record that supersedes this one. No implementation may contradict them.

### Decision 1 — OpenWA Deployment Mode
**LOCKED: Separate Adapter Service**

OpenWA will run as an **isolated microservice adapter** — a separate process that communicates with the SCRIPE API over HTTP/events. It is NOT embedded in the API process and NOT a plugin.

**Rationale:**
- Runtime isolation: OpenWA restarts/crashes don't affect SCRIPE API
- Independent deployment, scaling, and upgrades
- Cleaner security boundary (tenant credential isolation)
- SCRIPE API integrates via the `Integrations` module (webhook/event contracts), NOT direct code coupling
- OpenWA Adapter publishes events to the SCRIPE event bus; Communication module routes them

**Architecture:**
```
WhatsApp Cloud / OpenWA Library
        ↓
  OpenWA Adapter Service (separate process)
        ↓  (HTTP POST → SCRIPE Integrations API)
  Integrations Module (SCRIPE)
        ↓  (normalized IntegrationEvent on internal bus)
  Communication Module (routes to CRM/ServiceManagement)
```

---

### Decision 2 — Database Mode
**LOCKED: Single Database Now, Architecture Must Be Multi-Ready Always**

- **Current mode:** Single database — all modules share one connection string
- **Architecture requirement:** Every module MUST be built as if multi-database is one config change away
- **Rules that enforce multi-readiness:**
  - Each module has its own `DbContext` — never share DbContext across modules
  - No cross-module EF navigation properties (already ruled by boundary rules)
  - No cross-module DB joins — only ID references and API/event contracts
  - Connection string per module must be a valid config key even in single mode
  - Migrations live in `Migrations/{Provider}/` per module subfolder
  - Switching to `"Database": { "Mode": "Multi" }` in appsettings must work without code changes

---

### Decision 3 — Frontend `messaging` Module Strategy
**LOCKED: Selective preservation + rewrite to Communication domain model**

After reviewing the existing sub-modules (`email-composer`, `message-templates`, `notification-sender`, `webhooks`):

- **Keep and adapt:** Any working UI components for template editing, message preview, and send forms — they are valuable UI work
- **Rewrite data layer:** All services, repositories, mappers, and models MUST be rewritten to match the new `Communication` domain model (new entities, new API contracts)
- **Rename:** Module directory renamed from `messaging` to `communication`
- **Restructure sub-modules:**
  - `email-composer` → merged into `communication/message-composer` (multi-channel aware)
  - `message-templates` → `communication/templates` (new domain model)
  - `notification-sender` → `communication/send` (unified send sub-module)
  - `webhooks` → **DELETED from communication** — moves to new `integrations` module
- `module-registry.ts`, `api-endpoints.ts`, `permissions.ts`, and DI container all updated

---

## Previously Open Questions — Now Resolved

| # | Question | Resolution |
|---|---|---|
| 1 | OpenWA deployment mode | ✅ Separate adapter service — see Decision 1 |
| 2 | Database mode | ✅ Single now, multi-ready always — see Decision 2 |
| 3 | Frontend messaging sub-modules | ✅ Selective preserve + rewrite — see Decision 3 |

---

## Phase Execution Protocol

> [!IMPORTANT]
> **The review-gate workflow is mandatory for every phase.**

```
For each phase:
  1. Agent creates Phase N Super Plan (separate artifact)
  2. User reviews Phase N Super Plan → Approves or requests changes
  3. Agent executes Phase N implementation (using scripe CLI as primary tool)
  4. Agent verifies: scripe build + tests + arch-check + locale validation
  5. Agent creates Phase N Walkthrough (summary of what was done)
  6. User reviews Phase N result → Approves or requests fixes
  7. Move to Phase N+1 Super Plan
```

**CLI-first rule:** Always prefer `scripe` CLI commands for scaffolding, migrations, code generation, builds, and quality checks. Only write code manually when the CLI cannot handle the task.

---

## Appendix A — Full Module Registry (All 16 Horizontal Modules)

> **Authority:** Each entry's mission and capability map are governed by the [Ultimate Master Blueprint v3](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md). The implementation entity names in this plan are MORE detailed than the blueprint's placeholders.

### Layer 0 — Core Platform (DO NOT EXPAND)

| Module | Mission | Status | Do Not Touch Rule |
|---|---|---|---|
| **Identity** | Auth, admins, users, tenants, roles, permissions | Production | Remove comms/CRM concerns only. No new business concerns. |
| **Entitlements** | Platform editions, feature gates, subscriptions, quotas | Production | 13 fenced entities await migration to Catalog/CRM/Finance. |
| **Compliance** | GDPR, consent, audit hooks, retention | Production | Integrate hooks into all new modules. |
| **Plugins** | Extensibility registry, install/uninstall lifecycle | Foundation | Keep — not a Release 1 priority. |
| **Marketplace** | Plugin listings and discovery | Foundation | Out of Release 1 scope. |

---

### Layer 1 — Foundation (Phase 1 ✅ DONE)

#### Module 1: Communication
> **Blueprint:** §6.1 | **API prefix:** `/api/v1/communication` | **Sports:** coach/admin notifications, session reminders, payment alerts

**Mission:** ALL human-facing message delivery infrastructure — emails, SMS, push, in-app, WhatsApp abstraction, templates, delivery logs, channel configs, retry policies, suppression lists.

**Concrete entities (Phase 1 skeleton):**
- `MessageTemplate` — reusable template with Scriban engine, multi-channel
- `SentMessageLog` — immutable delivery record per message
- `ChannelConfiguration` — SMTP/SMS/push provider config per tenant
- `NotificationPreference` — per-user opt-in/opt-out
- `CommunicationChannel` — Email | SMS | Push | InApp | WhatsApp enum
- `DeliveryStatus` — Queued | Sent | Delivered | Bounced | Failed
- `SuppressionEntry` — unsubscribe / bounce-reason

**Key rule:** No football-specific template content in this module. Templates use variables resolved by the consumer.

---

#### Module 2: Integrations
> **Blueprint:** §6.13 | **API prefix:** `/api/v1/integrations` | **Sports:** payment gateways, WhatsApp, wearables (future)

**Mission:** Machine-to-machine wiring — API keys, outgoing webhooks, incoming webhook receivers, event subscriptions, OAuth credentials, sync jobs, failure queues.

**Concrete entities (Phase 1 skeleton):**
- `Integration` — registered provider connection (Stripe, WhatsApp, Paymob, etc.)
- `ApiKey` — tenant-scoped API key with scopes + expiry
- `Webhook` — outgoing webhook target URL + event subscriptions
- `WebhookDeliveryLog` — per-delivery attempt with response
- `IncomingWebhookEvent` — received external events
- `OAuthCredential` — encrypted per-tenant OAuth tokens

**Key rule:** OpenWA runs as a separate adapter microservice. Communication between SCRIPE and OpenWA goes through Integrations events, NOT direct code coupling.

---

#### Module 3: Media
> **Blueprint:** Cross-cutting (not §6 module) | **API prefix:** `/api/v1/uploads`, `/api/v1/downloads` | **Sports:** player photos, coach files, evaluation attachments

**Mission:** Raw binary file storage — upload, download, streaming, chunked upload, session-based download links, quota enforcement, MIME validation, virus scan hooks.

**Key rule:** Media ≠ Documents. Media owns raw bytes and temp access tokens. Documents (Phase 4) owns the business metadata, versions, approval workflow, and retention policies on top of Media file references.

---

### Layer 2 — Business Kernel (Phase 2 🔵 NEXT)

#### Module 4: Organization
> **Blueprint:** §6.2 | **API prefix:** `/api/v1/organization` | **Sports:** academy branches, locations, departments (NOT squads — those belong to Sports Core)

**Mission:** Enterprise organizational structure — branches, departments, locations, teams, legal entities, org charts, branch-scoped roles, working calendars, branding context.

**Concrete entities:**
- `Branch` — primary organizational unit (TenantId scoped, tree/hierarchy via ParentBranchId)
- `Department` — functional grouping inside a branch
- `Location` — physical address + timezone + working hours
- `Team` — cross-cutting work team (not a sports squad)
- `OrgUnit` — catch-all operational grouping
- `WorkingCalendar` — business hours + holidays per location
- `BranchBrandingContext` — logo, colors, domain per branch

**Cross-module output contracts:**
```csharp
public record BranchRef(Guid BranchId, string Name, Guid TenantId);
public record LocationRef(Guid LocationId, string Name, string Timezone);
```

**Sports consumption:** Academy branches → `BranchRef`. Training locations → `LocationRef`. Squads belong to Sports Core, not here.

---

#### Module 5: HRMS (Human Resource Management System Core)
> **Blueprint:** §6.3 | **API prefix:** `/api/v1/hrms` | **Sports:** coach profiles, specialist profiles, staff lifecycle

**Mission:** Staff business profiles separate from login identity — employment status, assignments, availability, training records, role capabilities, staff audit.

**Concrete entities:**
- `StaffMember` — HRMS business profile (linked to Identity `AdminId` via `LinkedAdminId` — NOT a FK, an ID reference)
- `EmploymentRecord` — start date, end date, status (Active | OnLeave | Terminated)
- `StaffAssignment` — branch + department assignment with dates
- `Availability` — days/hours available per week
- `StaffDocument` — document references (stored via Documents module)
- `TrainingRecord` — certifications, courses completed
- `RoleCapability` — skill/qualification tags

**CRITICAL semantics (from SCRIPE_AI_CONTEXT_MASTER §6):**
- `Admin` = backoffice/operator identity (Identity module)
- `StaffMember` = HRMS business profile (HRMS module)
- Same person can be Admin in one tenant and a User in another
- `CoachSportProfile` is a Sports Core entity that links to `StaffMemberId` — NOT the other way around

**Sports consumption:** `CoachSportProfile` (Sports Core) references `StaffMemberId` from HRMS via ID contract only.

---

#### Module 6: CustomFields
> **Blueprint:** §6.14 | **API prefix:** `/api/v1/customfields` | **Sports:** extra player/staff fields without schema chaos

**Mission:** Tenant-configurable extension fields on any entity — typed values, validation rules, visibility rules, field groups, search indexing, export masking, localization.

**Concrete entities:**
- `FieldDefinition` — name, type (Text | Number | Date | Select | MultiSelect | Boolean | File), entity type target
- `FieldGroup` — ordered grouping of field definitions
- `FieldValidationRule` — required, min/max, regex, pattern
- `FieldVisibilityRule` — show/hide based on role, permission, or other field value
- `EntityFieldValue` — polymorphic EAV value store (EntityType + EntityId + FieldDefinitionId + Value)
- `FieldDefinitionLocalization` — label translation per language

**Architecture note:** Use EAV (Entity-Attribute-Value) pattern with type safety. Store JSON values in a typed-discriminator column. Index frequently searched fields in a separate search table.

**Sports consumption:** Academy-specific extra player/staff fields (medical emergency contacts, nationality, jersey number, guardian consent checkboxes) without schema changes.

---

#### Module 7: WorkManagement
> **Blueprint:** §6.6 | **API prefix:** `/api/v1/work-management` | **Sports:** development tasks, coach assignments, follow-ups, admin work

**Mission:** Generic tasks, notes, comments, checklists, status boards, activity streams, due dates, assignments — consumable by ANY entity in any module.

**Concrete entities:**
- `WorkItem` — polymorphic task (EntityType + EntityId for owner context)
- `WorkItemAssignment` — assigned admin + role
- `WorkItemComment` — threaded comment with @mentions
- `WorkItemChecklist` — sub-task list inside a work item
- `WorkItemStatusBoard` — configurable Kanban columns per entity type
- `ActivityEntry` — immutable audit-trail-style activity stream entry
- `Mention` — cross-entity notification trigger

**Sports consumption:** Player development tasks, coach follow-up notes, squad management actions, admin task boards.

---

#### Module 8: Analytics (Foundation in Phase 2, expansion in Phase 10)
> **Blueprint:** §6.8 | **API prefix:** `/api/v1/analytics` | **Sports:** dashboards, progress reports, coach activity, trial pipelines

**Phase 2 scope (Analytics Foundation):** Dashboard engine, metric definitions, basic report builder, permission-aware aggregations, saved views, export hooks.

**Phase 10 scope (Analytics Expansion):** Cohorts, data marts, scheduled reports, drill-down, cross-module aggregation snapshots, PDF/Excel exports with branding.

**Concrete entities (Phase 2):**
- `Dashboard` — user-configurable widget layout per tenant
- `DashboardWidget` — widget type + config + data source contract
- `MetricDefinition` — reusable metric with formula + filters
- `SavedReport` — stored report config with column + filter selections
- `AnalyticsPermissionPolicy` — field masking + data scope per role

**Key rule:** Analytics never calls other modules directly. Modules emit analytics contracts/events. Analytics builds read models from them.

---

### Layer 3 — Business Modules (Phases 3–9)

#### Module 9: CRM
> **Blueprint:** §6.4 | **Phase:** 3 | **Sports:** guardian/contact data, academy leads, follow-ups

**Mission:** External people and account relationships — contacts, accounts, leads, pipelines, consent references, communication preferences, relationship graph, segment tags.

**Entities (Phase 3 to design):** Contact, Account, Lead, LeadActivity, LeadPipeline, PipelineStage, RelationshipLink, ConsentReference, CommunicationPreference, SegmentTag

**Entitlements fenced entities migrating here:** `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` (currently fenced with `// FENCE:` comments in Entitlements.Infrastructure)

**CRITICAL semantics:** Guardian = CRM Contact. Player ≠ CRM Contact. Never collapse.

---

#### Module 10: Documents
> **Blueprint:** §6.5 | **Phase:** 4 | **Sports:** player files, consent docs, report PDFs

**Mission:** Business document lifecycle on top of Media raw storage — versions, metadata, access policies, retention, consent documents, player/staff documents, preview pipeline, export controls.

**Key rule:** Documents stores REFERENCES to Media file IDs. Documents does not store binary data directly.

---

#### Module 11: ServiceManagement
> **Blueprint:** §6.15 | **Phase:** 5 | **Sports:** internal admin requests, staff support cases

**Mission:** Cases, requests, support tickets, SLAs, queues, assignments, priorities, customer updates, resolution codes, escalation links.

---

#### Module 12: Scheduling/Booking
> **Blueprint:** §6.12 | **Phase:** 5.5 | **Sports:** training sessions now, public booking later

**Mission:** Calendars, resource slots, recurring schedules, session planning, conflict checks, capacity rules, blackout dates, attendance hooks, booking abstraction.

**Entities (Phase 5.5 to design):** Calendar, ResourceSlot, RecurringSchedule, ScheduledSession, BookingRequest, ConflictRule, CapacityRule, BlackoutDate, AttendanceHook

**Sports consumption:** Sports Core's `TrainingSession` will reference `ScheduledSessionId` from Scheduling. Attendance hooks fire when a session closes.

**Public booking is OUT OF SCOPE for Release 1.** The Scheduling module handles internal session planning only. Public booking is a Phase 5.5+ PLANNED capability.

---

#### Module 13: Workflow
> **Blueprint:** §6.7 | **Phase:** 6 | **Sports:** position approval, payment activation approvals, sensitive note visibility

**Mission:** Approval policies, state machine definitions, escalation, delegation, segregation of duties, policy gates, decision audit, timeout actions.

---

#### Module 14: Catalog
> **Blueprint:** §6.9 | **Phase:** 7 | **Sports:** academy packages, programs, price books

**Mission:** Sellable products/services/packages, price books, eligibility rules, billing items, versioned offerings, feature mapping, availability.

**Entitlements fenced entities migrating here:** `TenantPlan`, `TenantPlanFeature`, `TenantPlanPrice`, `TenantPlanPromotion` (currently fenced in Entitlements.Infrastructure)

**Naming rule:** Tenant-created packages = `CustomerPlan`, `ServicePackage`, `MembershipPlan`. Never call these SCRIPE Editions.

---

#### Module 15: Finance
> **Blueprint:** §6.10 | **Phase:** 8 | **Sports:** manual payments, receipts, invoices, gateway abstraction

**Mission:** Tenant business payments — invoices, receipts, payments, manual activation, gateway abstraction, refund readiness, ledger events, subscription status, dunning hooks, revenue reports.

**Entitlements fenced entities migrating here:** `PlatformCommission`, `CommissionInvoice`, `CommissionLedgerEntry` (currently fenced in Entitlements.Infrastructure)

---

#### Module 16: Inventory
> **Blueprint:** §6.11 | **Phase:** 9 | **Sports:** equipment, kits, balls, cones, gym items

**Mission:** Stock levels, items, warehouses, transfers, equipment assignment, maintenance, reorder rules, issuance logs, consumables, audit.

---

### Vertical Layer — Sports Academy OS (After Phase 2)

> **Governing document:** [`SCRIPE_AI_CONTEXT_MASTER.md §10–13`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_AI_CONTEXT_MASTER.md) + [`SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md) + [`SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md)

**Locked first launch: All four MUST ship together (no staging):**
1. Academy Web Portal (Next.js)
2. Flutter Coach App (offline-first)
3. SCRIPE Horizontal Foundation (Phase 1+2 minimum)
4. Sports Core + Football Intelligence Engine

**Sports Core entities:** Sport, Season, Program, AgeGroup, Squad, Player, GuardianRelationship (data only), CoachSportProfile, TrainingSession, SessionAttendance, Evaluation, EvaluationMetricValue, MetricDefinition, DevelopmentPlan, DevelopmentTask, OfflineSyncEnvelope

**Football Pack entities:** FootballPosition, FootballRoleStyle, Formation, PitchZone, PlayerSegment, PositionTrial, PositionFitScore, FixedPositionBaseline, FootballEvaluationTemplate, ScrimmageEvent

**Out of scope for Release 1:** Parent portal, Player portal, Public booking, Marketplace, Broad multi-sport, AI automation, Video analysis, Wearables, Equipment marketplace, Advanced medical/nutrition platform.

---

## Appendix B — Blueprint Cross-Reference Index

| Blueprint Section | Module | This Plan Section |
|---|---|---|
| §0 — v3 Executive Decision | All modules | §0 Executive Summary |
| §1 — Authority & Source of Truth | All | §2 Architecture Guardrails |
| §2 — v3 System Map | Architecture | §2.1 Module Boundary Rules |
| §3 — Non-Negotiable Direction | Product identity | §2.4 Naming Rules |
| §4 — Current Reality vs Target State | Gap analysis | §1 Gap Analysis |
| §5 — Master Architecture Diagram | All modules | §14 Module Dependency Matrix |
| §6.1 — Communication | Module 1 | §3 Phase 1 + Appendix A |
| §6.2 — Organization | Module 4 | §4 Phase 2 + Appendix A |
| §6.3 — HRMS Core | Module 5 | §4 Phase 2 + Appendix A |
| §6.4 — CRM | Module 9 | §5 Phase 3 + Appendix A |
| §6.5 — Documents | Module 10 | §6 Phase 4 + Appendix A |
| §6.6 — WorkManagement | Module 7 | §4 Phase 2 + Appendix A |
| §6.7 — Workflow | Module 13 | §8 Phase 6 + Appendix A |
| §6.8 — Analytics | Module 8 | §4 Phase 2 + Appendix A |
| §6.9 — Catalog | Module 14 | §9 Phase 7 + Appendix A |
| §6.10 — Finance | Module 15 | §10 Phase 8 + Appendix A |
| §6.11 — Inventory | Module 16 | §11 Phase 9 + Appendix A |
| §6.12 — Scheduling/Booking | Module 12 | Phase 5.5 + Appendix A |
| §6.13 — Integrations | Module 2 | §3 Phase 1 + Appendix A |
| §6.14 — CustomFields | Module 6 | §4 Phase 2 + Appendix A |
| §6.15 — ServiceManagement | Module 11 | §7 Phase 5 + Appendix A |

## Appendix C — Vertical File Index

| File | Purpose |
|---|---|
| [`SCRIPE_AI_CONTEXT_MASTER.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_AI_CONTEXT_MASTER.md) | Golden context for all AI agents — read FIRST |
| [`SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md) | Primary product/architecture source of truth |
| [`SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md) | Showcase + vertical continuation reference |
| [`SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md) | MVP execution detail for Sports Academy OS |
| [`SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md) | Long-term vision and strategy |
| [`COMPREHENSIVE-AUDIT-REPORT-2026-06-15.md`](file:///d:/01_PROJECTS/SCRIPE/COMPREHENSIVE-AUDIT-REPORT-2026-06-15.md) | Original audit baseline |
| [`ORIGINAL_REQUEST.md`](file:///d:/01_PROJECTS/SCRIPE/ORIGINAL_REQUEST.md) | Original user requirement |

---

## Appendix D — Architecture Access Control Pipeline

Every module implementation MUST preserve this access control pipeline (from `SCRIPE_AI_CONTEXT_MASTER §8`):

```
Authenticated
→ Feature Gate (Entitlements: does edition allow this feature?)
→ Quota Check (Entitlements: is tenant within quota?)
→ Permission Check (Identity: does role have this permission?)
→ Scope Check (Organization: is this entity within actor's branch scope?)
→ ABAC/PBAC/GBAC (Additional attribute/policy/group-based checks)
→ Field Security (CustomFields + FieldProjection: mask restricted fields)
→ Audit Log (Compliance: record who saw/changed what)
→ Allow / Deny / Mask
```

When auditing a module, report which pipeline layers are implemented, which are partial, and which are missing.

---

*This document is the MASTER IMPLEMENTATION REFERENCE. It is governed by and aligned with [SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md) v3.*
*All AI agents must read this plan AND the blueprint before making any changes to this codebase.*

---

# Sprint: Dialog Extraction, Permissions Sync, and CLI Templates Auditing

## User Review Required
> [!IMPORTANT]
> - Dialog extraction changes will simplify `ApiKeysView` and `WebhookDetailView` by separating inline presentation markup into individual reusable component modules.
> - Out-of-sync permissions between backend seeders and frontend variables will be updated so that `/media` routes properly map to seeded dynamic RBAC values.
> - Modifying code generators in `tools/scripe-cli` will ensure any subsequent module generations dynamically spawn their corresponding `permission-constants.ts` files automatically.

## Proposed Changes

### Integrations Module (Frontend)

#### [NEW] [GeneratedKeyDialog.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/integrations/apikeys/src/presentation/components/GeneratedKeyDialog.tsx)
- Create a new component to display the generated API Key once, with full layout, clipboard copy capabilities, and standard translations.

#### [MODIFY] [ApiKeysView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/integrations/apikeys/src/presentation/views/ApiKeysView.tsx)
- Import and render `GeneratedKeyDialog`. Remove the inline dialog markup to simplify the view.

#### [NEW] [DeleteWebhookDialog.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/integrations/webhooks/src/presentation/components/DeleteWebhookDialog.tsx)
- Create a reusable delete confirmation alert dialog for webhooks.

#### [MODIFY] [WebhookDetailView.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/integrations/webhooks/src/presentation/views/WebhookDetailView.tsx)
- Import and render `DeleteWebhookDialog` instead of having inline `AlertDialog` markup.

#### [MODIFY] [permission-constants.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/integrations/permission-constants.ts)
- Add missing `integrations` CRUD keys (`INTEGRATIONS_VIEW`, `INTEGRATIONS_CREATE`, `INTEGRATIONS_UPDATE`, `INTEGRATIONS_DELETE`) to sync with backend `IntegrationsPermissionProvider.cs`.

### Media Module (Frontend)

#### [MODIFY] [permission-constants.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/media/permission-constants.ts)
- Sync values to plural (`medias.view`, `medias.create`, `medias.delete`) to align with backend controller endpoints and seeders.

### CLI Tools (TypeScript Generators)

#### [NEW] [permission-constants.ts.hbs](file:///d:/01_PROJECTS/SCRIPE/tools/scripe-cli/templates/frontend/module/permission-constants.ts.hbs)
- Add a code template for creating module-specific `permission-constants.ts` on new module generation.

#### [MODIFY] [module-generator.ts](file:///d:/01_PROJECTS/SCRIPE/tools/scripe-cli/src/generators/frontend/module-generator.ts)
- Generate the `permission-constants.ts` file dynamically when running `scripe new-module`. Update root `index.ts` to export permissions.

## Verification Plan

### Automated Tests
- Run `scripe build frontend` to verify Next.js/TypeScript compiles cleanly.
- Rebuild the CLI using `scripe build cli` and run dry-run module creation `scripe new-module TestPermissions --dry-run` to verify `permission-constants.ts` is created and correctly wired.
