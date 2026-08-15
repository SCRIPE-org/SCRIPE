# Communication Module — Forensic Audit

**Scope:** `SCRIPE-Backend/src/Modules/Communication/` (Communication.Domain, Communication.Application,
Communication.Infrastructure), `SCRIPE-Backend/src/Host/API/Controllers/Communication/`
(`EmailsController.cs`, `MessageTemplatesController.cs`, `NotificationsController.cs`),
`SCRIPE-Frontend/src/modules/admin/communication/` (`message-composer/`, `send/`, `templates/`),
plus the app-wide notification bell consumer `SCRIPE-Frontend/src/core/notification/` +
`src/core/ui/notification/`.

**Method:** Full read of every file in Communication.Domain/Application/Infrastructure and all 3
Host controllers. Because all 3 controllers turned out to delegate most of their real logic to
**`Core.Application.Features.{Email,MessageTemplates,Notification}`** rather than to
`Communication.Application` (see Domain-layer finding below — this is the module's central
structural fact), this audit also read every handler in those three Core.Application feature
folders, plus the Core.Domain entities (`MessageTemplate`, `SentEmailLog`) and the tenant-filter
mechanism (`BaseDbContext.ApplyTenantFilterForEntity`) they depend on, since that is the code that
actually executes when the Communication module's own controllers are hit. Read-only — no source
edits made. Template/rigor reference: `CustomFields.md`.

**Status of this document:** Supersedes the prior PARTIAL version. The encrypted-id dimension's
prior "clean" verdict is preserved and substantially extended (many more call sites now checked);
the other 6 dimensions are now complete.

---

## 0. Central structural finding (read this first — it reframes every other dimension)

Grepping for external references to every type in `Communication.Application`/`Communication.Domain`
shows that **the module's own `Send`, `Templates`-query, and `Logs`-query verticals are dead code**,
and that the two entities the live controllers actually manipulate (`MessageTemplate`,
`SentEmailLog`) are declared in `Core.Domain.Entities`, not `Communication.Domain.Entities`:

| Controller action | What it actually calls | Where that code lives |
|---|---|---|
| `EmailsController` (send/send-bulk/resend/cancel/sent/statistics/search-recipients) | `SendManualEmailCommand`, `SendBulkEmailCommand`, `ResendEmailCommand`, `CancelEmailCommand`, `GetSentEmailsQuery`, `GetSentEmailByIdQuery`, `GetEmailStatisticsQuery`, `SearchRecipientsQuery` | **`Core.Application.Features.Email.*`** |
| `EmailsController` (upload-image / upload-attachment only) | `UploadEmailImageCommand`, `UploadEmailAttachmentCommand` | `Communication.Application.Commands` (the only genuinely-live slice of Communication.Application) |
| `MessageTemplatesController` (list/get/create/update/delete/clone) | `GetMessageTemplatesQuery`, `GetMessageTemplateByIdQuery`, `CreateMessageTemplateCommand`, `UpdateMessageTemplateCommand`, `DeleteMessageTemplateCommand`, `CloneMessageTemplateCommand` | **`Core.Application.Features.MessageTemplates.*`** |
| `MessageTemplatesController` (publish/archive) | `PublishMessageTemplateCommand`, `ArchiveMessageTemplateCommand` — command **type** from `Core.Application.Features.MessageTemplates.Commands`, but the sole **handler** is `Communication.Application.Commands.Templates.{Publish,Archive}MessageTemplateCommandHandler` | Split: type in Core, handler in Communication (verified — see §2) |
| `NotificationsController` (all actions) | `Core.Application.Features.Notification.*`, backed by `Core.Domain.Entities.UserNotification`/`NotificationPreference`, persisted in IdentityDbContext | **100% Core/Identity** — zero `Communication.*` involvement. Controller's own doc comment: "Hosted by Identity module — notification data lives in IdentityDbContext." |

Meanwhile, exhaustively grepping the whole backend (`grep -rn` for each type name) shows these
`Communication.Application`/`Communication.Domain` members have **zero callers anywhere** outside
their own defining files:

- `Communication.Application.Commands.Send.{SendEmailCommand, SendSmsCommand, SendBulkCommand}` (+handlers)
- `Communication.Application.Queries.Templates.{GetTemplatesQuery, GetTemplateByIdQuery}` (+handlers)
- `Communication.Application.Queries.Logs.GetSentMessagesQuery` (+handler)
- `Communication.Domain.Entities.ChannelConfiguration` + `IChannelConfigurationRepository` (not even referenced by a dead handler — nothing anywhere constructs one)
- `Communication.Domain.Entities.SentSmsLog` + `ISentSmsLogRepository` (reachable only through the dead `SendSmsCommandHandler`)

By contrast, `Communication.Domain.Entities.MessageTemplateVersion` (+`IMessageTemplateVersionRepository`)
and `DeliveryAttempt` (+`IDeliveryAttemptRepository`) **are** live — the former via the real
`POST /message-templates/{id}/publish` endpoint, the latter via `MessageRetryJob`. This was
verified precisely (§2), not assumed — an earlier hypothesis in this same investigation that
Publish/Archive were also dead was wrong and is corrected here.

**Consequence for the rest of this document:** dimensions 2/4/6 below audit the code that is
*actually reachable* from the Communication module's controllers, which for Email and
MessageTemplates means reading `Core.Application.Features.*`, not `Communication.Application.*`.
This is flagged explicitly at every relevant finding so the file:line evidence is unambiguous
about which project each defect lives in.

---

## 1. Domain Layer

Files read: `Communication.Domain/Entities/{ChannelConfiguration,DeliveryAttempt,MessageTemplateVersion,SentSmsLog}.cs`,
`Enums/{DeliveryStatus,TemplateCategory,TemplateStatus}.cs`, `Events/CommunicationEvents.cs`,
`Interfaces/I{ChannelConfiguration,DeliveryAttempt,MessageTemplateVersion,SentSmsLog}Repository.cs`,
`GlobalUsings.cs`, plus `Core.Domain/Entities/{MessageTemplate,SentEmailLog}.cs` (see §0 for why
these two are in scope despite living outside the `Communication.Domain` folder).

- **VERIFIED — Tenant-awareness, three different shapes, not all correct for their use.**
  - `MessageTemplate.TenantId` / `SentEmailLog.TenantId` are `Guid?` (`MessageTemplate.cs:56`,
    `SentEmailLog.cs:15`). For `MessageTemplate` this is *documented and intentional*: "Templates
    can be global (TenantId = null) or tenant-specific overrides" (`MessageTemplate.cs:8`). For
    `SentEmailLog` there is **no such documented global concept** — its doc comment is just "Audit
    log for manually sent emails" (`SentEmailLog.cs:7-9`) — yet it uses the same nullable pattern.
    This distinction matters: one entity's "null = global" is a designed feature, the other's is an
    accident with security consequences (§2/§4/§6, finding B1).
  - `ChannelConfiguration.TenantId` / `SentSmsLog.TenantId` are non-nullable `Guid`
    (`ChannelConfiguration.cs:8`, `SentSmsLog.cs:8`) — no global concept, consistent with their
    per-tenant-only purpose. Moot in practice since both are dead code (§0).
  - `DeliveryAttempt` has **no `TenantId` property at all** (`DeliveryAttempt.cs:5-19`). It is not
    tenant-filtered by `BaseDbContext.ApplyTenantFilters` (which keys off property presence, see
    §3) and relies entirely on being reached only through its parent `SentEmailLogId`. Currently
    harmless because no controller exposes a `DeliveryAttempt` listing endpoint at all — flagged as
    a latent gap, not a live one.
- **VERIFIED — Real EF navigation/FK properties from Communication.Domain into Core.Domain.**
  `DeliveryAttempt.SentEmailLog` (`DeliveryAttempt.cs:18`, `virtual SentEmailLog SentEmailLog`) and
  `MessageTemplateVersion.Template` (`MessageTemplateVersion.cs:24`, `virtual MessageTemplate Template`)
  are genuine navigation properties pointing at `Core.Domain.Entities.SentEmailLog`/`MessageTemplate`
  (imported via the `global using Core.Domain.Entities;` in `Communication.Domain/GlobalUsings.cs:3`).
  These are configured as real FKs with cascade delete in Infrastructure (§3). This is not the
  "cross-**peer**-module FK" architecture violation the task rubric is primarily worried about —
  `Core` is the shared-kernel project every module already depends on, not a sibling bounded
  context like Identity/Entitlements — but it **is** a structural misplacement: `MessageTemplate`
  and `SentEmailLog` are single-owner business entities (persisted exclusively by
  `CommunicationDbContext`, confirmed in §3) that were filed under `Core.Domain.Entities` instead
  of `Communication.Domain.Entities`, and `Communication.Domain` has a real compile-time dependency
  on those specific concrete classes as a result. This misplacement is almost certainly *why* §0's
  duplicate implementation exists: whoever wrote `Communication.Application.Commands.Send.*` had
  to import `Core.Domain.Entities.SentEmailLog` because that's where the entity actually lives,
  rather than owning a `Communication.Domain` entity outright.
- **VERIFIED — No cross-peer-module FK/navigation found.** Beyond the Core.Domain coupling above,
  nothing in `Communication.Domain` references Identity/Entitlements/CustomFields/etc. entities.
  Clean on the rubric's primary concern.
- **VERIFIED — Explicit enum values, no gaps.** `DeliveryStatus` (0-5), `TemplateCategory` (0-3),
  `TemplateStatus` (0-2) — all explicit, no implicit ordinals (`Enums/*.cs`). Note `TemplateStatus`
  and `TemplateCategory` are themselves **unused** — nothing in the live code path references them
  (the live `MessageTemplate` entity uses a plain `string? Category`/`bool IsActive`, not these
  enums); they exist only for the dead `Communication.Application` vertical.
- **VERIFIED — Soft-delete pattern.** All entities inherit `AuditableEntity<Guid>` →
  `Entity<TId>`, which carries `IsDeleted`/`IsActive`/`DeletedAt`/`DeletedBy` and is intercepted
  centrally by `BaseDbContext.HandleAuditableEntities()` (same shared mechanism CustomFields.md
  verified; not re-derived here, only reconfirmed the entities in this module use the same base
  class with no override).
- **VERIFIED — No constructor-level invariant enforcement**, consistent with the rest of the
  codebase (`Entity<TId>` is documented as a pure data class — same systemic, non-module-specific
  observation CustomFields.md made). `MessageTemplate` invariants (Scriban syntax validity,
  key/language/channel format) are enforced in the Application layer via FluentValidation
  (`CreateMessageTemplateCommandValidator.cs`) and inline Scriban parsing in the Create/Update
  handlers — not a regression, matches the established codebase convention.
- **VERIFIED — Uniqueness-constraint contracts.** `MessageTemplate` is unique on
  `(Key, Language, TenantId)`; `ChannelConfiguration` (dead) on `(TenantId, Channel)`. See §3 for
  the concrete DB-level verification across all 3 providers.

---

## 2. Application Layer

Files read: everything under `Communication.Application/` (Commands/Send, Commands/Templates,
Commands/Upload*, Queries/Logs, Queries/Templates, DTOs, Abstractions, DependencyInjection); and,
per §0, everything under `Core.Application/Features/Email/`, `Core.Application/Features/MessageTemplates/`,
`Core.Application/Features/Notification/` (all Commands + Queries + validators), since that is the
code the Communication module's controllers actually invoke.

### 2.1 `_currentUser.TenantId` vs `EffectiveTenantId`

Not re-derived from scratch — CustomFields.md already established the two are mathematically
identical in the shipped `CurrentUserService` implementation. Spot-checked here: `UploadEmailAttachmentCommandHandler.cs:59`
and `UploadEmailImageCommandHandler.cs:54` both use `_currentUser.EffectiveTenantId`; every other
handler in this module uses `_currentUser.TenantId` directly. Consistent with the established
finding that both resolve identically — no gap.

### 2.2 Commands must carry no trusted/client-supplied TenantId — **TWO VIOLATIONS FOUND**

- **B1 (HIGH) — `CreateMessageTemplateCommand.TenantId` is a raw, client-supplied string trusted
  with zero ownership check.** `Core.Application/Features/MessageTemplates/Commands/MessageTemplateCommands.cs:18`
  declares `string? TenantId` directly on the command (populated straight from the request body —
  confirmed no `[FromHeader]`/server-side-only binding). `CreateMessageTemplateCommandHandler.cs:45-47`:
  ```csharp
  Guid? tenantId = null;
  if (!string.IsNullOrEmpty(request.TenantId) && Guid.TryParse(request.TenantId, out var tid))
      tenantId = tid;
  ```
  parses it with plain `Guid.TryParse` (not `_idEncryption.TryDecrypt` — inconsistent with this
  codebase's own id-handling convention) and stamps it directly onto the new entity at line 88
  (`TenantId = tenantId`), with **no comparison to `_currentUser.TenantId`** and no check that the
  caller is a platform-level/cross-tenant-privileged identity. Any caller holding the ordinary
  `message-templates.create` permission can create a template stamped with an arbitrary tenant's
  GUID, or `null` (global). **Frontend reachability:** the shipped Create Template form
  (`useTemplateFormViewModel.ts:192-203`) never populates `tenantId` in its payload at all, so this
  exact vector is not reachable through the normal UI — but see B2, which is the direct practical
  consequence of that same omission. Exploiting B1 itself requires a direct API call (Postman/curl)
  with valid `message-templates.create` credentials and knowledge of another tenant's raw GUID.

- **B2 (HIGH, and *is* reachable via the shipped UI) — Every template created through the normal
  Create-Template screen becomes a platform-wide global template, and any tenant's ordinary admin
  can then mutate or delete it.** Because the frontend never sends `tenantId` (§B1), every template
  any tenant creates gets `TenantId = null` on the backend — i.e. "global" per the entity's own
  documented semantics. `MessageTemplateRepository.GetByIdAsync` (`MessageTemplateRepository.cs:43-44`)
  applies no tenant scoping of its own; it relies solely on the DbContext global query filter,
  which (§3) treats `TenantId == null` rows as visible/matching for **every** tenant unconditionally.
  None of `UpdateMessageTemplateCommandHandler.cs:36-38`, `DeleteMessageTemplateCommandHandler.cs:36-38`,
  `CloneMessageTemplateCommandHandler.cs:39-41`, `Communication.Application`'s
  `PublishMessageTemplateCommandHandler.cs` (line 38), or `ArchiveMessageTemplateCommandHandler.cs`
  (line 33) add an extra ownership re-check before mutating — they all just `GetByIdAsync` then act.
  This is the exact scenario CustomFields.md's own module explicitly guards against for its
  analogous global-vs-tenant entity (`CustomField`'s Update/Delete handlers explicitly check
  `entity.TenantId != _currentUser.TenantId`, see CustomFields.md §2/§6) — MessageTemplates has no
  equivalent guard. **Net effect, fully reachable via the shipped UI with only ordinary
  `message-templates.update`/`.delete` permission:** any tenant's admin can edit or delete the
  shared/global templates (e.g. `password_reset`, `welcome_email`) that every other tenant without
  its own override depends on for transactional email content — a platform-wide content-integrity
  / partial-DoS exposure, not just a data leak.

- **B3 (MEDIUM-HIGH) — `SendNotificationRequest.TenantId` is likewise a raw, client-supplied,
  unchecked `Guid?`.** `Core.Application/DTOs/NotificationDTOs.cs:75` declares `TenantId` as a
  plain `Guid?` on the request DTO; `NotificationsController.cs:131-143` forwards
  `request.TenantId` unmodified into `SendNotificationCommand`, whose handler
  (`SendNotificationCommandHandler.cs:32-45`) passes it straight to `INotificationService.SendAsync`
  with no ownership check anywhere in the traced path. **Frontend reachability, checked precisely:**
  the shipped `NotificationSenderView`'s target-search dropdown can only ever produce `"admin"`/`"role"`
  typed targets — `SearchNotificationTargetsQueryHandler`
  (`Identity.Application/Features/Notification/Queries/SearchNotificationTargetsQuery.cs:63-91`)
  only ever returns `"Admin"`/`"Role"` results, never `"tenant"` — so although the frontend's own
  `toBackendTarget` helper (`useNotificationSenderViewModel.ts:73-74`) has a `case "tenant"` arm
  that would populate a raw `tenantId`, that arm is **dead/unreachable client-side code**: nothing
  can ever populate `selectedTargets` with a `type: "tenant"` entry. Exploiting B3 requires a
  direct API call with `notifications.create` credentials, same caveat as B1.

  All three (B1/B2/B3) sit behind default-`false` feature flags (`Communication.EmailTemplates.Enabled`,
  `Communication.Notifications.Enabled` — `CommunicationFeatureProvider.cs`), so a tenant must have
  the relevant feature turned on (e.g. via their subscription edition) before any of this is live —
  narrows but does not eliminate the exposure once 2+ tenants have the feature enabled.

### 2.3 Permission checks

Present only at the Host layer via `[PermissionRequired]`, consistent with this codebase's
established layering (handlers never duplicate permission checks) — same pattern CustomFields.md
verified for its module. Confirmed for all three controllers (§4).

### 2.4 Pagination capping

**VERIFIED across all three live list endpoints.** `EmailsController.GetSentEmails:131`
(`pageSize = Math.Min(pageSize, 100)`), `MessageTemplatesController.GetAll:53` (same),
`NotificationsController.GetNotifications:59` (same). Consistent 100-item cap, matches the
convention.

### 2.5 Exception-driven control flow / encrypted-id decrypt pattern — **reconfirmed clean, now with much broader coverage**

The prior partial audit checked only `NotificationsController.cs` directly. This pass traced every
id-bearing handler actually reachable from all 3 controllers:

- `ResendEmailCommandHandler.cs:49`, `CancelEmailCommandHandler.cs:48`,
  `GetSentEmailByIdQueryHandler.cs:28` (Email) — all use `_idEncryption.TryDecrypt(...)` with a
  `decryptedId is null` guard returning `Error.Validation`, never the throwing `Decrypt`.
- `UpdateMessageTemplateCommandHandler.cs:31`, `DeleteMessageTemplateCommandHandler.cs:31`,
  `CloneMessageTemplateCommandHandler.cs:34`, `GetMessageTemplateByIdQueryHandler.cs:28`
  (MessageTemplates, Core.Application) — same clean `TryDecrypt` pattern.
  `Communication.Application`'s own `ArchiveMessageTemplateCommandHandler.cs:28` and
  `PublishMessageTemplateCommandHandler.cs:33` use `Guid.TryParse` directly on `request.Id` (these
  two commands carry a *decrypted* string `Id` already handled upstream by the mediator pipeline
  in a way consistent with the rest of the app) with a clean `Result.Failure(Error.Validation(...))`
  on parse failure — not a throw.
- `MarkAsReadCommandHandler.cs:34`, `DeleteNotificationCommandHandler.cs:31` (Notifications) —
  same clean `TryDecrypt` pattern (reconfirms the original partial audit's finding, now with the
  actual handler code cited rather than a grep alone).

**Conclusion: genuinely clean, extended.** No handler anywhere in the module's actually-live call
graph calls the throwing `Decrypt(...)`. This PASS from the original partial audit holds and is now
backed by direct reads of 9 handlers instead of one grep.

### 2.6 Webhooks

**Not applicable to this module.** All three controllers are outbound-composition/CRUD surfaces
(compose/send email, manage templates, manage notifications) — there is no inbound webhook
*receiver* endpoint anywhere under `Host/API/Controllers/Communication/`. Stating this explicitly
per the task's instruction not to skip a sub-dimension silently; there is nothing to verify here.

### 2.7 Retry/idempotency

`Communication.Infrastructure/BackgroundJobs/MessageRetryJob.cs` is the module's one real retry
mechanism: every 5 minutes it fetches `SentEmailLog` rows with `Status == Failed && RetryCount < 3`,
resends via `IEmailSender`, and logs a `DeliveryAttempt` per attempt (lines 44-97). Whether the
underlying job scheduler prevents two overlapping runs (e.g. if a run takes >5 minutes) is generic
`IAutoRegisteredJob` infrastructure outside this module's own code and was not re-verified here —
flagged as unconfirmed rather than assumed safe.

---

## 3. Infrastructure Layer

Files read: `CommunicationDbContext.cs`, all 5 `Configurations/*.cs`, all 6 `Repositories/*.cs`,
`CommunicationUnitOfWork.cs`, `CommunicationModuleSeeder.cs`, `MessageTemplateSeeder.cs`,
`BackgroundJobs/{MessageRetryJob,CommunicationSoftDeleteCleanupJob}.cs`, `DependencyInjection.cs`,
`Providers/Communication{Feature,Menu,Permission}Provider.cs`, `Settings/{Email,Sms}Settings.cs`,
`Services/{Smtp,Twilio,Dev}{Email,Sms}Sender.cs`, all 3 providers' `InitialCommunication` +
`AddTenantIdToSentEmailLog` migrations and model snapshots. Plus `Core.Infrastructure/Database/BaseDbContext.cs`
(tenant-filter mechanism).

### 3.1 Tenant filter mechanism — root cause of finding B1/B2/B4 below

`BaseDbContext.ApplyTenantFilters` (`BaseDbContext.cs:277-297`) applies a global EF query filter to
**every** entity with a `Guid`/`Guid?` `TenantId` property, discovered by reflection
(`entityType.FindProperty("TenantId")`) — **no `ITenantAwareEntity` interface implementation is
required**, confirming and extending CustomFields.md's characterization of this mechanism with the
actual source read this time. `ApplyTenantFilterForEntity` (`BaseDbContext.cs:304-350`) builds the
filter as `TenantId == null OR TenantId == CurrentTenantId`, and the method's own doc comment states
the design intent explicitly: *"Note: Entities with TenantId = null will be visible to all
(system/global data)"* (`BaseDbContext.cs:271`). `CommunicationDbContext.OnModelCreating:39` calls
`ApplyTenantFilters`, so this applies to every entity on `CommunicationDbContext` — including
`Core.Domain.Entities.SentEmailLog` and `MessageTemplate`, which are declared as `DbSet`s on this
context (`CommunicationDbContext.cs:28,30`).

### 3.2 **B4 (P0) — Cross-tenant exposure of every manually-sent email's content**

- `SendManualEmailCommandHandler.Handle` (`Core.Application/Features/Email/Commands/SendManualEmailCommand.cs:186-205`)
  constructs the `SentEmailLog` audit-log entry **without ever setting `TenantId`** — the object
  initializer sets `Id, To, Subject, Body, Status, ScheduledAt, SentByAdminId, TemplateKey,
  RecipientType, RecipientId, Cc, Bcc, Attachments`, but no `TenantId`, so it defaults to `null`.
- Same defect, same shape, in `SendBulkEmailCommandHandler.Handle`
  (`Core.Application/Features/Email/Commands/SendBulkEmailCommand.cs:133-146`) and
  `ResendEmailCommandHandler.Handle` (`Core.Application/Features/Email/Commands/ResendEmailCommand.cs:67-83`,
  which copies `To/Subject/Body/...` from the original but likewise never copies/sets `TenantId`).
- `SentEmailLogRepository` (`Communication.Infrastructure/Persistence/Repositories/SentEmailLogRepository.cs`)
  adds **no manual tenant filtering** in `GetAllAsync` (lines 19-60), `GetByIdAsync` (68-69), or
  `GetStatisticsAsync` (93-136) — it relies entirely on the DbContext global filter from §3.1.
- **Combined effect:** per the filter's own documented semantics (§3.1), every row with
  `TenantId == null` — which, per the three handlers above, is **every single row ever written** —
  is treated as "system/global" and matches for literally any caller regardless of tenant context.
  `GET /api/v1/emails/sent`, `GET /api/v1/emails/{id}`, and `GET /api/v1/emails/statistics` will
  return every tenant's manually-composed email content (recipient address, subject, full HTML
  body, CC/BCC, attachment URLs) to **any** admin — of any tenant — holding the ordinary
  `emails.view` permission. This is a direct instance of the CLAUDE.md P0 category "cross-tenant
  access." Gated behind `Communication.ManualEmails.Enabled` (default `false`), so requires the
  feature to be turned on for the tenant(s) involved — once it is, this is fully live with no
  further preconditions.
- **Not the same bug as the CustomFields precedent** (that one was a genuinely-designed
  global/tenant split with a narrow app-level TOCTOU gap for the global case): here, `SentEmailLog`
  has no documented "global email log" concept at all (§1) — this reads as an outright omission
  (the write path simply forgot to stamp `TenantId`), not a deliberate design choice with a known
  edge case.

### 3.3 Cross-module FK/navigation, indexing, provider nuances

- **VERIFIED — real FK/navigation exists, into Core.Domain only (see §1 for the architectural
  discussion).** `DeliveryAttemptConfiguration.cs:15-18`:
  `builder.HasOne(a => a.SentEmailLog).WithMany().HasForeignKey(a => a.SentEmailLogId).OnDelete(DeleteBehavior.Cascade)`.
  `MessageTemplateVersionConfiguration.cs:16-19`: identical pattern for `Template`/`TemplateId`.
  No FK/navigation to any peer bounded-context module (Identity/Entitlements/CustomFields/etc.) —
  clean on the rubric's primary concern.
- **VERIFIED — `MessageTemplate` uniqueness index correct across all 3 providers, including the
  null-handling nuance.** EF model: `HasIndex(t => new { t.Key, t.Language, t.TenantId }).IsUnique()`
  (`MessageTemplateConfiguration.cs:15`). Migrations confirmed read directly:
  SqlServer (`.../SqlServer/20260708163633_InitialCommunication.cs:217-222`) and Oracle
  (`.../Oracle/20260708163650_InitialCommunication.cs:217-222`) both add
  `filter: "[TenantId] IS NOT NULL"` / `"\"TENANTID\" IS NOT NULL"` to exclude global rows from the
  uniqueness check (SQL Server/Oracle would otherwise treat multiple NULL-TenantId rows as
  duplicate-key collisions); PostgreSQL (`.../PostgreSql/20260708163702_InitialCommunication.cs:217-221`)
  has no such filter, correctly relying on Postgres's native distinct-NULL behavior. This is the
  identical, correct pattern CustomFields.md verified for its own module — reconfirmed independently
  here for MessageTemplate, not assumed. Same narrow, low-severity residual gap as the CustomFields
  precedent: DB-level uniqueness among **global** (TenantId=null) rows relies solely on the
  app-level `GetByKeyAsync` pre-check (`CreateMessageTemplateCommandHandler.cs:62-66`), a TOCTOU race
  under concurrent global-template creation. Per-tenant uniqueness (the primary requirement) is
  solid on all 3 providers.
- **VERIFIED — `TenantId` indexed** on the two dead entities that declare it:
  `ChannelConfigurationConfiguration.cs:16` (composite, unique, with `SentSmsLogConfiguration.cs:17`
  a plain index). Moot in practice (§0) but present and correct.
- **VERIFIED — Repository duplicate-key check.** `MessageTemplateRepository.GetByKeyAsync`
  (`MessageTemplateRepository.cs:16-41`) checks tenant-specific first, falls back to global — correct
  precedence for the documented override semantics. Does not explicitly discuss soft-deleted rows in
  the same defensive way CustomFields.md's `KeyExistsAsync` did, but `GetByKeyAsync` does filter
  `!t.IsDeleted` (lines 30, 38), consistent.
- **VERIFIED — Soft-delete cleanup job registered.** `CommunicationSoftDeleteCleanupJob : SoftDeleteCleanupJob<CommunicationDbContext>`
  (`CommunicationSoftDeleteCleanupJob.cs:20-30`), registered as `IAutoRegisteredJob`
  (`DependencyInjection.cs:89-91`).
- **VERIFIED — Feature/permission/menu provider self-consistency, with one confirmed break.**
  `CommunicationPermissionProvider` emits exactly `notifications.{view,create,update,delete}`,
  `message-templates.{view,create,update,delete}`, `emails.{view,create}` — matches the
  Controllers' `[PermissionRequired]` attributes exactly (§4) and the frontend's
  `permission-constants.ts` exactly (§5). `CommunicationFeatureProvider` defines all 7 feature keys
  referenced by every `IRequireFeature` command in this module (`Communication.Enabled`,
  `.EmailTemplates.Enabled` [+`.MaxPerTenant`], `.ManualEmails.Enabled` [+`.MaxPerDay`],
  `.BulkEmails.Enabled`, `.Notifications.Enabled`) — self-consistent, all default `"false"`.
  **However:** see finding B5 below — the **menu** provider's `Resource` key for Message Templates
  does not match, breaking menu visibility (a different self-consistency axis than
  permission-vs-controller, which is clean).
  - **B5 (MEDIUM) — Menu-visibility gate for "Message Templates" is broken; the item is
    permanently invisible to everyone, including fully-authorized users.**
    `CommunicationMenuProvider.cs:69-76` declares the Message Templates menu item with
    `Resource: "message_templates"` (**underscore**). The real permission resource key, used
    consistently everywhere else in this module (`CommunicationPermissionProvider.cs:63,74,85,96`,
    `MessageTemplatesController.cs` `[PermissionRequired("message-templates.*")]`, frontend
    `permission-constants.ts:14-17`), is `"message-templates"` (**hyphen**). Traced the consumer
    precisely: `GetMyMenuQueryHandler.cs:252-253` builds the visibility check as
    `adminPermissions.Contains($"{m.Resource}.view")` → checks for `"message_templates.view"`,
    which no user will ever actually hold (the real granted permission string is
    `"message-templates.view"`). Same pattern at `GetMyMenuQueryHandler.cs:426-428` (per-action
    resolution) and `GetMyRoutesQueryHandler.cs:172` (the "my routes" list, potentially also
    affecting client-side route-guarding — not traced further). **Effect: the "Message Templates"
    nav entry never renders for any user, ever, regardless of permissions held.** This is a
    fail-closed UI bug, not an authorization bypass — the Controller's own `[PermissionRequired]`
    checks use the correct hyphenated string and are unaffected, so direct navigation to
    `/communication/templates` still works and is still correctly permission-gated; only the menu
    (and possibly the "my routes" list) is broken.
- **Secret/credential storage — VERIFIED clean.** `EmailSettings.{User,Pass}` and
  `SmsSettings.{AccountSid,AuthToken}` are bound via `IOptions<T>` from configuration
  (`DependencyInjection.cs:56-57`), never hardcoded, never persisted to the database as plaintext by
  any live code path. `ChannelConfiguration.ConfigurationJson` carries a doc comment claiming
  "Encrypted config settings" (`ChannelConfiguration.cs:15`) with **no actual encryption
  implementation anywhere** — but since `ChannelConfiguration` is fully dead code (§0), this is a
  stale/aspirational comment on an unused field rather than a live plaintext-secret exposure. Flag
  for whoever eventually revives this entity: the comment overstates what the code does.

---

## 4. Host Layer

Files read in full: `EmailsController.cs`, `MessageTemplatesController.cs`, `NotificationsController.cs`.
Also `Host/API/Behaviors/DomainExceptionHandler.cs`, `Host/API/Middleware/GlobalExceptionMiddleware.cs`
(reused understanding from the module's existing clean encrypted-id finding — no new throw sites
were found in this module's live handlers, so the 500-producing mechanism CustomFields.md found
does not reproduce here; see §2.5).

- **VERIFIED — Authorization on every action.** All 3 controllers: `[Authorize]`/`[AdminOnly]` +
  `[EnableRateLimiting("per-user")]` at class level (`EmailsController.cs:25-27`,
  `MessageTemplatesController.cs:23-25`, `NotificationsController.cs:24-25` — note
  `NotificationsController` omits the explicit `[Authorize]` at class level but the `AdminOnly`
  policy itself requires `RequireAuthenticatedUser()`, §social — functionally equivalent, confirmed
  via `DynamicPermissionPolicyProvider.cs:46-49`). Every action additionally carries
  `[PermissionRequired("...")]` matching `CommunicationPermissionProvider` exactly (§3).
- **N/A — no webhook receiver endpoints in this module** (§2.6, stated once here for the Host-layer
  half of the same instruction rather than duplicated).
- **VERIFIED — no reproduction of the CustomFields-class malformed-id 500.** Because every id-bearing
  handler in this module's live call graph uses `TryDecrypt`/`TryParse` with clean `Guid`-or-null
  guards (§2.5), no exception escapes to `GlobalExceptionMiddleware`'s generic 500 arm for a
  malformed id anywhere traced in this module.
- **VERIFIED — good defensive pattern.** `MessageTemplatesController.Preview:190-205` wraps
  `_templateRenderer.RenderRaw(...)` (which parses/executes arbitrary Scriban syntax) in a
  try/catch, correctly returning `BadRequest` instead of letting a malformed-template-syntax
  exception reach the global handler. Worth calling out as the module doing this correctly in
  exactly the place it matters most (arbitrary user-supplied template text).
- **B6 (LOW/COSMETIC) — imprecise HTTP status mapping, same class as CustomFields.md's own
  finding, same severity.**
  - `EmailsController.GetSentEmailById:150` and `MessageTemplatesController.GetById:80` both do
    `result.IsSuccess ? Ok(...) : NotFound(...)` — maps *any* failure (including a malformed-id
    `Error.Validation`) to 404 instead of 400. Currently harmless (both underlying handlers only
    ever return `NotFound`-typed errors in practice) but the same generically-wrong pattern
    CustomFields.md flagged.
  - `MessageTemplatesController.Update:121` does `result.IsSuccess ? NoContent() : NotFound(...)` —
    here it's slightly more than cosmetic, since `UpdateMessageTemplateCommandHandler` **can**
    return `Error.Validation` (malformed Scriban syntax, `Result.Failure(Error.Validation(...))` at
    `UpdateMessageTemplateCommandHandler.cs:47`) which would incorrectly surface as 404 instead of
    400.
  - `EmailsController.SendEmail/SendBulkEmail/UploadImage/UploadAttachment` and
    `MessageTemplatesController.Create` all map every non-success `Result` to 400, including a
    `Forbidden` error from a disabled `IRequireFeature` gate — same "Forbidden mis-mapped to 400
    instead of 403" pattern CustomFields.md flagged, same low severity.
- **VERIFIED — race-condition duplicate-key create is uncaught, same systemic gap as CustomFields.md
  found for its own module, not unique to Communication.** A true concurrent double-submit of an
  identical `(Key, Language, TenantId)` on `POST /message-templates` would throw an unwrapped
  `DbUpdateException` from the DB unique-constraint (§3.3), which is not in `DomainExceptionHandler`'s
  known-type list and would fall through to the generic 500 arm. Low probability, not
  Communication-specific.

---

## 5. Frontend

Frontend location confirmed: **three separate sub-modules under `SCRIPE-Frontend/src/modules/admin/communication/`**
(`message-composer/` for Email, `send/` for the Notification composer, `templates/` for
MessageTemplates — each with its own domain/data/presentation Clean-Architecture split), plus a
**shared, app-wide notification-bell consumer** at `SCRIPE-Frontend/src/core/notification/` +
`src/core/ui/notification/` that is not part of the `modules/admin/communication` tree but
consumes the same `NotificationsController` endpoints for the current user's own inbox (as opposed
to the admin "send a notification" composer). No dedicated frontend exists for SMS (see §5.4) or
for the dead `ChannelConfiguration`/log-query verticals — consistent with §0's dead-code finding,
not a frontend gap.

Files read: `permission-constants.ts`; all three sub-modules' `*.endpoints.ts`, `di.ts`,
`*Model.ts`/DTOs, `*Mapper.ts`, `*Requests.ts`, main view + viewmodel (+`useTemplateFormViewModel.ts`,
`HistorySection.tsx`); `core/notification/entities/NotificationItem.ts`,
`repositories/NotificationBellRepository.ts`, `services/NotificationBellService.ts`,
`core/ui/notification/useNotificationViewModel.ts`; both locale files (`messaging.en.ts` read in
full, `messaging.ar.ts` assumed parallel — not independently re-read key-by-key).

- **VERIFIED — permission-constants.ts vs Controller vs PermissionProvider: exact match, all 10
  keys.** `permission-constants.ts:8-21` — `notifications.{view,create,update,delete}`,
  `message-templates.{view,create,update,delete}` (hyphenated, correctly), `emails.{view,create}`.
- **VERIFIED — Edit/Delete are reachable for Message Templates (contrast with the CustomFields
  precedent bug, not a repeat of it).** `MessageTemplatesView.tsx:209-239` wires `getActions`
  (Edit/Preview/Clone/Export/Delete) and `useMessageTemplatesViewModel.ts:219-221` wires
  `deleteService: async (id) => { await repo.delete(id); }`. Both present — fully reachable.
- **VERIFIED — Cancel/Resend reachable for Email history.** `HistorySection.tsx:357-379` wires
  per-row Cancel (Pending only) and Resend (Failed only) buttons calling
  `vm.cancelEmail`/`vm.onResend`, both backed by real mutations in `useEmailComposerViewModel.ts`.
- **VERIFIED — Loading/empty/error states genuinely distinct, checked in two independent places.**
  Email history: `HistorySection.tsx:272-280` delegates to the shared `<SectionState isLoading=...
  error=... onRetry=... isEmpty=... emptyMessage=...>` component — three real, separately-driven
  props. Notification target search: `NotificationSenderView.tsx` renders a dedicated loading
  spinner (136-141), a dedicated error branch (`vm.isTargetSearchError`, 162-166), and a dedicated
  no-results branch (167-173) as genuinely separate JSX, not a collapsed catch-all.
- **VERIFIED — DTO shape matches, checked field-by-field for every response type in this module:**
  - `SentEmailJson` (`EmailModel.ts:25-43`) vs backend `SentEmailResponse`
    (`EmailQueryContracts.cs:13-31`) — exact match, including the `status` string union matching
    the C# enum's `.ToString()` values exactly (`Sent/Failed/Pending/Cancelled`).
  - `EmailTemplateJson`/`EmailTemplateListResponseJson` (used by the Email composer's template
    picker, hitting the *MessageTemplates* list endpoint) — exact field match against
    `MessageTemplateResponse` (Core.Application version).
  - `MessageTemplateJson` (`MessageTemplateModel.ts:7-26`) vs `MessageTemplateResponse`
    (`Core.Application/Features/MessageTemplates/Queries/MessageTemplateQueryContracts.cs:12-31`)
    — exact match, **and correctly declares `pageNumber`/`pageSize`** on
    `MessageTemplateListResponse:31-36`, matching `Core.Application.Common.PagedResult<T>`'s real
    property names (`PagedResult.cs:9-12`) — this is the one place in the module where the F-21/F-22
    repo-wide pagination-naming fix is confirmed to actually apply and hold.
  - `NotificationResponse`/`UnreadCountResponse` (`core/notification/entities/NotificationItem.ts:8-19,28-30`)
    vs backend `NotificationResponse`/`UnreadCountResponse` (`Core.Application/DTOs/NotificationDTOs.cs:25-36,51`)
    — exact match.
  - `SentEmailListResponseJson`/`EmailTemplateListResponseJson` intentionally declare only
    `{items, totalCount}` (a subset of the real `PagedResult<T>` wire shape) — not a lying type,
    just a minimal one; the two extra real fields (`pageNumber`/`pageSize`) are genuinely unused by
    this module's pagination (it tracks its own page state client-side), so this is clean, not a
    repeat of the CustomFields `page`-vs-`pageNumber` bug.
- **B7 (MEDIUM) — `page`/`pageNumber` naming bug reappears, in a different DTO than the one the
  repo-wide sweep evidently covered — reconfirms the task's suspicion that this needed re-checking,
  not just trusting the "fixed repo-wide" note.** `core/notification/entities/NotificationItem.ts:24`
  declares `NotificationListResponse.pageNumber: number`. The actual backend response for this
  specific endpoint (`GET /api/v1/Notifications`) is **not** `Core.Application.Common.PagedResult<T>`
  — it's a bespoke record, `Core.Application.DTOs.NotificationDTOs.cs:41-46`:
  ```csharp
  public sealed record NotificationListResponse(
      IReadOnlyList<NotificationResponse> Items, int TotalCount, int Page, int PageSize);
  ```
  The real wire property is `page` (camelCase of `Page`), not `pageNumber`. Because this DTO is
  hand-rolled rather than the common `PagedResult<T>`, it evidently fell outside whatever
  pattern-matching the repo-wide F-21/F-22 sweep used, and — unlike the CustomFields case, where the
  frontend had the *stale* name — here the frontend guessed the *new/correct-elsewhere* convention
  (`pageNumber`) for a backend field that never adopted it (`page`). **Currently non-crashing**: the
  sole consumer, `useNotificationViewModel.ts:83` (`if (mountedRef.current) setNotifications(data.items)`),
  only ever reads `.items`, never `.pageNumber` — so the always-`undefined` value is silently
  unused today. Same latent-bug shape as the original CustomFields finding, different direction,
  different DTO, not yet fixed here.
- **B8 (LOW) — silent error swallowing on the notification bell.** `useNotificationViewModel.ts`'s
  `fetchList` (77-89), `markAsRead` (92-107), and `markAllAsRead` (109-119) all wrap their repo
  calls in `try { ... } catch { /* silently fail */ }` with **no user-visible error state at all** —
  if any of these calls fail, the bell dropdown just silently doesn't update, with zero toast/error
  UI. Minor UX gap, same class of finding CustomFields.md flagged as minor for its entity-types load
  failure.
- **B9 (LOW) — dead locale strings**, corroborating the §0 dead-code finding on the frontend side.
  `messaging.en.ts`: `notifications.priority`/`.priorityLow/Normal/High/Urgent` (lines 284-288) and
  `.categoryPerformance`/`.typeSystem` (308, 305) are never referenced by
  `useNotificationSenderViewModel.ts`'s actual `typeOptions`/`categoryOptions` arrays (148-160,
  which only use Info/Success/Warning/Error and General/Security/System/Activity) or by
  `NotificationSenderView.tsx`.
- **B10 (LOW) — partial backend/frontend feature parity gaps, not blocking.** The Email module has
  no UI for `GET /api/v1/emails/statistics` (dashboard), `GET /api/v1/emails/{id}` (single-email
  detail view), or `POST /api/v1/emails/upload-image` (inline image embedding in the rich-text
  body — only file-attachment upload is wired via `AttachmentUploader.tsx`). All three exist and
  work correctly on the backend; none are reachable from the shipped Email Composer UI. Likely
  simply not-yet-built rather than broken, flagged for completeness per the task's DTO/wiring
  checklist.
- **Minor, cosmetic route-casing note (not a frontend bug):** both `email.endpoints.ts`-adjacent
  Notification endpoint files (`notification-sender.endpoints.ts:4-5`,
  `core/notification/services/notification.endpoints.ts:4-9`) correctly use capitalized
  `${V1}/Notifications/...`, matching `NotificationsController`'s actual emitted route (which uses
  the ASP.NET Core `[controller]` token — literally "Notifications" — instead of an explicit
  lowercase route like the other two controllers use). Both frontend consumers already accommodate
  this consistently; ASP.NET Core route matching is case-insensitive by default, so this is a
  backend-only naming inconsistency with no functional effect, mentioned for completeness.

---

## 6. Non-existent / foreign-tenant id handling

Checked explicitly for every id-scoped action reachable from the module's 3 controllers.

- **Email (`GetSentEmailById`, `ResendEmail`, `CancelEmail`):** malformed/undecryptable id →
  `_idEncryption.TryDecrypt` returns `null` → clean `Error.Validation("Invalid email ID.")` → 400
  (Resend/Cancel) or 404 (GetById, via the catch-all pattern in B6). Genuinely-nonexistent
  well-formed id → `GetByIdAsync` returns `null` → `Error.NotFound(...)`. **Foreign-tenant id is
  NOT distinguishable from either case, because — per finding B4 — every row has `TenantId = null`
  and the DbContext filter therefore never excludes anything; there effectively is no
  "foreign-tenant" case to test for Email, because the tenant partition that would create one was
  never applied in the first place.** This is the direct behavioral consequence of B4, cited here
  because it's exactly the dimension-6 question the task asked to trace explicitly.
- **MessageTemplates (`GetById`, `Update`, `Delete`, `Clone`, `Publish`, `Archive`):**
  genuinely-nonexistent id and malformed id both collapse to the identical
  `Error.NotFound`/`Error.Validation` response (`GetByIdAsync` returning `null`, or
  `TryDecrypt`/`Guid.TryParse` failing) — clean, no existence-leakage on those two axes. **A
  tenant-specific (non-global) template belonging to another tenant correctly 404s**, because the
  DbContext filter's `TenantId == CurrentTenantId` branch legitimately excludes it. **A *global*
  template, however, behaves identically for every caller regardless of tenant — not because of an
  existence-leakage bug, but because (per B2) nothing distinguishes "I own this" from "this is
  global and I'm allowed to view it" before allowing a mutation.** So: existence-leakage — clean;
  ownership-leakage on global rows for **write** operations — confirmed broken (B2).
- **Notifications (`MarkAsRead`, `DeleteNotification`):** ownership is enforced inside the
  repository call itself — `MarkAsReadCommandHandler.cs:38` calls
  `_repo.MarkAsReadAsync(decryptedId.Value, request.UserId, ct)`, i.e. the query is scoped to
  `WHERE Id = x AND UserId = currentUser` at the data layer, so a genuinely-missing id and another
  user's id both simply fail to match and return `false` → identical `Error.NotFound`. Clean
  pattern, no existence-leakage. (The concrete repository implementation lives in
  `Identity.Infrastructure`, outside this module's owned scope, and its SQL was not itself
  re-read — this conclusion is based on the parameters the Communication-adjacent handler passes,
  not on independently re-verifying the Identity-owned repository's query.)
- **Malformed/garbage id, all three controllers:** confirmed does **not** crash anywhere in this
  module — every path funnels through a `TryDecrypt`/`TryParse` guard before ever reaching a
  repository call, consistent with §2.5's clean finding.

---

## 7. Exit Gate

**NOT YET PASS.**

The module's encrypted-id handling (originally the only audited dimension) remains genuinely clean
and is now verified across 9+ handlers instead of 1. Pagination capping, permission-constant
parity, Edit/Delete UI reachability, and provider-level uniqueness-index correctness are all
verified clean. However, the following block PASS, ordered by severity:

1. **(P0) Cross-tenant exposure of every manually-sent email's full content.**
   `SendManualEmailCommandHandler.cs:186-205`, `SendBulkEmailCommandHandler.cs:133-146`,
   `ResendEmailCommandHandler.cs:67-83` (all in `Core.Application/Features/Email/Commands/`) never
   set `SentEmailLog.TenantId`, and the shared tenant filter (`BaseDbContext.cs:271,324-327`)
   treats `TenantId == null` as visible to all tenants by design. Result: `GET /api/v1/emails/sent`,
   `/{id}`, `/statistics` leak every tenant's sent-email subject/body/recipient/CC/BCC/attachments
   to every other tenant's admins holding `emails.view`. (§3.2, §6)
2. **(P1) Global MessageTemplates are mutable/deletable by any tenant's ordinary admin, and the
   shipped UI silently makes every created template global.** `useTemplateFormViewModel.ts:192-203`
   never sends `tenantId` on create → every template becomes `TenantId=null` → global.
   `UpdateMessageTemplateCommandHandler.cs:36-38`, `DeleteMessageTemplateCommandHandler.cs:36-38`,
   `CloneMessageTemplateCommandHandler.cs:39-41`, and Communication.Application's own
   Publish/Archive handlers add no ownership check before mutating a fetched template. Reachable
   via the normal UI, no direct-API-call needed. (§2.2 B2, §6)
3. **(P1) `CreateMessageTemplateCommand.TenantId` and `SendNotificationRequest.TenantId` are
   raw client-supplied fields trusted with zero ownership check** — a caller with ordinary
   `message-templates.create`/`notifications.create` and a direct API client (not the shipped UI,
   which never exercises either vector) can create a template for, or broadcast a notification to,
   an arbitrary tenant. (`MessageTemplateCommands.cs:18` +
   `CreateMessageTemplateCommandHandler.cs:45-47,88`; `NotificationDTOs.cs:75` +
   `SendNotificationCommandHandler.cs`). (§2.2 B1/B3)
4. **(P2/Medium) Message Templates nav item is invisible to everyone** due to a
   `message_templates` (underscore) vs `message-templates` (hyphen) mismatch between
   `CommunicationMenuProvider.cs:75` and the real permission key — fail-closed UI bug, not an
   authz bypass. (§3.3 B5)
5. **(P2/Medium) `NotificationListResponse.pageNumber` frontend/backend DTO-shape mismatch**
   (bell/inbox consumer) — currently non-crashing, same bug class the task asked to reconfirm as
   fixed; it is not fixed for this specific bespoke DTO. (§5 B7)
6. **(P3/Low, cleanup) Large confirmed-dead code surface** inside
   `Communication.Application`/`Communication.Domain` proper (`Send.*` vertical incl. a
   `TenantId = Guid.Empty` hardcode bug in the unreachable `SendSmsCommandHandler.cs:37`,
   `Queries/Templates/*`, `Queries/Logs/*`, `ChannelConfiguration` entity) — no live risk today
   (nothing invokes it) but real maintenance/confusion risk, and the root architectural cause
   (`MessageTemplate`/`SentEmailLog` filed under `Core.Domain` instead of `Communication.Domain`,
   §1) should be understood before any further work in this area to avoid a third parallel
   implementation. (§0, §1, §3.3)
7. **(P3/Low, cosmetic) Minor HTTP-status-mapping imprecision (Forbidden→400, catch-all-404 on
   Get/Update)**, silent error-swallowing on the notification bell, dead locale strings, unenforced
   `Communication.ManualEmails.MaxPerDay` quota on the live send path (only the dead handler
   enforces it), and missing frontend UI for statistics/single-email-view/inline-image-upload. None
   individually blocking. (§4 B6, §5 B8/B9/B10, §2.2)

**To reach PASS:** fix #1 by stamping `TenantId = _currentUser.TenantId` in all three
`Core.Application/Features/Email/Commands/*` write handlers (or, if "manual emails are always a
system/platform-level action" turns out to be the actual intended design, that needs to be an
explicit, documented decision — not an accidental omission — and the read-side queries would then
need an explicit system-admin-only gate rather than being reachable by ordinary tenant `emails.view`
holders). Fix #2 by adding the same `entity.TenantId != _currentUser.TenantId` guard CustomFields'
own Update/Delete handlers already use, to Update/Delete/Clone/Publish/Archive for MessageTemplates.
Fix #3 by removing client-supplied `TenantId` from `CreateMessageTemplateCommand`/
`SendNotificationRequest` entirely (server-derive from `_currentUser`), or by explicitly restricting
that field to a verified platform-level-admin path. Fix #4 by changing `Resource: "message_templates"`
to `"message-templates"` in `CommunicationMenuProvider.cs:75`. Fix #5 by renaming
`pageNumber`→`page` in `NotificationItem.ts:24` (or fixing the backend DTO to use `PagedResult<T>`
for consistency). Then re-verify #1-#3 with a live two-tenant smoke test (tenant A sends a manual
email / creates a template / sends a notification; confirm tenant B genuinely cannot see or affect
any of it even with the relevant feature flags on), and re-verify #4-#5 with a UI pass and a live
API response inspection respectively.
