# SCRIPE — Phase 1 Super Plan: Foundation Refactor

> **Phase:** 1 of 10
> **Parent Plan:** [implementation_plan.md](file:///C:/Users/seifmoustafa/.gemini/antigravity-ide/brain/d10782bd-4e57-432a-8663-1787fd3b368a/implementation_plan.md)
> **Status:** 🟡 AWAITING YOUR APPROVAL — No code changes until you approve this plan
> **CLI-first rule:** Every operation uses `scripe` CLI where possible

---

## Phase 1 Objective

> Extract communication services from Identity, create the Communication module (backend + frontend), create the Integrations module skeleton, create the Media module skeleton, and fence Entitlements boundary items for future migration.

> [!IMPORTANT]
> This phase does NOT build new business features. It ONLY extracts, restructures, and fences. Identity auth flows must continue working without any interruption.

---

## What We Discovered (Code Audit)

Before planning the work, I read the actual code. Key findings:

| Finding | Impact on Plan |
|---|---|
| `IEmailSender` is in **`Core.Application`** (not Identity) — shared abstraction | ✅ Interface stays exactly where it is. Only the *implementation* moves. |
| `SmtpEmailSender` (632 lines) is a full production implementation with SCRIPE brand email system, RFC headers, role-based sender (`ForRole()`), and 13 email templates | ⚠️ This is high-value code. We MOVE it intact to Communication.Infrastructure — do NOT rewrite it. |
| Identity uses `IEmailSender` in ~11 command handlers (auth, signup, password reset, invites) | ✅ After extraction, Identity command handlers continue injecting `IEmailSender` via the abstraction — zero code change needed in handlers. |
| Frontend `messaging` has 4 sub-modules. `webhooks` is the largest (has full domain/data/presentation + locales) | The webhooks sub-module moves to `integrations`. Others restructure into `communication`. |
| `email-composer` and `notification-sender` sub-modules have domain/data/presentation layers | Presentation components preserved. Data layer rewritten to match Communication domain model. |

---

## Phase 1 Tracks

```
Track 1: Communication Module (Backend + Frontend)   ← Highest priority
Track 2: Integrations Module (Backend + Frontend)    ← Second
Track 3: Media Module (Backend + Frontend)           ← Third
Track 4: Entitlements Boundary Fence                 ← Comment-only, no migrations
```

---

## Track 1: Communication Module

### 1.1 Backend — Create Module Structure

```bash
# From SCRIPE root (where scripe.config.json lives):
scripe new-module Communication --backend-only
```

This CLI command auto-wires: `.sln` reference, `API.csproj`, `appsettings.json`, `docker-compose.yml`, `PermissionSeeder.cs`.

### 1.2 Backend — Domain Layer

**New file: `Communication.Domain/Entities/MessageTemplate.cs`**
```
MessageTemplate
- Id: Guid
- TenantId: Guid
- Name: string
- Channel: MessageChannel (Email/SMS/Push/InApp/WhatsApp)
- Category: TemplateCategory (Auth/System/Business/Marketing)
- IsSystem: bool (system templates cannot be deleted)
- CurrentVersionId: Guid?
- Status: TemplateStatus
```

**New file: `Communication.Domain/Entities/MessageTemplateVersion.cs`**
```
MessageTemplateVersion
- Id: Guid
- TemplateId: Guid
- VersionNumber: int
- Subject: string? (for email)
- BodyHtml: string? (for email/push)
- BodyText: string? (for SMS)
- Variables: string (JSON array of required variable names)
- PublishedAt: DateTime?
- PublishedBy: Guid?
- IsImmutable: bool (true once published)
```

**New file: `Communication.Domain/Entities/SentMessageLog.cs`**
```
SentMessageLog
- Id: Guid
- TenantId: Guid
- Channel: MessageChannel
- RecipientAddress: string (email / phone / device token)
- TemplateId: Guid?
- Subject: string?
- DeliveryStatus: DeliveryStatus
- SentAt: DateTime
- DeliveredAt: DateTime?
- FailureReason: string?
- SenderRole: string?
- CorrelationId: string? (for tracing)
```

**New file: `Communication.Domain/Entities/NotificationPreference.cs`**
```
NotificationPreference
- Id: Guid
- TenantId: Guid
- ActorId: Guid (Admin or User ID)
- ActorType: string (Admin / User)
- Channel: MessageChannel
- Category: TemplateCategory
- IsEnabled: bool
```

**New file: `Communication.Domain/Entities/ChannelConfiguration.cs`**
```
ChannelConfiguration
- Id: Guid
- TenantId: Guid
- Channel: MessageChannel
- Provider: string (smtp / twilio / firebase / openwa-adapter)
- ConfigurationJson: string (encrypted provider settings)
- IsActive: bool
- LastTestedAt: DateTime?
- TestStatus: string?
```

**New file: `Communication.Domain/Entities/DeliveryAttempt.cs`**
```
DeliveryAttempt
- Id: Guid
- SentMessageLogId: Guid
- AttemptNumber: int
- AttemptedAt: DateTime
- ResultCode: string?
- ResultMessage: string?
- IsSuccessful: bool
```

**New file: `Communication.Domain/Enums/MessageChannel.cs`**
```csharp
public enum MessageChannel
{
    Email = 0,
    SMS = 1,
    Push = 2,
    InApp = 3,
    WhatsApp = 4
}
```

**New file: `Communication.Domain/Enums/DeliveryStatus.cs`**
```csharp
public enum DeliveryStatus
{
    Pending = 0,
    Sent = 1,
    Delivered = 2,
    Failed = 3,
    Bounced = 4,
    Unsubscribed = 5
}
```

**New file: `Communication.Domain/Enums/TemplateCategory.cs`**
```csharp
public enum TemplateCategory
{
    Auth = 0,
    System = 1,
    Business = 2,
    Marketing = 3
}
```

**New file: `Communication.Domain/Enums/TemplateStatus.cs`**
```csharp
public enum TemplateStatus
{
    Draft = 0,
    Active = 1,
    Archived = 2
}
```

**Domain Events:**
```
MessageSent.cs
MessageDeliveryFailed.cs
TemplatePublished.cs
```

### 1.3 Backend — Application Layer

**Commands:**
```
Commands/Templates/CreateTemplateCommand.cs + Handler
Commands/Templates/UpdateTemplateCommand.cs + Handler
Commands/Templates/PublishTemplateCommand.cs + Handler
Commands/Templates/ArchiveTemplateCommand.cs + Handler
Commands/Send/SendEmailCommand.cs + Handler
Commands/Send/SendSmsCommand.cs + Handler
Commands/Send/SendBulkCommand.cs + Handler
Commands/Preferences/UpdateNotificationPreferenceCommand.cs + Handler
```

**Queries:**
```
Queries/Templates/GetTemplatesQuery.cs + Handler
Queries/Templates/GetTemplateByIdQuery.cs + Handler
Queries/Logs/GetSentMessagesQuery.cs + Handler
Queries/Preferences/GetPreferencesQuery.cs + Handler
```

**DTOs:**
```
MessageTemplateResponse.cs
MessageTemplateListResponse.cs
CreateTemplateRequest.cs
UpdateTemplateRequest.cs
SendMessageRequest.cs
SentMessageLogResponse.cs
```

### 1.4 Backend — Infrastructure Layer (The Critical Extraction)

> [!IMPORTANT]
> The following files are MOVED (not rewritten) from Identity.Infrastructure to Communication.Infrastructure:

| Source | Destination | Action |
|---|---|---|
| [Identity.Infrastructure/Services/SmtpEmailSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/SmtpEmailSender.cs) | `Communication.Infrastructure/Services/SmtpEmailSender.cs` | **MOVE** — update namespace only |
| [Identity.Infrastructure/Services/TwilioSmsSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TwilioSmsSender.cs) | `Communication.Infrastructure/Services/TwilioSmsSender.cs` | **MOVE** — update namespace only |
| [Identity.Infrastructure/Services/DevEmailSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/DevEmailSender.cs) | `Communication.Infrastructure/Services/DevEmailSender.cs` | **MOVE** — update namespace only |
| [Identity.Infrastructure/Services/DevSmsSender.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/DevSmsSender.cs) | `Communication.Infrastructure/Services/DevSmsSender.cs` | **MOVE** — update namespace only |
| [Identity.Infrastructure/Settings/SmsSettings.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Settings/SmsSettings.cs) | `Communication.Infrastructure/Settings/SmsSettings.cs` | **MOVE** — update namespace only |

**Critical:** Identity.Infrastructure.DependencyInjection.cs currently registers `IEmailSender`. After the move:
- Remove `IEmailSender` registration from Identity's DI
- Add `IEmailSender` registration in Communication's DI
- Identity handlers continue to inject `IEmailSender` via the **Core.Application abstraction** — NO change needed in any handler

**New file: `Communication.Infrastructure/Persistence/CommunicationDbContext.cs`**

**Entity Configurations (per module's InfrastructureArchitecture rules):**
```
EntityConfigurations/MessageTemplateConfiguration.cs
EntityConfigurations/MessageTemplateVersionConfiguration.cs
EntityConfigurations/SentMessageLogConfiguration.cs
EntityConfigurations/NotificationPreferenceConfiguration.cs
EntityConfigurations/ChannelConfigurationConfiguration.cs
EntityConfigurations/DeliveryAttemptConfiguration.cs
```

**Background Jobs:**
```
BackgroundJobs/MessageRetryJob.cs         # Retry failed deliveries (IAutoRegisteredJob)
BackgroundJobs/CommunicationCleanupJob.cs # Soft-delete cleanup
```

### 1.5 Backend — API Layer

**New file: `Host/API/Controllers/Communication/TemplatesController.cs`**
```csharp
[Route("api/communication/templates")]
[Authorize]
[EnableRateLimiting("per-user")]
public class TemplatesController : ControllerBase
{
    [HttpGet]                    // GET /api/communication/templates
    [HttpGet("{id}")]            // GET /api/communication/templates/{id}
    [HttpPost]                   // POST /api/communication/templates
    [HttpPut("{id}")]            // PUT /api/communication/templates/{id}
    [HttpPost("{id}/publish")]   // POST /api/communication/templates/{id}/publish
    [HttpPost("{id}/archive")]   // POST /api/communication/templates/{id}/archive
    [HttpDelete("{id}")]         // DELETE /api/communication/templates/{id}
}
```

**New file: `Host/API/Controllers/Communication/SendController.cs`**
```
POST /api/communication/send/email
POST /api/communication/send/sms
POST /api/communication/send/bulk
```

**New file: `Host/API/Controllers/Communication/LogsController.cs`**
```
GET /api/communication/logs
GET /api/communication/logs/{id}
```

### 1.6 Backend — Migration

```bash
# Create migrations for all 3 providers:
scripe db add-migration CommunicationModuleInit -m Communication

# Apply migrations:
scripe db update -m Communication
```

### 1.7 Backend — Permissions Seeding

```csharp
// Communication module permissions (added to PermissionSeeder):
"communication.templates.view"
"communication.templates.create"
"communication.templates.update"
"communication.templates.delete"
"communication.send.email"
"communication.send.sms"
"communication.send.notification"
"communication.send.bulk"
"communication.logs.view"
"communication.preferences.manage"
"communication.channels.configure"
"communication.export"
```

### 1.8 Backend — Feature Gates Registration

```json
// appsettings.json additions:
"Features": {
  "Communication.Enabled": true,
  "Communication.Email.Enabled": true,
  "Communication.SMS.Enabled": false,
  "Communication.Push.Enabled": false,
  "Communication.InApp.Enabled": true,
  "Communication.WhatsApp.Enabled": false,
  "Communication.BulkSend.Enabled": false,
  "Communication.Templates.Enabled": true
}
```

### 1.9 Frontend — Module Restructure

> [!NOTE]
> Decision 3 is applied here: selective preserve + rewrite to Communication domain model.

**Step 1: Create new `communication` module using CLI**
```bash
scripe new-module Communication --frontend-only
```

**Step 2: Sub-module structure after restructure**

```
src/modules/communication/
├── di.ts                              # New DI container
├── index.ts                           # Barrel exports
├── templates/                         # From: message-templates (domain rewritten)
│   ├── locales/
│   ├── index.ts
│   └── src/
│       ├── domain/entities/MessageTemplate.ts
│       ├── domain/interfaces/ITemplateRepository.ts
│       ├── data/models/MessageTemplateDto.ts
│       ├── data/services/TemplateService.ts
│       ├── data/mappers/TemplateMapper.ts
│       ├── data/repositories/TemplateRepository.ts
│       ├── presentation/viewmodels/useTemplatesViewModel.ts
│       ├── presentation/views/TemplatesView.tsx       ← KEPT from message-templates
│       └── presentation/components/                  ← KEPT from message-templates
│
├── message-composer/                  # From: email-composer (merged, multi-channel)
│   ├── locales/
│   └── src/
│       ├── domain/...
│       ├── data/...
│       └── presentation/
│           └── views/MessageComposerView.tsx          ← KEPT from email-composer
│
├── send/                              # From: notification-sender (generalized)
│   ├── locales/
│   └── src/
│       ├── domain/...
│       ├── data/...
│       └── presentation/
│           └── views/SendView.tsx                     ← KEPT from notification-sender
│
└── logs/                              # NEW — delivery logs
    ├── locales/
    └── src/...
```

**Step 3: `webhooks` sub-module → Moves to Integrations module (Track 2 below)**

**Step 4: Update module-registry.ts**
```typescript
// Remove: messaging module imports
// Add: communication module imports
```

**Step 5: Update api-endpoints.ts**
```typescript
COMMUNICATION: {
  TEMPLATES: {
    LIST: "/api/communication/templates",
    BY_ID: (id: string) => `/api/communication/templates/${id}`,
    PUBLISH: (id: string) => `/api/communication/templates/${id}/publish`,
  },
  SEND: {
    EMAIL: "/api/communication/send/email",
    SMS: "/api/communication/send/sms",
    BULK: "/api/communication/send/bulk",
  },
  LOGS: {
    LIST: "/api/communication/logs",
    BY_ID: (id: string) => `/api/communication/logs/${id}`,
  },
}
```

**Step 6: Delete the old `messaging` module directory**
```bash
# After confirming communication module is fully wired:
# Delete d:\01_PROJECTS\SCRIPE\SCRIPE-Frontend\src\modules\messaging
```

**Step 7: Update navigation menu**
Add "Communication" to the admin navigation, remove "Messaging" (or rename the existing entry).

---

## Track 2: Integrations Module

### 2.1 Backend — Create Module

```bash
scripe new-module Integrations --backend-only
```

### 2.2 Domain Entities

```
IntegrationConnection.cs   # Named connection to external system
ApiKey.cs                  # Scoped API key with permissions and expiry
OutgoingWebhook.cs         # Subscribed event → external URL
IncomingWebhook.cs         # External system → SCRIPE event endpoint
WebhookDeliveryLog.cs      # Per-delivery audit
EventSubscription.cs       # Event type subscriptions for a webhook
WebhookSecret.cs           # HMAC signing secret per webhook
```

### 2.3 Key Enums

```csharp
public enum ApiKeyStatus { Active = 0, Revoked = 1, Expired = 2 }
public enum WebhookStatus { Active = 0, Paused = 1, Deleted = 2 }
public enum WebhookEventType { /* imported from IdentityWebhookEventCatalog.cs */ }
```

### 2.4 Permissions

```
integrations.connections.view / create / update / delete
integrations.apikeys.view / create / revoke
integrations.webhooks.view / create / update / delete
integrations.events.view
integrations.export
```

### 2.5 Frontend — Move webhooks sub-module

```
messaging/webhooks/ → integrations/webhooks/
```

Update domain model, data layer, and DI to match new Integrations API endpoints.

### 2.6 Migrations

```bash
scripe db add-migration IntegrationsModuleInit -m Integrations
scripe db update -m Integrations
```

---

## Track 3: Media Module

### 3.1 Backend — Create Module

```bash
scripe new-module Media --backend-only
```

### 3.2 Domain Entities (Phase 1 skeleton — enough to receive Documents in Phase 4)

```
MediaFile.cs        # Binary file metadata
MediaFolder.cs      # Optional folder grouping
MediaUploadSession.cs # Chunked upload tracking
MediaAccessGrant.cs  # Temporary access link
```

### 3.3 Permissions

```
media.files.view / upload / download / delete
media.folders.manage
media.access.grant
media.export
```

### 3.4 Feature Gates

```
Media.Enabled
Media.ExternalStorage.Enabled
Media.TemporaryLinks.Enabled
```

### 3.5 Frontend — Create module skeleton

```bash
scripe new-module Media --frontend-only
```

Sub-modules: `file-library`, `upload`

### 3.6 Migrations

```bash
scripe db add-migration MediaModuleInit -m Media
scripe db update -m Media
```

---

## Track 4: Entitlements Boundary Fence

> [!WARNING]
> This track makes NO data migrations and NO structural changes. Code comments ONLY.

Add `// FENCE: Future {TargetModule}` comments to these entity files:

| File | Fence Comment |
|---|---|
| [Entitlements.Domain/Entities/PlatformLead.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs) | `// FENCE: Future CRM.PlatformSales.PlatformLead — Do not add new features here` |
| [Entitlements.Domain/Entities/LeadActivity.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs) | `// FENCE: Future CRM.PlatformSales.PlatformSalesActivity` |
| [Entitlements.Domain/Entities/LeadCommunicationLog.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs) | `// FENCE: Future CRM.PlatformSales — Lead comm log` |
| [Entitlements.Domain/Entities/TenantPlan.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantPlan.cs) | `// FENCE: Future Catalog.CustomerPlan — Do not add Catalog features here` |
| [Entitlements.Domain/Entities/TenantPlanFeature.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantPlanFeature.cs) | `// FENCE: Future Catalog.CustomerPlanFeature` |
| [Entitlements.Domain/Entities/TenantPlanPrice.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantPlanPrice.cs) | `// FENCE: Future Catalog.CustomerPlanPrice` |
| [Entitlements.Domain/Entities/TenantPlanPromotion.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/TenantPlanPromotion.cs) | `// FENCE: Future Catalog.CustomerPlanPromotion` |
| [Entitlements.Domain/Entities/CommissionInvoice.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/CommissionInvoice.cs) | `// FENCE: Future Finance.CommissionInvoice` |
| [Entitlements.Domain/Entities/CommissionLedgerEntry.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/CommissionLedgerEntry.cs) | `// FENCE: Future Finance.CommissionEntry` |
| [Entitlements.Domain/Entities/PlatformCommission.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformCommission.cs) | `// FENCE: Future Finance.PlatformCommissionRule` |

---

## Docs Portal Updates (MANDATORY)

> [!IMPORTANT]
> Per AGENTS.md rule: ALL technical documentation lives in the frontend docs portal. Every module we create/modify must have its docs portal page updated.

### Pages to create/update:

**1. New page: `infrastructure/communication.ts`**
Location: `SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/communication.ts`
- Overview of Communication module
- Architecture (separate adapter for WhatsApp)
- Supported channels
- Template system
- Delivery log

**2. New page: `infrastructure/integrations.ts`**
- API keys
- Outgoing webhooks
- Incoming webhooks
- OpenWA adapter architecture (Decision 1 documented here)

**3. New page: `infrastructure/media.ts`**
- File storage abstraction
- Provider support (local, S3, Azure Blob, GCS)
- Media vs Documents distinction

**4. Update: `architecture/modules.ts`** (existing)
- Add Communication, Integrations, Media to the module registry table
- Update module dependency diagram

### For each new doc page:
```bash
# After creating content files, validate:
scripe validate-locales --docs
```

Locale files needed per page:
- `locales/pages/infrastructure/{page}.en.ts`
- `locales/pages/infrastructure/{page}.ar.ts`

---

## Identity — Post-Extraction Verification

After extracting email/SMS senders, verify Identity still compiles and all auth flows work:

```bash
# Verify Identity still builds:
scripe build backend

# Verify full suite:
scripe test backend

# Verify no import issues:
scripe arch-check
```

Auth flows that MUST still work after Phase 1:
- ✅ Admin login / password reset
- ✅ User registration / email verification
- ✅ Magic link login
- ✅ Admin invite / account setup
- ✅ Signup checkout emails (Stripe webhook)
- ✅ Trial notification emails
- ✅ SMS OTP (if Twilio configured)

---

## Phase 1 Verification Checklist

```bash
# 1. Backend builds — 0 errors
scripe build backend

# 2. Frontend builds — compiles
scripe build frontend

# 3. Full quality gate
scripe check

# 4. Architecture compliance (no cross-module violations)
scripe arch-check

# 5. Locale parity (EN = AR)
scripe validate-locales

# 6. Docs locale parity
scripe validate-locales --docs

# 7. List new modules to confirm registration
scripe list modules
```

**Expected state after Phase 1:**
- `scripe list modules` shows: Identity, Entitlements, Compliance, Plugins, Marketplace, **Communication**, **Integrations**, **Media**
- Identity auth flows all pass
- `messaging` frontend module is DELETED
- `communication` + `integrations` + `media` frontend modules exist
- Entitlements fence comments in place
- Docs portal has 3 new pages

---

## Risk Register for Phase 1

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Identity breaks after email sender move | Medium | Critical | IEmailSender is in Core.Application — Identity handlers don't change. Build immediately after move to catch issues. |
| DI registration gap during transition | High | High | Move implementation AND DI registration atomically in the same commit. |
| `messaging` sub-module lost data | Low | Medium | Preserve UI components per Decision 3. Only data layer is rewritten. |
| Locales out of sync | Medium | Medium | Run `scripe validate-locales` as part of verification. |

---

## Execution Order (Atomic Steps)

```
Step 1: scripe new-module Communication --backend-only
Step 2: Write Communication domain entities (6 entities)
Step 3: Write Communication application layer (commands + queries + DTOs)
Step 4: MOVE email/SMS sender files from Identity.Infrastructure → Communication.Infrastructure
         Update namespaces. Update Identity DI. Update Communication DI.
Step 5: Write CommunicationDbContext + entity configurations
Step 6: Write background jobs (MessageRetryJob, CommunicationCleanupJob)
Step 7: Write Communication API controllers
Step 8: scripe db add-migration CommunicationModuleInit -m Communication
Step 9: scripe db update -m Communication
Step 10: scripe build backend  ← MUST PASS before continuing

Step 11: scripe new-module Integrations --backend-only
Step 12: Write Integrations domain entities
Step 13: Write Integrations application + infrastructure skeleton
Step 14: scripe db add-migration IntegrationsModuleInit -m Integrations
Step 15: scripe db update -m Integrations

Step 16: scripe new-module Media --backend-only
Step 17: Write Media domain entities
Step 18: Write Media application + infrastructure skeleton
Step 19: scripe db add-migration MediaModuleInit -m Media
Step 20: scripe db update -m Media

Step 21: scripe build backend  ← MUST PASS (all 3 new modules)
Step 22: scripe test backend

Step 23: scripe new-module Communication --frontend-only
Step 24: Restructure messaging sub-modules into communication
Step 25: Move webhooks sub-module → integrations
Step 26: scripe new-module Integrations --frontend-only (add webhooks)
Step 27: scripe new-module Media --frontend-only
Step 28: Update module-registry.ts, api-endpoints.ts, permissions.ts
Step 29: Delete old messaging module directory
Step 30: scripe build frontend  ← MUST PASS before continuing

Step 31: Add Entitlements fence comments (10 files)

Step 32: Create docs portal pages (3 new pages + update modules page)
Step 33: scripe validate-locales --docs

Step 34: scripe check  ← FULL GATE — must pass
Step 35: scripe arch-check  ← Architecture compliance
```

---

## 🛑 STOP — Review Gate

> [!IMPORTANT]
> After Phase 1 execution completes, I will create a **Phase 1 Walkthrough** artifact summarizing every file changed, every command run, and the verification results.
>
> **You review the walkthrough → Approve → Then I present the Phase 2 Super Plan.**
>
> No Phase 2 work begins until you approve Phase 1 results.

---

## Ready to Proceed?

Please review this Phase 1 Super Plan and let me know:

1. ✅ **Approve** — I'll execute Phase 1 immediately
2. 📝 **Change X** — I'll update the plan and stop for another review
3. ❓ **Question** — Ask anything about the plan before approving
