# Cross-cutting capability inventory

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

## Method and coverage

Inspected repository governance, shared Core registration, Host middleware/controllers, PartyKernel implementations, and platform-wide source searches across all 17 backend module directories: Analytics, CatalogPricing, Communication, Compliance, CustomFields, Entitlements, Finance, Hrms, Identity, Integrations, Marketplace, Media, OrganizationCore, PartyKernel, Plugins, Venue, WorkManagement. Frontend Core/Party/CustomFields and coach network/sync plus CLI templates were inspected. Directory presence does not establish deployed capability; Marketplace/Plugins remain business-deferred per reports/CURRENT_SPRINT.md. This is broad discovery with targeted deep reads, not exhaustive line-by-line review or runtime certification. Negative findings mean no implementation identified in the bounded source scan.

Source references below are relative to D:/01_PROJECTS/SCRIPE; :N is a one-based line anchor.

| Capability | Classification | Actual source evidence / limit |
|---|---|---|
| Shared dedup contract | EXISTING AND REUSABLE; PARTIALLY IMPLEMENTED | SCRIPE-Backend/src/Core/Core.Application/Idempotency/IIdempotencyStore.cs:26; IdempotencyKey.cs:31. Tenant+operation+key, no fingerprint/version/retention/in-flight policy. |
| Process dedup | EXISTING AND REUSABLE, process only | Same directory/InMemoryIdempotencyStore.cs:16,30,62. Concurrent lazy task, exception eviction; unbounded retention and first caller cancellation. |
| Person durable receipt | EXISTING BUT MODULE-SPECIFIC | SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePersonCommandHandler.cs:56,90,106,115,131; CreatePersonCommand.cs:21,23. Atomic root/profile/usage/receipt and fingerprint comparison; stable PartyId replay. |
| Organization receipt | MISSING equivalent | Same Commands/CreateOrganizationCommandHandler.cs:52,73,75. Root/profile atomicity exists; key, fingerprint, receipt and replay absent. |
| Venue receipts | EXISTING BUT MODULE-SPECIFIC; INCONSISTENT wrapper | SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Idempotency/PersistentBookingIdempotencyStore.cs:48,57,60,61 executes before receipt save. Unique receipt cannot establish single execution. Handler-specific transactions must be assessed separately. |
| Venue persistence binding | INCONSISTENT ownership seam | Same Infrastructure/DependencyInjection.cs:78 globally binds IIdempotencyStore to Venue persistence. Avoid automatic unrelated consumers. |
| Finance dedup | EXISTING BUT MODULE-SPECIFIC | SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs:235,284,318,386,453; Infrastructure/Persistence/Configurations/PaymentReceiptConfiguration.cs:19. Domain correlation, payload checks and winner recovery; retain semantics. |
| Analytics dedup | EXISTING BUT MODULE-SPECIFIC | SCRIPE-Backend/src/Modules/Analytics/Analytics.Infrastructure/Recording/AnalyticsRecorder.cs:84,119,151,174,181; unique tenant/key, best-effort Guid.Empty and heuristic collision classification. No fingerprint identified. |
| Webhook/payment dedup | EXISTING BUT MODULE-SPECIFIC | SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessPaymobWebhook/ProcessPaymobWebhookCommandHandler.cs:159,552,610,625,658; Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs:55,73. Claim/recovery workflow; five-minute stale takeover is not a general exactly-once guarantee. |
| Transactions and retry | EXISTING AND REUSABLE | SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/UnitOfWork.cs:28,33,86,108. EF retry delegates may execute again; external effects need independent dedup. Database/DatabaseOptions.cs:53 defaults retry off. |
| Concurrency | EXISTING BUT MODULE-SPECIFIC | PartyKernel.Infrastructure/Persistence/PartyKernelUnitOfWork.cs:25,28; Finance.Infrastructure/Persistence/Configurations/CustomerInvoiceConfiguration.cs:38. Provider runtime not verified. |
| Distributed locks | EXISTING AND REUSABLE, limits | SCRIPE-Backend/src/Core/Core.Infrastructure/Locking/RedisDistributedLock.cs:36,64,108; no renewal/fencing identified. Core.Infrastructure/DependencyInjection.cs:414,418,422 defaults process-local. |
| Outbox capture | EXISTING AND REUSABLE | SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:172,192 captures in owning context save. |
| Outbox processing | PARTIALLY IMPLEMENTED multi-instance safety | Core.Infrastructure/Outbox/OutboxProcessor.cs:71,104,120,155 reads unclaimed rows, publishes, then saves. Crash/worker overlap permits repeat delivery. Native scheduler acquires a ten-minute distributed lock (BackgroundJobs/NativeRecurringJobService.cs:141-146); configured provider, TTL overrun behavior and runtime remain NOT VERIFIED. |
| Inbox | PARTIALLY IMPLEMENTED | Core.Infrastructure/Outbox/InboxMessage.cs:7 and Database/BaseDbContext.cs:56,153 provide schema; no consumer insert/check workflow identified. |
| Safe lookup | EXISTING AND REUSABLE | SCRIPE-Backend/src/Core/Core.Application/Services/EntityLookupRegistry.cs:40,93,147,214,328,342; target permission, resolved scope, guarded by-id, unsupported Own refused. |
| Lookup projections | EXISTING AND REUSABLE | Core.Application/Abstractions/IEntityLookupRegistry.cs:33,66,78 narrow public item/internal tenant row/request. Providers identified for Party person, HRMS staff, Identity user/admin, OrganizationCore team/branch. Organization Party lookup not identified. |
| Lookup counts | INCONSISTENT | EntityLookupRegistry.cs:127-145,181 preserves total before row scope filtering; PartyPersonLookupProvider.cs:43-58 does not push scope. Potential aggregate disclosure and page holes if ambient query admits excluded rows. Row guard remains. |
| Pagination | EXISTING; INCONSISTENT enforcement | Core.Application/Common/PagedResult.cs:23,29-31 metadata max100; PartyKernel.Infrastructure/Persistence/Repositories/PartyPersonRepository.cs:88-106 and PartyOrganizationRepository.cs:88-106 only lower-bound SQL paging. Response clamp does not bound query execution. |
| Stable sorting | PARTIALLY IMPLEMENTED | Party repositories:104 CreatedAt without unique tie; OrganizationCore.Infrastructure/Persistence/Repositories/TeamRepository.cs:41 similar; Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs:46-52 allowlists sorting. |
| Search | EXISTING BUT MODULE-SPECIFIC / INCONSISTENT | PartyKernel.Domain/Specifications/PartyPersonSearchSpec.cs:15-20 lowercase substring; PartyOrganizationSearchSpec.cs:15-18 LegalName; ContactPointSearchSpec.cs:15-18 raw value substring. Entitlements.Domain/Specifications/FeatureSearchSpec.cs:21-22 plain Contains; TenantPlanRepository.cs:35-40 LIKE on EN/AR fields. |
| Unicode/token/fuzzy foundation | MISSING in inspected source | No backend hits for NormalizationForm, RemoveDiacritics, ArabicNormalization, SearchNormalizer, NormalizedName, Levenshtein, Soundex, Fuzzy. Other naming is possible; no reusable search rank/profile identified. |
| Phone/email canonicalization | NOT VERIFIED; reusable search foundation not identified | No NormalizePhone, NormalizeEmail, PhoneNumberUtil hits. Contact substring is not region-aware E.164 or email semantic normalization. Identity authentication normalization must not be assumed reusable identity/search policy. |
| Provider adapters | EXISTING AND REUSABLE | Core.Infrastructure/Database/DatabaseExtensions.cs:404 SQL Server,431 Oracle,446 Oracle19 compatibility,461 PostgreSQL. Translation, plans/collations and throughput NOT VERIFIED. |
| Feature/quota foundations | EXISTING AND REUSABLE; deployment-dependent | Core.Infrastructure/DependencyInjection.cs:163,183-184 no-op defaults; Entitlements.Infrastructure/DependencyInjection.cs:152,156 replaces checker/counter. Party transaction-specific quota remains module-owned. |
| Validation and errors | EXISTING AND REUSABLE | Core.Application/DependencyInjection.cs:65 validation registration; Common/Result.cs, Error.cs, ErrorType.cs, ErrorResponse.cs; Host/API/Extensions/ErrorResultExtensions.cs and Middleware/GlobalExceptionMiddleware.cs. Do not introduce competing envelope. |
| Field security | EXISTING AND REUSABLE, endpoint coverage NOT VERIFIED | Core.Application/DependencyInjection.cs:71 write restriction; Host/API/Middleware/FieldProjectionMiddleware.cs:79,95,138,282 response restriction/file guard. Search predicates and match evidence require protection before projection. |
| Cache | EXISTING AND REUSABLE | Core.Application/Behaviors/CachingBehavior.cs:63,144-161 scopes tenant/user/actor/hierarchy; Core.Infrastructure/Services/RedisCacheService.cs and MemoryCacheService.cs. Permission changes need correctness/invalidation tests. |
| Audit/observability | EXISTING AND REUSABLE; immutability NOT VERIFIED | Core.Infrastructure/Services/AuditService.cs; Persistence/AuditableEntityInterceptor.cs; Observability/ScripeDiagnostics.cs HTTP/mediator meters and ActivitySource. No idempotency/search-specific operational proof. |
| Anti-replay | EXISTING; INCONSISTENT atomicity | Host/API/Middleware/ReplayProtectionMiddleware.cs:143-164 cache Get then Set, separate from durable business receipts; simultaneous nonce race remains possible. |
| Frontend retry identity | INCONSISTENT | SCRIPE-Frontend/src/core/services/api.service.ts:198-208 defaults operation key to fresh nonce; stable explicit Party key exists. Repeated unkeyed intent can obtain new keys. |
| Mobile offline operation IDs | EXISTING BUT PARTIAL integration | SCRIPE-Coach-App/lib/core/sync/outbox_repository.dart:19 durable operation IDs; lib/core/network/retry_interceptor.dart:92 GET/HEAD; core/di/injection.dart:315 wires NoopSyncService. Not evidence of backend offline exactly-once integration. |
| Scaffolding | EXISTING; propagates substring baseline | SCRIPE-Dev-Tools/scripe-cli/templates/backend/module/EntitySearchSpec.cs.hbs:15,19-20 and feature/FeatureSearchSpec.cs.hbs:15,18. Future template updates depend on approved contracts. |

## Evidence and follow-up

Existing tests include Core.Application.Tests/Idempotency, EntityLookupRegistryTests.cs, EntityLookupScopeTests.cs; PartyKernel.Application.Tests/Commands/CreateOrganizationRelationalAtomicityTests.cs (including Person cases); Venue.Application.Tests/Persistence/OperationalLifecycleTransactionTests.cs; Analytics.Application.Tests/Recording/AnalyticsRecorderTests.cs; Entitlements.Application.Tests/ProcessPaymobWebhookIdempotencyTests.cs. They were not executed. SQLite atomicity tests do not certify the three supported production engines.

Problems, design, tradeoffs, compatibility, schema impact, acceptance and sequencing are detailed in the companion architecture, roadmap and conflicts reports. No enterprise-ready claim is supported by this audit.

## Current-source reconciliation — 10 October 2026

This section supersedes narrower or ambiguous descriptions in the 9 October audit. No implementation was performed.

- **Tenancy:** BaseDbContext.cs:343-345 uses an explicit global-availability flag; :371-372 otherwise strictly matches tenant. PartyKernelDbContext.cs:43-45 applies this base filter, and PartyPerson has no global flag. Comments in PartyPersonLookupProvider.cs describing null-tenant rows as available to all tenants are stale. Preserved prefilter TotalCount is a conditional shared-seam risk, not a demonstrated Party Person leak. Keep scope-before-count as the contract.
- **Normalization already exists:** Identity.Application/Queries/Auth/DiscoverWorkspacesQueryHandler.cs:66 trims/lowercases email; Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 normalizes login email/username; Identity.Infrastructure/Services/TenantProvisioner.cs:235 normalizes admin email. These are module-specific, not an identified versioned multilingual/contact search foundation. Missing claims concern that foundation, not all English/email normalization.
- **Worker coordination exists:** Core.Infrastructure/BackgroundJobs/NativeRecurringJobService.cs:141-146 acquires a ten-minute job lock. Default lock provider remains InMemory (Core.Infrastructure/DependencyInjection.cs:414-422); Redis release is token-owned but lacks renewal/fencing. Outbox publish-before-mark remains at least once even when the scheduler is serialized.
- **Receipt scope:** PartyPersonCreateReceiptRepository.cs:10-13 has an explicit tenant predicate plus ambient query filters; a supplied tenant cannot override absent/mismatched ambient scope. Venue BookingIdempotencyRecordRepository.cs:20 relies on ambient scope for operation/key search. New contracts must require trusted key tenant equals adapter ambient tenant.
- **Auth refresh differs from fresh retry:** frontend api.service.ts:204-208 preserves an already-present intent key; :263,282,301 reuses originalRequest for 401 replay, refreshing nonce/timestamp. A fresh unkeyed invocation gets a fresh business key. POST/PUT retry wrappers :723-731 create fresh calls and lack explicit key-header input; no outside callers found.
- **Test fidelity:** PartyRepository.test.ts:355-370 invokes createPerson once. It proves key forwarding, not stable keys across actual retry attempts. Contact test :123-155 is also single execution. Required new tests must perform two attempts and response-loss/replay.
- **Dialog lifecycle:** CreatePersonDialog.tsx:63-65,87-94,123,144 retains draft/key on backdrop/Escape; PartyDirectoryView.tsx:580-586 renders it unconditionally and core/ui/dialog.tsx:11 uses Radix Root. This is a confirmed lifecycle distinction; preserving drafts may be intentional. Changed payload following ambiguous failure still requires an explicit intent policy.
- **Tooling:** SCRIPE-Dev-Tools/scripe.js is absent. SCRIPE-Dev-Tools/scripe-cli/package.json:6-7 names dist/bin/scripe.js, :10 build tsc, :13 vitest run. No CLI build/runtime availability established. Future commands must use verified actual entry points.
- **Adjacent audit risk:** Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:33-43,88-94,149-157 logs before owning mutation commits. AuditService.cs:187-205 writes through a fresh audit context; :197-200 skips when absent; :214-224 swallows logging failures. SerializeValues at interceptor :191-199 is generic JSON, no field redaction in that helper. Thus shared audit capture exists, but transactional completeness, immutability, PII redaction and duplicate-free audit under losing idempotency attempts are not proven. Record as separate hardening work, not an authorized rewrite.

All abbreviated filenames in these reports are resolved by the inventory's source index; dependency injection anchors specify their module/Core path. Claims remain static evidence only.

## Additional existing implementations and module screening

| Module | Current representative source under SCRIPE-Backend/src/Modules | Observed behavior / classification |
|---|---|---|
| Analytics | Analytics/Analytics.Infrastructure/Persistence/Repositories/AnalyticsEventRepository.cs:46-48 | Ordered offset page; module-specific recording dedup already inventoried. |
| CatalogPricing | CatalogPricing/CatalogPricing.Application/Commands/CalculatePriceQuoteCommandHandler.cs:111-120,224; ConfigureResourceRentalPriceCommandHandler.cs:87,221,248; OverridePriceQuoteCommandHandler.cs:59-65,123 | Durable domain replay/conflict/race recovery; EXISTING BUT MODULE-SPECIFIC. Unique tenant/key indexes in PriceBookVersionConfiguration.cs:37, PriceQuoteConfiguration.cs:23, PriceQuoteOverrideConfiguration.cs:19, PriceSnapshotConfiguration.cs:16. |
| Communication | Communication/Communication.Infrastructure/Persistence/Repositories/SentEmailLogRepository.cs:39-41; BackgroundJobs/MessageRetryJob.cs:66,74-76,105,137 | Trim/lowercase search and bounded50 retry batch; delivery before state save, no durable delivery key/claim found. PARTIALLY IMPLEMENTED external effect recovery. |
| Compliance | Compliance/Compliance.Application/Queries/Dsr/GetDsrListQueryHandler.cs:25,29-30; Infrastructure/BackgroundJobs/DsrEscalationJob.cs:125 | Email Contains/page; escalation history guard exists, NOT VERIFIED concurrency. |
| CustomFields | CustomFields/CustomFields.Infrastructure/Persistence/Repositories/EntityFieldValueRepository.cs:58-59; Application/Commands/ReorderFieldGroupsCommandHandler.cs:25 | Stable ID pagination and naturally idempotent assignment; existing module patterns. |
| Entitlements | Entitlements/Entitlements.Infrastructure/Persistence/Repositories/TenantPlanRepository.cs:35-40 | EN/AR LIKE; webhook/payment recovery exists. |
| Finance | Finance/Finance.Infrastructure/Persistence/Repositories/RecordedPaymentRepository.cs:47-49 | SQL page bound1–100 exists here; do not classify all module pagination as missing. |
| Hrms | Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs:35,46-52 | Search plus allowlisted sort; preserve as module pattern. |
| Identity | Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 | Existing normalized identity lookup, not absence of email normalization. |
| Integrations | Integrations/Integrations.Infrastructure/Persistence/Repositories/WebhookRepository.cs:62-64 | Trim/lowercase search, module-owned provider semantics. |
| Marketplace | Marketplace/Marketplace.Infrastructure/Persistence/Repositories/AppListingRepository.cs:55,70-77; BackgroundJobs/PayoutBatchJob.cs:20; InstallCountAggregationJob.cs:14 | Text/filter/business relevance sort/page and period guards exist; business-deferred, runtime NOT VERIFIED. |
| Media | Media/Media.Infrastructure/Persistence/Repositories/MediasRepository.cs:34-36 | Module specification text search exists; file path normalization is not name normalization. |
| OrganizationCore | OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/TeamRepository.cs:33-35,41 | Specification/date sort; team/branch lookup providers exist. |
| PartyKernel | PartyKernel/PartyKernel.Domain/Specifications/PartyPersonSearchSpec.cs:15-20 | Lower/contains canonical and legacy names; Person receipt and Organization gap confirmed. |
| Plugins | Plugins/Plugins.Infrastructure/Persistence/Repositories/PluginRepositories.cs:143-144,199-200 | Ordered pages; optional/deferred module, no release readiness implied. |
| Venue | Venue/Venue.Infrastructure/Persistence/Repositories/BlackoutRepository.cs:42-43 | Date/page; resource search and domain receipt transactions already inventoried. |
| WorkManagement | WorkManagement/WorkManagement.Infrastructure/Persistence/Repositories/WorkItemRepository.cs:42-44 | Own search specification. |

Screening all module source is evidence of discovery breadth, not exhaustive verification of every endpoint. No native full-text/fuzzy engine foundation was identified in this source review; engine choice remains conditional on workload and provider acceptance.

### Concrete discrepancies requiring their own tests

Finance payment mismatch at FinanceCommandHandlers.cs:284 is checked on normal replay, but :316-320 returns a concurrent winner without that check; allocation :386-388 and :451-455 replay without full payload equality. Receipt/refund paths have narrower comparisons. A same-key/different-payload race is therefore inconsistent by operation/path. Require one domain-specific comparison used by both paths, plus precise unique-constraint classification; unrelated DbUpdateException must not become an arbitrary conflict. Preserve financial semantics and schema.

CatalogPricing PriceSnapshotCaptureService.cs:62 reads raw key, :112 stores trimmed key, :138 recovers trimmed key. Compare canonical keys consistently before both lookup and write; preserve existing stored key format. Existing replay compares reservation/quote (:65,139), so full request fingerprint coverage is not proven. Review interval/payer/resource semantics with owner. No central pricing semantics proposed.

### Source filename index (existing files resolved from current inventory)

- AnalyticsRecorder.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Analytics/Analytics.Infrastructure/Recording/AnalyticsRecorder.cs)
- AnalyticsRecorderTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Analytics.Application.Tests/Recording/AnalyticsRecorderTests.cs)
- AuditService.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/AuditService.cs)
- AuditableEntityInterceptor.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs)
- BaseDbContext.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs)
- CachingBehavior.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Behaviors/CachingBehavior.cs)
- ContactPointSearchSpec.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Specifications/ContactPointSearchSpec.cs)
- CreateOrganizationCommandHandler.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreateOrganizationCommandHandler.cs)
- CreateOrganizationRelationalAtomicityTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/PartyKernel.Application.Tests/Commands/CreateOrganizationRelationalAtomicityTests.cs)
- CreatePersonCommand.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePersonCommand.cs)
- CreatePersonCommandHandler.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePersonCommandHandler.cs)
- CreatePersonDialog.tsx: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/presentation/components/dialogs/CreatePersonDialog.tsx)
- CustomerInvoiceConfiguration.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/Configurations/CustomerInvoiceConfiguration.cs)
- DatabaseExtensions.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs)
- DatabaseOptions.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/DatabaseOptions.cs)
- EntityLookupRegistry.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Services/EntityLookupRegistry.cs)
- EntityLookupRegistryTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Core.Application.Tests/EntityLookupRegistryTests.cs)
- EntityLookupScopeTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Core.Application.Tests/EntityLookupScopeTests.cs)
- EntitySearchSpec.cs.hbs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Dev-Tools/scripe-cli/templates/backend/module/EntitySearchSpec.cs.hbs)
- Error.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/Error.cs)
- ErrorResponse.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/ErrorResponse.cs)
- ErrorResultExtensions.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ErrorResultExtensions.cs)
- ErrorType.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/ErrorType.cs)
- FeatureSearchSpec.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Specifications/FeatureSearchSpec.cs)
- FeatureSearchSpec.cs.hbs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Dev-Tools/scripe-cli/templates/backend/feature/FeatureSearchSpec.cs.hbs)
- FieldProjectionMiddleware.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/FieldProjectionMiddleware.cs)
- FinanceCommandHandlers.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs)
- GlobalExceptionMiddleware.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/GlobalExceptionMiddleware.cs)
- IEntityLookupRegistry.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs)
- IIdempotencyStore.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Idempotency/IIdempotencyStore.cs)
- IdempotencyKey.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs)
- InMemoryIdempotencyStore.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Idempotency/InMemoryIdempotencyStore.cs)
- InboxMessage.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/InboxMessage.cs)
- MemoryCacheService.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/MemoryCacheService.cs)
- OperationalLifecycleTransactionTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/OperationalLifecycleTransactionTests.cs)
- OutboxProcessor.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs)
- PagedResult.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/PagedResult.cs)
- PartyKernelUnitOfWork.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelUnitOfWork.cs)
- PartyOrganizationRepository.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/Repositories/PartyOrganizationRepository.cs)
- PartyOrganizationSearchSpec.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Specifications/PartyOrganizationSearchSpec.cs)
- PartyPersonCreateReceiptConfiguration.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/Configurations/PartyPersonCreateReceiptConfiguration.cs)
- PartyPersonLookupProvider.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyPersonLookupProvider.cs)
- PartyPersonRepository.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/Repositories/PartyPersonRepository.cs)
- PartyPersonSearchSpec.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Specifications/PartyPersonSearchSpec.cs)
- PartyRepository.test.ts: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.test.ts)
- PartyRepository.ts: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.ts)
- PartyService.ts: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/data/services/PartyService.ts)
- PaymentReceiptConfiguration.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/Configurations/PaymentReceiptConfiguration.cs)
- PersistentBookingIdempotencyStore.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Idempotency/PersistentBookingIdempotencyStore.cs)
- ProcessPaymobWebhookCommandHandler.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessPaymobWebhook/ProcessPaymobWebhookCommandHandler.cs)
- ProcessPaymobWebhookIdempotencyTests.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Entitlements.Application.Tests/ProcessPaymobWebhookIdempotencyTests.cs)
- ProcessStripeWebhookCommandHandler.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs)
- RedisCacheService.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/RedisCacheService.cs)
- RedisDistributedLock.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Locking/RedisDistributedLock.cs)
- ReplayProtectionMiddleware.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/ReplayProtectionMiddleware.cs)
- Result.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/Result.cs)
- SCRIPE-Backend.slnx: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/SCRIPE-Backend.slnx)
- ScripeDiagnostics.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Observability/ScripeDiagnostics.cs)
- StaffMemberRepository.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs)
- TeamRepository.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/TeamRepository.cs)
- TenantPlanRepository.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/TenantPlanRepository.cs)
- UnitOfWork.cs: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/UnitOfWork.cs)
- api.service.ts: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/services/api.service.ts)
- injection.dart: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Coach-App/lib/core/di/injection.dart)
- outbox_repository.dart: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Coach-App/lib/core/sync/outbox_repository.dart)
- retry_interceptor.dart: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Coach-App/lib/core/network/retry_interceptor.dart)
- sync_service.dart: [source](D:/01_PROJECTS/SCRIPE/SCRIPE-Coach-App/lib/core/sync/sync_service.dart)
