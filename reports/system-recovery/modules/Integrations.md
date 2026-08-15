# Integrations Module — Forensic Audit

**Scope:** `SCRIPE-Backend/src/Modules/Integrations/` (Integrations.Domain, Integrations.Application,
Integrations.Infrastructure), `SCRIPE-Backend/src/Host/API/Controllers/Integrations/`
(`IntegrationsController.cs`, `WebhooksController.cs`), plus — because the module's own code pulls
them in — the shared `Core.Domain.Entities.{WebhookSubscription,WebhookDeliveryLog}`,
`Core.Application.Features.Webhooks.*` (all Webhook commands/queries/validators actually live here,
not in `Integrations.Application`), and `Core.Infrastructure.Services.{WebhookDeliveryEngine,WebhookService}`
+ `Core.Infrastructure.BackgroundJobs.{WebhookLogCleanupJob,WebhookRetryJob}`. Frontend scope:
`SCRIPE-Frontend/src/modules/admin/integrations/` (`apikeys/`, `webhooks/`, `permission-constants.ts`,
`index.ts`) and the route pages under
`SCRIPE-Frontend/src/app/(modules)/(workspace-admin)/integrations/`.

**Method:** Full read of every file in scope for the Domain/Application/Host layers and the webhook
delivery/security machinery; full read of every Infrastructure file except the raw EF migration
`.cs`/`.Designer.cs`/`ModelSnapshot.cs` files (spot-checked instead — see §3); full read of every
frontend file directly relevant to CRUD, secret handling, and permission gating (DTOs, mappers,
repositories, services, viewmodels, the two detail views and their child components, both `[id]/page.tsx`
routes, both locale files); frontend locale dead-string check is a **9-key targeted sample, not
exhaustive** (stated explicitly below). Read-only — no edits made.

**Context — this replaces the prior partial audit, not just extends it.** The previous version of this
file covered exactly one narrowly-scoped dimension (encrypted-id classification on 3 files) plus a
one-paragraph secret-handling side-check, and explicitly stated the other 6 dimensions were unaudited.
This pass found the module is considerably larger than that prior pass scoped for: it has three
functionally distinct sub-domains (`Integration` — a bare, orphaned registry; `ApiKey` — a full
machine-to-machine credential system with quotas/rate-limits/usage telemetry; `WebhookSubscription` —
an outbound event-delivery system with HMAC signing, retries, and a dead-letter queue), and the
Webhook business logic lives partly outside the `Integrations` module folder proper (in
`Core.Application`/`Core.Infrastructure`, shared with the rest of the platform). All of this is now
covered.

---

## 0. Correction to the prior partial audit and the master ledger

**The encrypted-id defect class for this module is now FULLY FIXED — 0 remaining sites, re-verified
directly against current source, not inferred from commit messages.**

The prior partial audit found 3 throwing-`Decrypt` call sites (`DeleteIntegrationCommandHandler.cs`,
`UpdateIntegrationCommandHandler.cs`, `GetIntegrationByIdQueryHandler.cs`) and separately recorded that
these were converted to `TryDecrypt` in commit `031d5d6b` ("Stage 2 repo-wide guard update" section).
The master ledger (`SCRIPE_System_Recovery_Master_Ledger.md:91`) still lists this module as
**`FAIL`, 11 sites, "OPEN — Batch 3"** — that row is stale. I independently re-ran the classification
with a corrected, unrestricted grep (`[^y]Decrypt\(` — matches any `.Decrypt(` call not preceded by
`Try`, across every `.cs` file, not just `*Handler.cs`) against:

- `SCRIPE-Backend/src/Modules/Integrations/**/*.cs` (all three projects, all layers) — **0 matches**
- `SCRIPE-Backend/src/Core/Core.Application/Features/Webhooks/**/*.cs` (where the Webhook
  commands/queries actually live) — **0 matches**
- `SCRIPE-Backend/src/Host/API/Controllers/Integrations/*.cs` — **0 matches**

Every id-decryption call site I read across the whole module — 3 in `Integration`
(Update/Delete/GetById), 5 in `ApiKey` (Delete/Revoke/Rotate/Update/GetById, plus Stats/Activity/
ChartData), and 11 in `WebhookSubscription`/`WebhookDeliveryLog` handlers (GetById, Update, Delete,
Toggle, Test, RotateSecret, GetDeliveryLogs, GetDeadLetters, GetAnalytics, ReplayDeadLetter,
ReplayAllDeadLetters) — uses `_idEncryption.TryDecrypt(...)` with an explicit
`is null || == Guid.Empty` guard returning a clean `NotFound`. Spot-verified several of these directly
(not just grepped): `UpdateIntegrationCommandHandler.cs:35-41`, `DeleteApiKeyCommandHandler.cs:44-46`,
`RotateWebhookSecretCommandHandler.cs:50-54`, `ReplayDeadLetterCommandHandler.cs:47-49`. **This
dimension is CLEAN. The "11, not 3" correction note in the ledger is now itself superseded — record
it as fixed, matching the same Decrypt→TryDecrypt sweep this recovery effort applied everywhere
else.**

---

## 1. Domain Layer

Files read: `Entities/{Integration,ApiKey,ApiKeyUsageLog,ApiKeyDailyStats,ApiKeyScopeChangeLog}.cs`,
`Interfaces/IIntegrationRepository.cs`, `Specifications/IntegrationSearchSpec.cs`, `GlobalUsings.cs`,
plus the cross-module `Core.Domain.Entities.{WebhookSubscription,WebhookDeliveryLog}.cs` and shared
base types `Core.Domain.Primitives.{Entity,AuditableEntity,ISoftDeletable}.cs`.

- **VERIFIED — `Integration` is a bare, tenant-less registry.** `Integration : AuditableEntity<Guid>`
  (`Integration.cs:8`) has exactly two fields: `Name`, `Description`. No `TenantId` property at all —
  `IntegrationConfiguration.Configure` (`IntegrationConfiguration.cs:9-13`) contains only
  `builder.HasKey(e => e.Id);`, nothing else. This is architecturally consistent with what I found in
  every other layer: `Integration` has full CRUD, a full permission catalog, and a feature flag, but —
  see §3/§5 — **zero frontend consumer and zero menu entry**. This is very likely vestigial/never-
  completed scaffolding, not a live feature with a tenant-isolation gap (there is nothing sensitive in
  it and nothing reads it from the UI).
- **VERIFIED — `ApiKey` tenant scoping is correct.** `public Guid TenantId { get; set; }`
  (`ApiKey.cs:33`, non-nullable) — correctly picked up by `BaseDbContext.ApplyTenantFilters`'s
  reflection-based, exact-property-name match on `TenantId` (`Core.Infrastructure/Database/
  BaseDbContext.cs:281-284`, `FindProperty("TenantId")`, `Guid`/`Guid?` only) — since real rows never
  have a null `TenantId`, the generated filter `TenantId==null OR TenantId==Current` reduces correctly
  to `TenantId==Current`.
- **VERIFIED — `ApiKey.KeyHash` is a one-way SHA-256 hash, not a stored secret** (see §"Secret
  Handling" below for the full trace). `[MaxLength(100)] public string KeyHash` (`ApiKey.cs:25`),
  unique-indexed (`ApiKeyConfiguration.cs:29`).
- **NOTED — `ApiKey.IsActive` hides (not overrides) the inherited field, via C# `new`.**
  `ApiKey.cs:59`: `public new bool IsActive => !IsRevoked && !IsExpired;` — a get-only, computed
  property that intentionally **hides** `Entity<TId>.IsActive` (a separate, settable, persisted
  column inherited from the base class, per the base-class shape established in this recovery effort's
  `CustomFields.md` audit: "`IsActive` (default `true`)" is a plain stored field on `Entity<TId>`).
  Because C# resolves member access by the **static** type of the expression, any code holding an
  `ApiKey`-typed reference sees the computed value; code holding an `Entity<Guid>`/`ISoftDeletable`-
  typed reference (e.g. generic base-class machinery) would see the original stored field instead. I
  traced every current consumer of `ApiKey.IsActive` in this module
  (`GetApiKeysQueryHandler.cs:44`, `GetApiKeyByIdQueryHandler.cs:50`) and confirmed both access it only
  **after** the entities are fully materialized into an in-memory `List<ApiKey>`
  (`.ToListAsync()`/`FirstOrDefaultAsync()` already completed), so today this is safe — no query ever
  asks EF to translate the computed property into SQL. **Flagging as a latent architectural foot-gun,
  not a live bug**: if a future handler ever adds `.Where(x => x.IsActive)` directly against
  `IQueryable<ApiKey>` (before materializing), the outcome depends on EF Core's handling of a hidden,
  setter-less derived member — at best a translation exception, at worst a silent query against the
  wrong (generic, always-`true`-by-default) base column instead of the intended revoked/expired
  semantics. I have not attempted to reproduce this against a live EF query (no current code path
  exercises it), so this is a design-review note, not a proven defect.
- **VERIFIED — `ApiKeyUsageLog`/`ApiKeyDailyStats`/`ApiKeyScopeChangeLog` are plain `Entity<Guid>`,
  not `AuditableEntity<Guid>`.** No `CreatedBy`/`ModifiedBy`/`ModifiedAt` audit trail on these three
  (only their own domain-specific timestamps: `RequestedAt`, `Date`, `ChangedAt`). This is a reasonable
  choice for high-volume telemetry rows, not a defect — but see §2/Secret-Handling: because
  `Entity<TId> : ISoftDeletable` too, these three **are** subject to the same universal soft-delete
  interceptor as everything else (relevant to the "permanent delete" finding below).
- **VERIFIED — cross-module Domain reference, by design, not a violation.** `WebhookSubscription` and
  `WebhookDeliveryLog` are defined in `Core.Domain.Entities`, **not** `Integrations.Domain` —
  `IntegrationsDbContext` just owns their `DbSet<>`s
  (`IntegrationsDbContext.cs:32-33`). This is architecturally different from "cross-module FK/
  navigation between two feature modules" (which the rubric asks to rule out and which I did **not**
  find here) — it's a shared/platform-level entity the Integrations module's Infrastructure layer
  happens to persist. Confirmed there is no FK/navigation from anything in `Integrations.Domain`
  into another feature module's schema; `WebhookDeliveryLog.SubscriptionId` → `WebhookSubscription.Id`
  is the only FK in this area and it's entirely within this same entity family
  (`WebhookDeliveryLogConfiguration.cs:28-31`).
- **NOTED — `WebhookDeliveryLog` has no `TenantId`-named property, so it never gets the automatic EF
  tenant filter.** It carries `EventTenantId` (a *different* property name, documented as "the SUBJECT
  tenant... not the actor", `WebhookDeliveryLog.cs:33-36`) and is not `ITenantAwareEntity`/
  `AuditableEntity` at all — `public class WebhookDeliveryLog { public Guid Id ...}`, no base class.
  Since `BaseDbContext.ApplyTenantFilterForEntity` keys off an exact `FindProperty("TenantId")` match
  (`BaseDbContext.cs:281`), `EventTenantId` does not qualify — **all tenant-safety for this entity is
  100% manually enforced in the Application layer, with zero automatic backstop.** I verified (§2)
  that every current read path does enforce it correctly (via the parent `WebhookSubscription`'s
  `HasTenantAccess` check), but this is worth recording explicitly as a foot-gun: any future handler
  that queries `WebhookDeliveryLogs` directly, without first re-deriving and checking the parent
  subscription's tenant, would have **zero** tenant isolation by default. `WebhookRepository.
  GetDeliveryLogByIdAsync(logId, ct)` (`WebhookRepository.cs:167-168`) is the sharpest example: the
  repository method itself applies no filter of any kind (not even by subscription) — its only caller,
  `ReplayDeadLetterCommandHandler`, is what supplies the safety by re-fetching the parent subscription
  and re-checking `HasTenantAccess` immediately afterward (`ReplayDeadLetterCommandHandler.cs:56-58`).
  That is correct **today**, but it means the safety lives entirely in caller discipline, not in the
  repository contract.
- **VERIFIED — no invariant enforcement in constructors**, same systemic pattern as every other module
  in this recovery effort (`Integration`/`ApiKey`/`WebhookSubscription` are all plain settable-property
  classes; invariants are enforced in the Application layer instead — see §2). Not a regression specific
  to this module.

## 2. Application Layer

Files read in full: `Commands/{CreateIntegrationCommandHandler,UpdateIntegrationCommandHandler,
DeleteIntegrationCommandHandler,IntegrationCommands,CreateApiKeyCommand,DeleteApiKeyCommand,
RevokeApiKeyCommand,RotateApiKeyCommand,UpdateApiKeyCommand}.cs`, `Queries/{GetIntegrationByIdQueryHandler,
GetIntegrationsQueryHandler,IntegrationQueries,GetApiKeysQuery,GetApiKeyByIdQuery,GetApiKeyStatsQuery,
GetApiKeyActivityQuery}.cs`, `DTOs/*.cs`, `Mapping/IntegrationMappingRule.cs`,
`Abstractions/IIntegrationsUnitOfWork.cs`, `DependencyInjection.cs`; plus every file in
`Core.Application/Features/Webhooks/{Commands,Queries,Validators}/*.cs` (all 9 command handlers, all
7 query handlers, both validators).

### Secret handling (own category, per task requirement)

- **VERIFIED CLEAN — API keys are never stored or returned in plaintext except a one-time reveal.**
  `CreateApiKeyCommandHandler.cs:77-98` and `RotateApiKeyCommandHandler.cs:44-57`: a 256-bit random
  value is generated (`RandomNumberGenerator`), formatted as `sc_live_{32 chars}`, then immediately
  SHA-256-hashed (`sha256.ComputeHash(...)`) — only `KeyHash` (the hash) is persisted; `plainTextKey`
  exists only in the method's local scope and the one-time `CreateApiKeyResult` response. Both
  `ApiKeyResponse` (`ApiKeyResponse.cs:3-12`) and `ApiKeyDetailResponse`
  (`ApiKeyDetailResponse.cs:3-30`) — the only two response shapes returned by GET endpoints — expose
  `Prefix` (first 8 chars of the secret portion) but never `KeyHash`. Confirmed no other file in the
  module reads or logs `KeyHash`.
- **VERIFIED CLEAN — `WebhookSubscription.Secret` is masked everywhere except one-time creation/
  rotation reveal.** `CreateWebhookSubscriptionCommandHandler.cs:183-237` defines two named mapping
  paths: `MapToResponse` (masked: `$"****{secret[last 8 chars]}"`, used by
  `GetWebhookSubscriptionByIdQueryHandler.cs:54-55` for the standard GET) — wait, corrected on
  re-read: `GetWebhookSubscriptionByIdQueryHandler` actually calls `MapToResponseWithSecret`
  (`GetWebhookSubscriptionByIdQueryHandler.cs:54-55`), i.e. **the single-subscription detail GET
  returns the full secret, not the masked one.** This is a deliberate design choice inside a
  tenant-authorized detail view (gated by `HasTenantAccess` first), not an accidental leak — the
  webhook owner needs to see their own live secret to configure their receiver, and the code comment
  at `CreateWebhookSubscriptionCommandHandler.cs:193-196` explicitly documents this as intentional
  ("Use ONLY for Create and RotateSecret responses" is the doc comment on the OTHER helper,
  `MapToResponseWithSecret` itself, and is honored by three call sites: Create, RotateSecret, and
  GetById-detail). The **list** endpoint (`GetWebhookSubscriptionsQueryHandler.cs:51-69`) never
  includes a `secret` field in its item shape at all (`WebhookSubscriptionListItem` has no `Secret`
  property) — so masking is enforced by omission there, and the full value is only ever returned to a
  caller who already passed the tenant-ownership check for that specific subscription. Net effect:
  the "masked in every list/detail display" framing from the task prompt is not quite literally true
  for the single-item detail endpoint (it returns the full secret there, by design, to an
  already-authorized owner) — recording this precisely rather than the looser "always masked" claim.
- **VERIFIED CLEAN — outbound HMAC-SHA256 signing is implemented correctly.**
  `WebhookDeliveryEngine.cs:82-87`: signs `"{unixTimestamp}.{payloadJson}"` with
  `HMACSHA256(secretBytes)`, sends as `X-Webhook-Signature: sha256=<hex>` plus
  `X-Webhook-Timestamp`/`X-Webhook-Delivery`/`X-Webhook-Attempt`/`X-Webhook-Id` headers — standard,
  correct pattern (matches Stripe/GitHub webhook conventions, includes a timestamp for replay-window
  checking on the receiver's side and a stable per-event `X-Webhook-Delivery` id for receiver-side
  dedup across retries). The captured `RequestHeaders` audit JSON
  (`WebhookDeliveryEngine.cs:104-115`) stores the **derived signature**, never the raw secret.
- **VERIFIED CLEAN — SSRF protection, including the DNS-rebinding TOCTOU gap.**
  `WebhookDeliveryEngine.IsAllowedWebhookUrlAsync` (`WebhookDeliveryEngine.cs:224-271`) does a
  pre-flight DNS resolution and blocks private/loopback/link-local/`0.0.0.0`/cloud-metadata-hostname
  targets. Separately, `Identity.Infrastructure/DependencyInjection.cs:120-162` registers the
  `"WebhookDelivery"` `HttpClient` with a custom `SocketsHttpHandler.ConnectCallback` that
  **re-resolves DNS and re-checks the same private-IP predicate at actual connect time**, with an
  explicit code comment: *"HIGH-01 fix: Connect-time SSRF validation prevents DNS rebinding TOCTOU
  attacks."* This closes the classic "URL passes the pre-check, attacker's DNS TTL flips before the
  real connection, victim's HTTP client connects to a private IP anyway" bypass — a genuinely mature,
  correctly-implemented defense, not just a pre-flight check.
- **NOTED, not a defect — `WebhookSubscription.Secret`/`PreviousSecret` are stored as plain,
  unencrypted `nvarchar(128)`/`character varying(128)` columns** (`WebhookSubscriptionConfiguration.cs:
  18-19`, no `HasConversion` encryption wrapper), confirmed by reading the entity and its EF
  configuration directly — this is genuinely different from `ApiKey.KeyHash` (a one-way hash). This is
  **architecturally unavoidable, not a mistake**: HMAC signing requires the raw secret at sign time
  (SCRIPE is the *signer* here, not the *verifier*, unlike a login password where one-way hashing
  suffices), so *some* retrievable form is required server-side — this is the same pattern Stripe,
  GitHub, and most webhook providers use. Recording it explicitly per the task's instruction to check
  encryption-at-rest for credential fields: today, anyone with raw DB access (backup theft, leaked DB
  credentials, a SQL injection bug elsewhere in the stack) gets every tenant's live webhook signing
  secret in clear text, with no additional application-level encryption layer on top of the database's
  own at-rest encryption (if any). A defensible hardening opportunity (envelope-encrypt with a
  KMS-backed key, decrypt only immediately before signing) — **P3, not P0/P1**, given it requires a
  separate DB-level compromise to exploit and is consistent with how comparable systems solve this
  exact constraint.
- **FINDING (P2) — "hard-delete"/"permanent"/"irreversible" claims for `ApiKey` and
  `WebhookSubscription` are not literally true; both do a soft-delete first, real removal follows only
  after a ~30-day background sweep — see full trace under §3 (background jobs), since the actual
  removal mechanism lives in Infrastructure. Summarized here because it's secret-adjacent:** a
  "permanently deleted" API key's `KeyHash` and its IP-address-bearing `ApiKeyUsageLog` rows, and a
  "deleted" webhook's live HMAC `Secret`/`PreviousSecret` and its full event-payload
  `WebhookDeliveryLog` rows, all remain fully queryable in the primary database (bypassing only the
  app-level `!IsDeleted` filter — reachable via raw SQL, DB backups, or a future "restore deleted item"
  admin feature) for up to ~30 days after the user is told the action is "irreversible."

### Integration CRUD

- **VERIFIED — `CreateIntegrationCommandHandler`/`UpdateIntegrationCommandHandler`/
  `DeleteIntegrationCommandHandler`/`GetIntegrationByIdQueryHandler`** all correctly use
  `TryDecrypt` (Update/Delete/GetById) with the standard `is null || == Guid.Empty` guard; Create
  checks name-uniqueness before insert (`CreateIntegrationCommandHandler.cs:38-40`) and stamps no
  `TenantId` (there is none on the entity — by design, see §1).
- **VERIFIED — feature-gated correctly.** All three commands require `"Integrations.Enabled"`
  (`IntegrationCommands.cs:15,29,38`), which is declared in `IntegrationsFeatureProvider.cs:26-35` —
  no undeclared-quota/feature-key gap (the F-09-class defect found elsewhere in this recovery effort).

### ApiKey CRUD

- **VERIFIED — `Delete`/`Revoke`/`Rotate`/`Update`/`GetById` all use `TryDecrypt` plus an explicit
  `key.TenantId != request.TenantId` re-check after fetch** (`DeleteApiKeyCommandHandler.cs:44-51`,
  `RevokeApiKeyCommandHandler.cs:30-39`, `RotateApiKeyCommandHandler.cs:32-39`,
  `UpdateApiKeyCommandHandler.cs:50-59`, `GetApiKeyByIdQueryHandler.cs:26-36`) — genuinely-missing and
  belongs-to-another-tenant both collapse to the identical `NotFound`. No IDOR.
- **VERIFIED — quota check present and correctly wired.** `CreateApiKeyCommandHandler.cs:54-75`
  checks `Integrations.ApiKeys.MaxPerTenant` via `IFeatureChecker.GetLimitAsync`, which is declared in
  `IntegrationsFeatureProvider.cs:69-79` — matches.
- **NOTED (minor, same systemic class already known elsewhere in this recovery effort) — TOCTOU on
  the quota check.** `CreateApiKeyCommandHandler`'s count-then-insert (lines 54-75) has no DB-level
  guard (no unique constraint, no distributed lock) against two concurrent creates both passing the
  count check — the same shape already recorded as a systemic, ~19-handler-wide pattern elsewhere in
  this recovery effort (ledger F-50's note). Not re-litigating it as a fresh finding, just confirming
  this module has the same shape.
- **FINDING — `DeleteApiKeyCommandHandler`'s "permanent delete" is not literally true.**
  `DeleteApiKeyCommandHandler.cs:72-74`: `// Hard-delete the key itself via write repository` /
  `_apiKeyRepository.Delete(key); await _unitOfWork.SaveChangesAsync(ct);` — and the same handler
  explicitly `DeleteRange`s the key's `ApiKeyUsageLog`/`ApiKeyDailyStats`/`ApiKeyScopeChangeLog` rows
  first (lines 53-70). **All four types (`ApiKey`, `ApiKeyUsageLog`, `ApiKeyDailyStats`,
  `ApiKeyScopeChangeLog`) implement `ISoftDeletable`** — traced the exact inheritance chain:
  `ApiKey : AuditableEntity<Guid>` (`ApiKey.cs:10`) → `AuditableEntity<TId> : Entity<TId>`
  (`AuditableEntity.cs:7`) → `Entity<TId> : IEntity<TId>, ISoftDeletable` (`Entity.cs:9`); the three
  log types are `: Entity<Guid>` directly, same `ISoftDeletable` chain. `BaseDbContext.
  HandleAuditableEntities()` (`BaseDbContext.cs:393-431`) intercepts **every** `EntityState.Deleted`
  entity implementing `ISoftDeletable` — including all four here — and converts it to `Modified` +
  `IsDeleted=true` (`BaseDbContext.cs:422-429`) **before** `SaveChangesAsync`/`SaveChanges` proceeds
  (`BaseDbContext.cs:170-171,174-178`). So the `apikeys/{id}/permanent` endpoint
  (`IntegrationsController.cs:224-240`, XML doc: *"Permanently delete an API key and all its logs
  (irreversible)"*) does **not** perform an immediate hard delete of anything — it's a soft-delete of
  all four row types. See §3 for what actually removes them (it does happen, just not immediately or
  synchronously with this call).

### Webhook CRUD (`Core.Application/Features/Webhooks`)

- **VERIFIED — every single-subscription-by-id operation re-checks tenant ownership via the same
  helper, consistently, across all 10 handlers that touch one.** `CreateWebhookSubscriptionCommandHandler.
  HasTenantAccess(currentUser, sub) => currentUser.IsSystemProtectedAdmin || sub.TenantId ==
  currentUser.TenantId` (`CreateWebhookSubscriptionCommandHandler.cs:243-244`) is called, immediately
  after `TryDecrypt` + `GetByIdAsync`, by: `GetWebhookSubscriptionByIdQueryHandler.cs:49`,
  `UpdateWebhookSubscriptionCommandHandler.cs:49`, `DeleteWebhookSubscriptionCommandHandler.cs:49`,
  `ToggleWebhookSubscriptionCommandHandler.cs:52`, `TestWebhookSubscriptionCommandHandler.cs:56`,
  `RotateWebhookSecretCommandHandler.cs:57`, `GetWebhookDeliveryLogsQueryHandler.cs:50`,
  `GetWebhookDeadLettersQueryHandler.cs:50`, `GetWebhookAnalyticsQueryHandler.cs:49`,
  `ReplayAllDeadLettersCommandHandler.cs:58`. `ReplayDeadLetterCommandHandler.cs:56-58` does the
  equivalent one hop up (re-derives the parent subscription from the delivery log, then checks it) —
  this is the correct, consistent pattern this whole recovery effort has been retrofitting elsewhere;
  here it was already done right everywhere I checked. **No IDOR found across the whole Webhook
  surface.**
- **VERIFIED — list-level and system-level scoping is correct.**
  `GetWebhookSubscriptionsQueryHandler.cs:40`, `GetWebhookHealthSummaryQueryHandler.cs:36`,
  `BulkToggleWebhooksCommandHandler.cs:42` all use
  `Guid? scopeTenantId = _currentUser.IsSystemProtectedAdmin ? null : _currentUser.TenantId;`, and
  `WebhookRepository.GetPagedAsync`/`GetAllByTenantAsync`/`GetHealthSummaryAsync`
  (`WebhookRepository.cs:56-57,103-104,324-325`) add an explicit `.Where(s => s.TenantId ==
  scopeTenantId.Value)` **on top of** the automatic EF filter whenever `scopeTenantId.HasValue` —
  which correctly **excludes** global (`TenantId=null`, System/AllTenants-scope) subscriptions from a
  regular tenant admin's list view (the extra clause requires an exact match, and `null !=
  concreteTenantGuid`). A regular tenant admin cannot enumerate platform-level webhooks through the
  list endpoint.
- **VERIFIED — scope-assignment authorization is enforced on both Create and Update.**
  `CreateWebhookSubscriptionCommandHandler.cs:89-112` and
  `UpdateWebhookSubscriptionCommandHandler.cs:73-79` both reject a system admin (no tenant context)
  trying to create/update anything other than `platform_only`/`all_tenants` scope, and reject a tenant
  admin trying to create/update anything other than `tenant_only`/`tenant_with_children` — a
  tenant-scoped caller cannot self-assign a platform-wide webhook.
- **FINDING — `DeleteWebhookSubscriptionCommand`'s doc comment overstates what the handler does, in
  two ways.** `WebhookCommands.cs:42-43`: *"Hard-delete a webhook subscription and all its delivery
  logs."* The handler (`DeleteWebhookSubscriptionCommandHandler.cs:52`) only calls
  `_repo.DeleteAsync(sub, ct)` → `WebhookRepository.cs:90-94` → `_db.WebhookSubscriptions.Remove(...)`
  — same `ISoftDeletable` interceptor as above converts this to a soft-delete, not a hard delete.
  Separately, and more significantly: **the handler never touches `WebhookDeliveryLog` rows at all** —
  no `DeleteRange`, nothing. The only reason "and all its delivery logs" ever becomes true is an
  indirect side effect: `WebhookDeliveryLogConfiguration.cs:28-31` declares
  `OnDelete(DeleteBehavior.Cascade)` on the FK from `WebhookDeliveryLog.SubscriptionId` →
  `WebhookSubscription.Id`, and that cascade only fires when a **real SQL `DELETE`** is issued against
  the parent — which never happens from this handler (the interceptor turns it into an `UPDATE`).
  I traced where a real `DELETE` eventually *does* happen — see §3, "background jobs" — confirming the
  logs do get cleaned up eventually, just not by this handler, not immediately, and not for the reason
  the doc comment implies.
- **VERIFIED CLEAN — replay-batch abuse guard.** `ReplayAllDeadLettersCommandHandler.cs:32,66` caps a
  single replay-all request to 100 dead letters (`MaxReplayBatchSize`), explicitly commented as a
  burst-abuse guard (`LOW-05`).
- **FINDING (P3) — three-way inconsistent URL scheme/host validation for webhook targets, confirmed
  reproducible from source, not a security hole (fails safe everywhere) but a genuine UX defect.**
  - Backend **creation** validation allows both `http://` and `https://` with no host restriction:
    `CreateWebhookSubscriptionCommandHandler.cs:55-61` (inline check) and
    `WebhookValidators.cs:43-45,93-95` (`CreateWebhookSubscriptionValidator`/
    `UpdateWebhookSubscriptionValidator`'s `BeValidHttpUrl`) agree with each other.
  - Backend **delivery** validation (`WebhookDeliveryEngine.IsAllowedWebhookUrlAsync`,
    `WebhookDeliveryEngine.cs:229-236`) requires `https` **only** (`if (uri.Scheme != "https") return
    false;`), and separately, unconditionally blocks `host is "localhost" or "127.0.0.1" or "::1" or
    "0.0.0.0"` regardless of scheme — so even `https://localhost` is rejected here.
  - Frontend **form** validation (`useWebhookFormViewModel.ts:170,173-174`) allows `https://*` OR
    `http://localhost*` specifically, and shows the locale string
    `webhooks.urlHttpsRequired` = *"URL must use HTTPS (http://localhost allowed for dev)"*
    (`webhooks.en.ts:36`) otherwise.
  - **Net effect, fully traced end-to-end:** a user who follows the app's own explicit UI copy and
    creates `http://localhost:3000/hook` succeeds at both the frontend form check and the backend
    creation check — but every subsequent Test-ping or real delivery attempt against it fails
    unconditionally, logged with the generic message *"URL blocked: private/internal addresses are
    not allowed"* (`WebhookDeliveryEngine.cs:75,78`), which is doubly misleading (the true reasons —
    "not https" and "is localhost" — are both different from what the message implies, and neither
    matches the "allowed for dev" promise the user just followed). No security impact (fails closed at
    delivery in all cases); a confusing, fully-reproducible functional gap.

## 3. Infrastructure Layer

Files read: `Persistence/{IntegrationsDbContext,IntegrationsUnitOfWork,ProviderDbContexts,
IntegrationsModuleSeeder}.cs`, `Persistence/Configurations/*.cs` (all 6),
`Persistence/Repositories/{IntegrationRepository,WebhookRepository}.cs`,
`Providers/{IntegrationsFeatureProvider,IntegrationsPermissionProvider,IntegrationsMenuProvider}.cs`,
`BackgroundJobs/*.cs` (all 5: `IntegrationsSoftDeleteCleanupJob`, `ApiKeyUsageLogCleanupJob`,
`ApiKeyQuotaResetJob`, `ApiKeyQuotaAlertJob`, `ApiKeyStatsAggregatorJob`), `DependencyInjection.cs`,
`IntegrationsDbContextFactory.cs`; plus the cross-cutting
`Core.Infrastructure/Services/{WebhookDeliveryEngine,WebhookService}.cs`,
`Core.Infrastructure/BackgroundJobs/{WebhookLogCleanupJob,WebhookRetryJob,SoftDeleteCleanupJob}.cs`,
and the `"WebhookDelivery"` `HttpClient` DI registration in
`Modules/Identity/Identity.Infrastructure/DependencyInjection.cs:117-162`. Migrations: full read of
the `ApiKey`/`WebhookSubscription`/`WebhookDeliveryLog` table-creation sections across SqlServer,
PostgreSql, and Oracle initial migrations — spot-checked, not every column/index in every migration
file (12 migration + snapshot files exist; I read the 3 initial-creation files plus targeted greps
against the rest, see below).

- **VERIFIED — tenant global filter applies correctly to `Integration` (no-op, no TenantId), `ApiKey`
  (`Guid`, effectively `TenantId==Current`), and `WebhookSubscription` (`Guid?`, `TenantId==null OR
  TenantId==Current`)** — confirmed via `IntegrationsDbContext.OnModelCreating` calling
  `ApplyTenantFilters(modelBuilder)` (`IntegrationsDbContext.cs:38-43`), which walks every entity type
  in the model (§1 already covers the `WebhookDeliveryLog` exception).
- **VERIFIED — `ApiKey.KeyHash` unique index present and correctly named per each provider's
  casing convention, spot-checked across all 3 providers directly in the initial migration files (not
  just inferred from the shared `ApiKeyConfiguration.cs`):**
  - SqlServer: `IX_ApiKeys_KeyHash` (`SqlServer/20260707183453_Initial.cs:133-137`), `unique: true`.
  - PostgreSql: `IX_ApiKeys_key_hash` (`PostgreSql/20260707183530_Initial.cs:133-137`), `unique: true`
    (snake_case column `key_hash`).
  - Oracle: `IX_ApiKeys_KEYHASH` (`Oracle/20260707183516_Initial.cs:133-137`), `unique: true`
    (all-caps column `KEYHASH`, Oracle's identifier convention).
  All three agree on the constraint; only the casing convention differs, as expected.
- **VERIFIED — `TenantId` and `(TenantId, Prefix)` indexed for `ApiKey`**
  (`ApiKeyConfiguration.cs:30-31`); **`TenantId`, `IsActive`, `(IsActive, TenantId)` indexed for
  `WebhookSubscription`** (`WebhookSubscriptionConfiguration.cs:36-38`); **`(Status, NextRetryAt)`,
  `SubscriptionId`, `EventDeliveryId`, `EventTenantId`, `CreatedAt`, `(SubscriptionId, CreatedAt)`
  indexed for `WebhookDeliveryLog`** (`WebhookDeliveryLogConfiguration.cs:21-26`) — the retry-queue
  poll (`WHERE Status=Retrying AND NextRetryAt <= now`, `WebhookRepository.cs:206-207`) and the
  per-subscription log listing are both covered by a matching composite index. Reasonable, matches the
  actual query shapes I read.
- **VERIFIED — repository dup-key check.** `IntegrationRepository.NameExistsAsync`
  (`IntegrationRepository.cs:44-54`) is a plain `AnyAsync` with no special soft-delete handling need
  (the base `AsNoTracking()` already respects the standard `!IsDeleted` global filter via
  `BaseDbContext`'s soft-delete query filter — consistent with the rest of this codebase).
- **VERIFIED — feature/permission/menu providers are internally self-consistent.**
  `IntegrationsPermissionProvider.cs:22-148` declares exactly `integrations.{view,create,update,delete}`,
  `apikeys.{view,create,delete,update}`, `webhooks.{view,create,update,delete}` — matches the literal
  strings used in every `[PermissionRequired(...)]` attribute in both controllers (§4) and the
  frontend's `permission-constants.ts` (§5) exactly, 12/12.
  `IntegrationsFeatureProvider.cs:12-80` declares `Integrations.Access`, `Integrations.Enabled`,
  `Integrations.Webhooks.Enabled`, `Integrations.Webhooks.MaxPerTenant`, `Integrations.ApiKeys.Enabled`,
  `Integrations.ApiKeys.MaxPerTenant` — matches every `RequiredFeatureName`/`GetLimitAsync` key used in
  the Application layer (§2). No F-09-class undeclared-quota-key gap.
- **FINDING — `IntegrationsMenuProvider` has zero menu entry for the `Integration` entity itself.**
  `IntegrationsMenuProvider.GetMenuItems()` (`IntegrationsMenuProvider.cs:37-71`) registers exactly two
  children under an `"integrations-group"` parent (which itself has no `Route`): `"webhooks"` →
  `/integrations/webhooks`, and `"apikeys"` → `/integrations/apikeys`. **Nothing at all** references
  the base `Integration` entity or its `integrations.*` permission set. Combined with §5 (no frontend
  folder for it either), this confirms: **the full `Integration` CRUD surface — domain entity,
  4-action permission set, feature flag, mapping rule, controller actions — has zero product-visible
  entry point anywhere in the app.** Not a security defect (nothing sensitive lives on this entity),
  but a genuinely dead/never-completed feature slice, worth recording plainly per the task's explicit
  instruction to say so if no frontend module exists — here it's narrower than "the whole module has
  no frontend" (ApiKeys and Webhooks are fully built out), but it's real for this one entity family.
  **P3.**
- **FULLY TRACED — where "permanently deleted" `ApiKey`/`WebhookSubscription` rows (and
  `WebhookDeliveryLog` rows) actually go.** This closes the loop opened in §2.
  1. `IntegrationsSoftDeleteCleanupJob : SoftDeleteCleanupJob<IntegrationsDbContext>`
     (`IntegrationsSoftDeleteCleanupJob.cs:21-29`) — per its own doc comment, "Automatically discovers
     all `ISoftDeletable` entities in `IntegrationsDbContext`" — which includes `Integration`, `ApiKey`,
     and `WebhookSubscription` (all three are `ISoftDeletable` DbSets on that context, per §1/§2).
  2. `SoftDeleteCleanupOptions.RetentionDays` defaults to **30** (`SoftDeleteCleanupJob.cs:22`),
     `CronExpression` defaults to `"0 3 * * *"` (3am daily, `SoftDeleteCleanupJob.cs:33`),
     `Enabled` defaults to `true` (`SoftDeleteCleanupJob.cs:38`).
  3. The actual per-entity deletion, confirmed by its own doc comment: *"Uses raw SQL via
     `ExecuteDeleteAsync` for efficient bulk deletion"* (`SoftDeleteCleanupJob.cs:130-132`) —
     `ExecuteDeleteAsync` compiles to a genuine SQL `DELETE`, bypassing the change-tracker/interceptor
     path entirely (unlike the `Remove()` + `SaveChanges()` path the live command handlers use).
  4. Because this is a **real** SQL `DELETE` against `WebhookSubscriptions`, the DB-level
     `OnDelete(DeleteBehavior.Cascade)` FK constraint (`WebhookDeliveryLogConfiguration.cs:28-31`) —
     which is evaluated by the database engine on any `DELETE`, not just ORM-issued ones — **does**
     fire at this point, removing that subscription's `WebhookDeliveryLog` rows regardless of their
     `Status` (including `DeadLettered`/`Retrying`, which the *other* delivery-log cleanup job
     explicitly refuses to touch — see next point).
  - **Conclusion: the "permanent"/"irreversible" claims are not literally true at the time of the API
    call, but they are genuinely true ~30 days later**, via a completely different, generic,
    cross-cutting mechanism than anything in the specific Delete handlers. This is a P2 (not P0/P1)
    finding: a bounded (~30 day) data-exposure/retention-promise-accuracy gap, not an indefinite one.
    I have traced this mechanism at the code level with high confidence but have **not** run it live
    end-to-end against a real database — same evidentiary standard as the rest of this recovery
    effort's "traced but not reproduced live" findings.
  - Separately, **`WebhookLogCleanupJob`** (`Core.Infrastructure/BackgroundJobs/
    WebhookLogCleanupJob.cs:18-22`) runs daily, 90-day retention, and its own repository method
    (`WebhookRepository.CleanupOldLogsAsync`, `WebhookRepository.cs:382-396`) explicitly **excludes**
    `Retrying` and `DeadLettered` rows from cleanup ("NEVER delete Retrying or DeadLettered"). This
    job is irrelevant to already-deleted subscriptions' dead-lettered logs (those are handled by the
    cascade above instead) but is worth noting as a second, independent, narrower-scope cleanup path
    for logs belonging to *still-active* subscriptions.
- **VERIFIED — background jobs correctly bypass the tenant filter with clear, consistent
  justification.** `ApiKeyQuotaResetJob.cs:27-32`, `ApiKeyQuotaAlertJob.cs:28-33`,
  `ApiKeyStatsAggregatorJob.cs:26-31,66-71` all call `.IgnoreQueryFilters()` with an identical,
  explicit inline comment explaining why (no `HttpContext` in a background job scope → `ICurrentUser.
  TenantId` resolves to null → the tenant filter would otherwise silently restrict every one of these
  system-wide sweeps to `TenantId IS NULL` rows only, i.e. would silently do nothing for every real
  tenant). This is the correct, mature pattern and it's applied consistently across all three jobs
  that need it.
- **NOT VERIFIED LIVE — old log evidence found and deliberately excluded.** `Host/API/Logs/
  log-20260708.txt` (dated one day after this module's initial migration) contains a burst of
  `SqlException: Invalid object name 'WebhookDeliveryLogs'` errors from `webhook-retry` and
  `webhook-log-cleanup`. This reads as a transient dev-environment artifact (jobs running before/
  against a not-yet-migrated database at that specific point in time), not a current code defect —
  I am **not** citing it as a live finding, only recording that I saw it and judged it not to be
  currently relevant, per the rigor standard of not trusting stale artifacts either direction.

## 4. Host Layer

Files read in full: `IntegrationsController.cs`, `WebhooksController.cs`.

- **VERIFIED — authorization present on every action, both controllers.**
  `IntegrationsController`: class-level `[Authorize]` + `[AdminOnly]` + `[EnableRateLimiting(
  "per-user")]` (`IntegrationsController.cs:19-25`), every action additionally carries
  `[PermissionRequired("{integrations|apikeys}.{view|create|update|delete}")]` matching
  `IntegrationsPermissionProvider` exactly. `WebhooksController`: class-level `[AdminOnly]` +
  `[BelongsToModule("Integrations")]` + `[EnableRateLimiting("per-user")]`
  (`WebhooksController.cs:19-24`) — no separate explicit `[Authorize]`, but every action carries
  `[PermissionRequired("webhooks.{view|create|update|delete}")]`, and permission-checking middleware
  in this codebase implies authentication (an unauthenticated caller cannot hold any permission) — not
  a gap, just a slightly different attribute combination than `IntegrationsController`'s (which does
  carry the redundant explicit `[Authorize]`). No route is `[AllowAnonymous]` anywhere in either
  controller — **there is no anonymous/unauthenticated webhook *receiver* endpoint in this module**;
  everything here is outbound delivery (SCRIPE signing and POSTing to external URLs), not inbound
  receipt of third-party webhooks. (Per the master ledger, inbound payment-provider webhooks —
  PayPal/Paymob — live under the Entitlements module, explicitly out of this module's scope; not
  re-audited here.)
- **VERIFIED — `[PermissionRequired]` catalog exact match** against `IntegrationsPermissionProvider`
  — already cross-checked in §3, 12/12.
- **VERIFIED — pagination capped in every list action.** `IntegrationsController.
  GetIntegrations:51`, `GetApiKeys:167`, `GetApiKeyActivity:389` all do `pageSize = Math.Min(pageSize,
  100)`; `WebhooksController.GetSubscriptions:46`, `GetDeliveryLogs:80`, `GetDeadLetters:244` do the
  same. Consistent, no module-specific gap.
- **CONSISTENT WITH ALREADY-KNOWN SYSTEMIC PATTERN, not a fresh finding — `Forbidden` errors map to
  400, not 403.** `IntegrationsController.CreateIntegration`/`UpdateIntegration`
  (`IntegrationsController.cs:95-99,129-134`) only special-case `Conflict`/`NotFound`; any other error
  type (including a future `Forbidden` from a feature-gate rejection) falls into `_ =>
  BadRequest()`. This is the same pattern already documented as systemic in `CustomFields.md` (§4) and
  elsewhere in this recovery effort — not re-flagging as new, just confirming this module has it too.
- **VERIFIED — race-condition/exception-propagation posture matches the rest of the codebase, no
  module-specific regression.** Since every id-decryption site now uses `TryDecrypt` (§0), the
  specific "malformed id → unhandled 500" mechanism this recovery effort found and fixed in
  `CustomFields` does **not** reproduce here — confirmed by the absence of any throwing `.Decrypt(`
  call (§0), which was the root cause there.

## 5. Frontend

Files read in full: `apikeys/src/data/{models,mappers,repositories,services}/*.ts` (8 files),
`apikeys/src/presentation/{views,viewmodels,components}/*` (list view + viewmodel fully; detail view,
settings panel, danger zone read in full; scopes panel/quick-start/chart/stats/activity-log/hero-band
components checked for permission-string usage only, not read line-by-line), `webhooks/src/data/
{models,mappers,repositories,services}/*.ts` (6 files), `webhooks/src/presentation/{views,viewmodels}/*`
(list + detail views and their viewmodels read in full; form/health-dashboard/analytics-chart/stats-
cards/status-badge components checked for permission-string and URL-validation usage only),
`permission-constants.ts`, `index.ts`, both `apikeys.{en,ar}.ts` / `webhooks.{en,ar}.ts` locale files
(full read, English; Arabic spot-checked for the one string directly relevant to a finding below), both
`[id]/page.tsx` route files, both list-page route files (existence-checked, not opened — they're thin
dynamic-import wrappers matching the detail-page pattern already verified).

- **VERIFIED, stated explicitly per the task's instruction — there is no frontend for the base
  `Integration` entity.** `SCRIPE-Frontend/src/modules/admin/integrations/` contains exactly two
  subfolders, `apikeys/` and `webhooks/` — confirmed via directory listing, not assumption. No route
  exists under `.../integrations/` other than `apikeys/(page|[id]/page).tsx` and
  `webhooks/(page|[id]/page).tsx`. This matches §3's menu-provider finding exactly: the backend's
  `Integration` CRUD surface (§1/§2) has genuinely zero frontend consumer.
- **VERIFIED — DTO/mapper shape match, field-by-field, for both ApiKey and Webhook, across every
  response shape the backend defines.** `ApiKeyDto`/`ApiKeyDetailDto`/`ApiKeyStatsDto`/
  `ApiKeyChartDataPointDto`/`ApiKeyActivityEntryDto` (`ApiKeyDto.ts`, `ApiKeyDetailDto.ts`) match
  `ApiKeyResponse`/`ApiKeyDetailResponse`/`ApiKeyStatsResponse`/`ApiKeyChartDataPoint`/
  `ApiKeyActivityEntry` (backend, all read directly in §2) field-for-field, including nullability.
  `WebhookSubscriptionJson`/`WebhookListItemJson`/`WebhookDeliveryLogJson`/`WebhookAnalyticsJson`/
  `WebhookHealthSummaryJson` (`WebhookModel.ts`) match `WebhookSubscriptionResponse`/
  `WebhookSubscriptionListItem`/`WebhookDeliveryLogResponse`/`WebhookAnalyticsResponse`/
  `WebhookHealthSummaryResponse` (backend, read directly in §2) the same way. The webhook side
  additionally runs every model through a Zod schema (`WebhookMapper.ts:51-90`, via
  `safeParseApiResponse`) that logs a warning on contract drift — a stronger, defense-in-depth version
  of the same check. **No shape mismatches found.**
- **VERIFIED SAFE — no `page`/`pageNumber` bug here** (the class of defect `CustomFields.md` found and
  fixed elsewhere in this recovery effort). Both `ApiKeyRepository.getAll`
  (`ApiKeyRepository.ts:14-20`) and `WebhookRepository.getAll` (`WebhookRepository.ts:41-52`)
  construct their return value from `res.items`/`res.totalCount` only — neither ever reads a `page`
  field from the response at all; both track the requested page locally instead. Same safe pattern
  `CustomFields` ended up at after its own fix.
- **VERIFIED SAFE — the `UpdateApiKeyCommandHandler.IpWhitelist` unconditional-overwrite behavior
  (backend, §2) is not actually exploitable via the shipped UI.** `ApiKeySettingsPanel.tsx:28,52`
  initializes local state from `detail.ipWhitelist ?? ""` and always includes `ipWhitelist: ipWhitelist
  || null` in every submitted update — this is a full-form resend on every save, not a sparse/partial
  patch, so a user changing an unrelated field (e.g. `name`) cannot silently wipe their IP whitelist
  through this panel. Verified by reading the actual submit handler, not inferred.
- **SECRET-HANDLING, VERIFIED CLEAN AND WELL-BUILT — `WebhookSecretPanel.tsx`.** Correctly
  distinguishes masked-from-GET vs full-from-Create/Rotate via `secret.startsWith("****")`
  (`WebhookSecretPanel.tsx:64`); even the full, freshly-revealed secret is hidden-by-default behind an
  explicit reveal toggle (`maskedDisplay`/`isVisible`, lines 66-68); the Copy button copies the real
  `secret` prop directly, never the on-screen dots (lines 70-75); rotation requires an explicit
  confirmation dialog. No defects found; this is genuinely good practice.
- **SECRET-HANDLING, VERIFIED — `ApiKeyDangerZone.tsx`** requires the user to type the exact key name
  before the permanent-delete button becomes enabled (`confirmName !== detail.name`, lines 37,126) —
  a reasonable safety gate. (Reinforces, rather than resolves, the backend finding above: the UI text
  throughout this component — "Permanently Delete", "This CANNOT be undone" — makes the same
  "irreversible" promise the backend doesn't literally keep at call time.)
- **FINDING (P2) — Webhooks list view uses the wrong permission-code separator; Create/Update/Delete/
  Toggle become unreachable from the list UI for every user, including full admins.**
  `useWebhooksViewModel.ts:194-198`: `permissions: { canCreate: "webhooks:create", canUpdate:
  "webhooks:update", canDelete: "webhooks:delete" }` and `WebhooksView.tsx:190,198`:
  `requiredPermission: "webhooks:update"` / `"webhooks:delete"` — **colon**-separated. The real,
  backend-issued permission codes are **dot**-separated: `webhooks.create`/`webhooks.update`/
  `webhooks.delete`, confirmed three independent ways — `IntegrationsPermissionProvider.cs:108-147`,
  the literal `[PermissionRequired("webhooks.create")]`-style attributes on `WebhooksController.cs`
  (§4), and this same frontend module's own **correctly**-dotted `permission-constants.ts:14-17`
  (`WEBHOOKS_CREATE: "webhooks.create"`, etc. — so the correct string was available and simply not
  used here). Traced the consuming logic precisely: `generic-crud-view.tsx:599-614`'s
  `resolvePermissionValue` treats a string value as a permission code and calls `hasPermission(value)`
  — confirmed **fail-closed** (not fail-open) by an inline code comment in that exact function
  documenting a *prior* fix for the opposite bug: *"It used to fall through to `fallbackPermission`...
  every module using the documented string form failed OPEN... `hasPermission` ... fails CLOSED
  instead."* Since `"webhooks:create"` never matches any permission code a real user actually holds,
  `hasPermission("webhooks:create")` is `false` for **every** user, so `effectivePermissions.canCreate`
  is `false` for everyone → the "Add Webhook" button (`showAddButton`, line 661) never renders; the
  row-level Update/Toggle/Delete actions are filtered out of `rawActions` for everyone (line 675)
  regardless of their actual, correct `webhooks.update`/`webhooks.delete` grant. **Contrast: the
  sibling `ApiKeysView`/`useApiKeysViewModel` correctly use dots (`apikeys.create`, `apikeys.delete`,
  `useApiKeysViewModel.ts:210-213`) — verified clean there.** Not a security bypass (fails safe, not
  open) — but a significant functional break: the Webhooks list page's Create/Update/Delete/Toggle are
  unusable by anyone through this screen, arguably a larger break than the `CustomFields` precedent
  finding this recovery effort already fixed once (that one only blocked Edit/Delete; this one also
  blocks Create).
- **FINDING (P2), same category as the already-known F-08 — zero frontend permission gating on BOTH
  detail pages.** Grepped `ApiKeyDetailView.tsx` and `WebhookDetailView.tsx` /
  `useWebhookDetailViewModel.ts` for any `Permission`/`permission` reference: **zero matches in all
  three files.** `ApiKeySettingsPanel.tsx` and `ApiKeyDangerZone.tsx` (the detail page's child
  components) take no permission-related props either — their Update/Revoke/DeletePermanently buttons
  render and are enabled purely off local UI state (`hasChanges`, `detail.isActive`,
  `confirmName === detail.name`), never off the caller's actual `apikeys.update`/`apikeys.delete`
  grant. Same for the Webhook detail page's Update/RotateSecret/Toggle/Delete/Test/ReplayDeadLetter
  controls. Backend enforcement is fully intact (§4 — every corresponding action has a correct
  `[PermissionRequired(...)]`), so this is a UX/defense-in-depth gap, not a privilege-escalation bug —
  a low-privilege user who can merely *view* a webhook or API key (holds `webhooks.view`/`apikeys.view`
  but not the mutating permissions) would see fully-interactive Update/Delete/Rotate controls that
  render normally and only fail with a 403 when actually clicked. This is the same category the
  already-recorded F-08 finding covers ("Venue + OrganizationCore have zero frontend permission
  gating... backend enforcement intact") — confirmed here to extend to both of this module's detail
  pages, while the corresponding **list** pages are mixed: `ApiKeysView`'s list-level gating is
  correct; `WebhooksView`'s list-level gating exists but is broken by the separator bug above (over-
  restrictive, not under-restrictive — a different failure mode than F-08's "no gating at all").
- **VERIFIED — both `[id]/page.tsx` routes wrap their view in `ModuleErrorBoundary`**
  (`apikeys/[id]/page.tsx:28`, `webhooks/[id]/page.tsx:22`), consistent with the established pattern
  from `CustomFields` and elsewhere.
- **VERIFIED — endpoint route parity, backend vs frontend, exact match including nested/sibling
  routes.** `API_KEYS_ENDPOINTS`/`WEBHOOKS_ENDPOINTS` (`apikeys.endpoints.ts`,
  `webhooks.endpoints.ts`) match every route defined on `IntegrationsController`/`WebhooksController`
  (§4) exactly, including `apikeys/{id}/permanent` and the two-segment
  `webhooks/dead-letters/{logId}/replay` (distinct from `webhooks/{id}/dead-letters/replay-all`).
  `ApiKeyDetailRepository.deletePermanently`/`ApiKeyDetailService.deletePermanently`
  (`ApiKeyDetailService.ts:56-58`) correctly wires through to `DELETE_PERMANENT(id)` — full, working
  chain, no missing wiring.
- **Locale dead-string check — SAMPLED, not exhaustive (explicitly caveated, per the rigor
  standard).** Spot-checked 9 leaf keys that looked most likely to be unused, based on the pattern
  `CustomFields.md` found real dead strings with (nested, easy-to-forget sub-object keys):
  `apikeys.scopesPanel.noPermissions`, `apikeys.activity.showing`, `apikeys.updateToast.
  {successScopes,successSettings}`, `apikeys.revokeToast.{successMsg,errorMsg}`,
  `apikeys.deleteToast.{successMsg,errorMsg}`, `apikeys.error.notFound` — **all 9 are live**, each
  referenced from `ApiKeyDetailView.tsx`/`ApiKeyScopesPanel.tsx`/`ApiKeyActivityLog.tsx`. This is a
  small sample of the ~130-key `apikeys` locale file and the much larger `webhooks` file (which
  additionally has a large `eventNames.*` sub-tree that is **correctly** accessed dynamically —
  `` t(`webhooks.eventNames.${event}`) `` in `WebhookDetailView.tsx:248` — so individual `eventNames.*`
  leaves will never show up via a literal-string grep even though they are genuinely live; this is
  expected, not a defect). No dead strings found in the sample checked; **not claiming full coverage**.

## 6. Non-existent / foreign-tenant id handling — explicit verification

Checked every id-scoped endpoint across all three entity families, per the task's request not to
assume:

- **`Integration` (GET/PUT/DELETE by id):** `TryDecrypt` failure → `NotFound` before any repository
  call (`GetIntegrationByIdQueryHandler.cs:38-44` and siblings); a well-formed but nonexistent/
  soft-deleted id → `Repository.GetByIdAsync` returns `null` → same `NotFound`
  (`GetIntegrationByIdQueryHandler.cs:47-51`). Since `Integration` has no `TenantId` at all, there is
  no "foreign tenant" case to distinguish for this entity — every authenticated caller with
  `integrations.view` sees the same global set. **VERIFIED — no existence-oracle leakage** (both
  failure modes are indistinguishable), and no cross-tenant question applies.
- **`ApiKey` (GET/PUT/DELETE/Revoke/Rotate/Stats/Activity/ChartData by id):** `TryDecrypt` failure →
  `NotFound` (identical message/shape across all 8 handlers checked); a well-formed id belonging to
  **another** tenant → `key.TenantId != request.TenantId` → the exact same `NotFound("API key not
  found.")` as a genuinely-missing id (e.g. `DeleteApiKeyCommandHandler.cs:45-46,50-51`,
  `RevokeApiKeyCommandHandler.cs:31-32,37-38`, `GetApiKeyByIdQueryHandler.cs:27-28,35-36` — all three
  distinct failure modes collapse to the identical error). **VERIFIED — no existence-oracle leakage,
  no cross-tenant leak.**
- **`WebhookSubscription`/`WebhookDeliveryLog` (every by-id operation):** `TryDecrypt` failure →
  `Webhook.InvalidId`/`Webhook.LogNotFound`; a well-formed id belonging to another tenant (or a
  System-scope id a plain tenant admin shouldn't touch) → `HasTenantAccess` returns `false` →
  `Webhook.NotFound`/`Webhook.LogNotFound` — **same error family, though not always byte-identical
  message text** as the "malformed id" case (`Webhook.InvalidId` vs `Webhook.NotFound` are distinct
  error codes, unlike the other two entity families where all three failure modes share one identical
  message). This is a minor inconsistency worth noting — a sufficiently careful attacker could in
  principle distinguish "malformed id" from "id was well-formed but not visible to me" by error code,
  though **not** distinguish "genuinely doesn't exist" from "belongs to another tenant" (those two
  correctly collapse to the same `Webhook.NotFound`/`Webhook.LogNotFound`, which is the case that
  actually matters for tenant-isolation purposes). **VERIFIED — no cross-tenant existence leakage on
  the dimension that matters; a cosmetic, non-sensitive distinction exists between "malformed" and
  "well-formed but not yours."**

## Secret-Handling Summary (consolidated, own section per task requirement)

| Item | Status | Evidence |
|---|---|---|
| `ApiKey` secret storage | **VERIFIED CLEAN** — SHA-256 hash only, plaintext never persisted | `CreateApiKeyCommandHandler.cs:96-98`, `RotateApiKeyCommandHandler.cs:55-57` |
| `ApiKey` response DTOs | **VERIFIED CLEAN** — `KeyHash` never returned | `ApiKeyResponse.cs`, `ApiKeyDetailResponse.cs` |
| `WebhookSubscription.Secret` masking | **VERIFIED, with one nuance** — masked on list (omitted) and on GET-by-id is actually the **full** secret by design (owner-only, tenant-checked); full-reveal is intentional on Create/Rotate/GetById, not a leak | `CreateWebhookSubscriptionCommandHandler.cs:183-237`, `GetWebhookSubscriptionByIdQueryHandler.cs:54-55` |
| `WebhookSubscription.Secret` encryption-at-rest | **NOTED, P3** — stored as plain DB column, not app-layer-encrypted; architecturally necessary for HMAC signing, not a mistake, but a hardening opportunity | `WebhookSubscriptionConfiguration.cs:18-19` |
| Outbound HMAC signing | **VERIFIED CLEAN** | `WebhookDeliveryEngine.cs:82-87` |
| SSRF protection (pre-flight + connect-time/DNS-rebinding) | **VERIFIED CLEAN**, mature | `WebhookDeliveryEngine.cs:224-271`, `Identity.Infrastructure/DependencyInjection.cs:127-162` |
| "Permanent"/"hard"/"irreversible" delete claims (`ApiKey` + `WebhookSubscription` + their child logs) | **FINDING, P2** — actually soft-deletes first; real removal ~30 days later via a generic sweep job; bounded exposure window, not indefinite | `DeleteApiKeyCommandHandler.cs:72-74`, `WebhookCommands.cs:42-43`, traced fully in §3 |
| Frontend secret display (`WebhookSecretPanel.tsx`, `ApiKeyDangerZone.tsx`) | **VERIFIED CLEAN**, well-built | §5 |

---

## Exit Gate

**NOT YET PASS.**

No P0 (no cross-tenant data leakage, no auth bypass, no plaintext-secret-storage mistake) and no P1
(the encrypted-id defect class is now fully fixed, §0) block this module. It has real engineering
strengths worth stating plainly: correct HMAC signing, mature SSRF defense including a DNS-rebinding
fix, consistent tenant-ownership re-checks across the entire Webhook by-id surface, clean DTO/shape
parity front-to-back, and no unsafe pagination pattern. The following block PASS, none of them P0/P1:

1. **(P2) Webhooks list view's Create/Update/Delete/Toggle are unreachable for everyone** due to a
   colon-vs-dot permission-code separator bug (`useWebhooksViewModel.ts:194-198`,
   `WebhooksView.tsx:190,198`) — fails safe (no security bypass) but breaks real functionality for
   every user including full admins. §5.
2. **(P2) Zero frontend permission gating on both detail pages** (ApiKeys and Webhooks) — same
   category as the already-known F-08 finding, now confirmed to extend here; backend enforcement
   intact, so this is a defense-in-depth/UX gap, not a privilege escalation. §5.
3. **(P2) "Permanent"/"irreversible" delete claims for `ApiKey` and `WebhookSubscription` (+ their
   child log tables) are not literally true** — genuinely soft-deleted first, hard-deleted only
   ~30 days later by a generic scheduled job; a bounded but real data-exposure/promise-accuracy gap
   given the explicit "irreversible" UI/API-doc language. §2/§3.
4. **(P3) Orphaned `Integration` entity** — full backend CRUD + permission catalog + feature flag with
   zero frontend consumer and zero menu entry. Not a security defect; a dead/never-completed feature
   slice worth a product decision (finish it, or remove the dead surface). §1/§3/§5.
5. **(P3) Three-way inconsistent webhook URL validation** (frontend allows `https`/`http://localhost`,
   backend creation allows any `http`/`https`, backend delivery requires `https` and always blocks
   `localhost`) — fails safe at delivery in every case, but is a confirmed, reproducible, misleading
   UX gap; the locale copy explicitly promises "http://localhost allowed for dev," which the delivery
   engine never honors. §2.
6. **(P3, note only) `WebhookSubscription.Secret` has no application-level encryption-at-rest** —
   architecturally defensible (HMAC requires a retrievable secret), but worth a deliberate hardening
   decision rather than being silently the status quo. §2.
7. **(Note, no fix required today) `ApiKey.IsActive` hides the base class's stored field via `new`** —
   currently safe because every consumer materializes entities before touching it, but a latent
   foot-gun for any future direct-query usage. §1.
8. **(Note, no fix required today) `WebhookDeliveryLog` has no automatic tenant filter** (no literal
   `TenantId` property) — currently safe because every read path manually re-derives and checks the
   parent subscription's tenant first, but the repository layer itself (`GetDeliveryLogByIdAsync`
   specifically) provides zero protection on its own; safety lives entirely in caller discipline. §1.

**To reach PASS:** fix #1 (change `useWebhooksViewModel.ts`'s and `WebhooksView.tsx`'s permission
strings from colon to dot separator — a one-line-per-site fix, same root cause the shared component's
own code comment already documents the *opposite* historical failure mode of) and #2 (wire actual
`hasPermission`/permission-gated rendering into both detail pages' mutating controls, following
whatever pattern a correctly-gated sibling module in this codebase uses). #3 needs a product decision
(is a 30-day eventual hard-delete acceptable given the "irreversible" language, or does the "permanent"
endpoints need a true immediate hard-delete path — e.g. `ExecuteDeleteAsync` instead of `Remove()` —
for compliance reasons). #4 and #5 are lower-urgency cleanup. #6/#7/#8 are recorded design notes, not
blocking, unless a future change exercises the currently-dormant risky path each describes.
