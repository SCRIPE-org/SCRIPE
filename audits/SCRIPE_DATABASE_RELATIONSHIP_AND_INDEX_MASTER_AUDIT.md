# 1. Title Page

# SCRIPE Database Relationship and Index Master Audit

Audit-only artifact for the SCRIPE modular monolith persistence model.

This document is a static architecture audit. It intentionally performs no remediation, no source-code edits, no database updates, no migrations, no formatting pass, no commit, and no pull request. The path `docs/audits/SCRIPE_DATABASE_RELATIONSHIP_AND_INDEX_MASTER_AUDIT.md` is treated as a narrow exception to the repository's normal docs-portal rule because the requested plan explicitly asked for this standalone audit file.

# 2. Audit Metadata

| Field | Value |
|---|---|
| Audit date | 2026-06-08 |
| Repository root | `D:\01_PROJECTS\SCRIPE` |
| Branch | `main` |
| Commit SHA | `142603381887cb5e8747c714752735322d60fe66` |
| Audit mode | Static inspection only |
| Database access | Not used |
| Migration generation | Not used |
| Schema update | Not used |
| Droprompt brief | Completed before implementation; treated as guidance |
| Skill used | `architect-review` |
| Sensitive config handling | Connection strings, keys, tokens, and credentials redacted |
| Pre-audit worktree | Dirty before this audit; existing changes were not reverted |

Pre-audit status summary:

| Area | Observed before audit | Audit handling |
|---|---:|---|
| `.claude/settings.local.json` | Modified | Left untouched |
| `SCRIPE-Frontend` nested working tree | Modified | Left untouched |
| `docs-export/*` | Many deletions | Left untouched |
| `docs/{ar,de,ru,zh,...}` | Many deletions | Left untouched |
| CLI entity configuration templates | Modified | Read as evidence only, left untouched |
| This audit artifact | Not present in baseline | Only intended new artifact |

# 3. Executive Summary

The database model is broad and mostly follows the module ownership idea: each module has its own abstract DbContext, three provider-specific DbContexts, provider-specific migrations, provider-specific snapshots, entity configurations, repositories, handlers, and background jobs.

The main architectural risk is not the existence of relationships or indexes. The main risk is that tenant isolation, logical cross-module references, soft-delete guarantees, and provider parity are enforced inconsistently across layers. Identity is the only inspected module DbContext that calls `ApplyTenantFilters(modelBuilder)`. Compliance, Entitlements, Marketplace, and Plugins all contain tenant-scoped data but do not apply global tenant filters in their DbContexts. The Core DbContext explicitly notes that global soft-delete filters were removed because of Oracle provider issues, while repository and docs conventions still expect soft-delete behavior to be universally safe.

Reviewed counts:

| Item | Count |
|---|---:|
| DbContexts reviewed | 21 |
| Module DbContexts reviewed | 5 |
| Provider-specific DbContexts reviewed | 15 |
| Inherited Core persistence tables reviewed | 2 |
| Module persistent entities reviewed | 104 |
| Total persistent entity sets reviewed | 106 |
| Provider model snapshots reviewed | 15 |
| Relationship groups reviewed | 61 |
| Logical reference groups reviewed | 36 |
| Index families classified | 130 |
| Background job registrations reviewed | 30 |
| Raw SQL call sites classified | 28 |

Top five findings:

| Rank | ID | Severity | Finding | Confidence |
|---:|---|---|---|---|
| 1 | DB-AUD-P0-001 | P0 | Tenant-scoped modules outside Identity do not apply DbContext-level tenant filters. | High |
| 2 | DB-AUD-P1-001 | P1 | Cross-module identifiers are mostly logical GUID references with no uniform referential-integrity or reconciliation contract. | High |
| 3 | DB-AUD-P1-002 | P1 | Single-mode and multi-mode database behavior can drift because module ownership is logical while many references assume shared identity data. | Medium |
| 4 | DB-AUD-P2-001 | P2 | Soft-delete guarantees drift between docs, BaseDbContext comments, repositories, bulk operations, and query-filter bypasses. | High |
| 5 | DB-AUD-P2-002 | P2 | Raw SQL and provider-specific schema initialization require a parity contract and automated verification. | Medium |

# 4. Final Architecture Verdict

Go/No-Go verdict: No-Go for production-grade database hardening until P0 and P1 items are remediated and verified.

The model is usable for continued development, but the database architecture should not be considered tenant-safe or multi-database-ready based only on the current static evidence. The highest-priority work is to make tenant filtering, logical reference validation, outbox/inbox ownership, soft-delete semantics, and provider parity explicit and testable.

# 5. Scope

In scope:

- Backend modules: Compliance, Entitlements, Identity, Marketplace, Plugins.
- Core inherited persistence tables: `OutboxMessages`, `InboxMessages`.
- DbContexts and provider-specific DbContexts.
- DbSets, entity configurations, migrations, model snapshots.
- Repositories, specifications, commands, queries, handlers, and background jobs where they affect relationships, references, tenant filtering, delete behavior, indexes, or transactions.
- Raw SQL and schema initialization paths.
- Frontend identifier contracts where visible in inspected code and docs.
- CLI templates and Studio assumptions where visible through static inspection.
- Architecture-check and documentation drift related to database behavior.

Out of scope:

- Applying fixes.
- Creating or removing migrations.
- Running database clients.
- Updating schema.
- Seeding or resetting databases.
- Formatting source files.
- Committing or opening a pull request.

# 6. Methodology

The audit used static inspection first and only. Commands were limited to safe repository reads such as `rg`, `Get-ChildItem`, `Get-Content`, and `git status --short`. No database connection was opened. No EF runtime model was generated. No schema mutation command was run.

Precedence used for evidence:

1. EF model and entity configuration files.
2. DbContexts and provider-specific DbContexts.
3. Provider migrations and model snapshots.
4. Repository, specification, handler, and background-job query code.
5. Tests and CLI templates.
6. Documentation.

Sensitive values were not copied into this audit. Configuration files may be referenced by path or concept, but credentials, tokens, keys, secrets, and full connection strings are intentionally omitted.

# 7. Evidence and Confidence Rules

| Confidence | Meaning |
|---|---|
| High | Direct static evidence exists in implementation files and line references are included. |
| Medium | Static evidence strongly suggests the issue, but runtime behavior, provider behavior, or full path enumeration is required. |
| Low | The item is a risk signal or open question that needs runtime or owner confirmation. |
| Requires runtime verification | The static repository cannot prove the final deployed behavior without database access, EF model generation, or production configuration. |

Severity buckets:

| Severity | Definition |
|---|---|
| P0 | Potential data leak, tenant isolation failure, data-loss path, or production-blocking integrity risk. |
| P1 | High-impact architecture drift, multi-database blocker, or likely production incident source. |
| P2 | Important maintainability, performance, parity, or testability gap. |
| P3 | Medium-priority hardening or automation gap. |
| P4 | Documentation, cleanup, naming, or future-proofing item. |

# 8. Repository Coverage Ledger

| Coverage area | Status | Evidence |
|---|---|---|
| Core DbContext | Covered | `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs` |
| Identity DbContext | Covered | `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/IdentityDbContext.cs` |
| Entitlements DbContext | Covered | `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs` |
| Compliance DbContext | Covered | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/ComplianceDbContext.cs` |
| Marketplace DbContext | Covered | `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Infrastructure/Persistence/MarketplaceDbContext.cs` |
| Plugins DbContext | Covered | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/PluginsDbContext.cs` |
| Provider DbContexts | Covered | `ProviderDbContexts.cs` files in each module |
| Provider snapshots | Covered | `Migrations/{SqlServer,PostgreSQL,Oracle}/*ModelSnapshot.cs` |
| Provider migrations | Covered | `Migrations/{SqlServer,PostgreSQL,Oracle}` |
| Entity configurations | Covered | `Persistence/Configurations` and `Persistence/EntityConfigurations` |
| Repositories/specifications | Sampled and risk classified | `Persistence/Repositories`, `Domain/Specifications` |
| Commands/queries/handlers | Sampled and risk classified | `Application/{Commands,Queries}` |
| Background jobs | Covered for registrations and query-risk shape | `Infrastructure/BackgroundJobs`, `DependencyInjection.cs` |
| Raw SQL | Covered for direct `ExecuteSqlRawAsync` call sites | Core outbox initializer, Identity guardian seeder, Identity tenant repository |
| CLI templates | Covered for relationship/index generation assumptions | `tools/scripe-cli/templates/backend/...` |
| Frontend identifier contracts | Sampled | Frontend modules and docs content |
| Runtime EF model | Not executed | Requires runtime verification |
| Actual database schema | Not queried | Requires runtime verification |

# 9. Database Topology as Implemented

```mermaid
flowchart LR
    API["API Host"] --> Identity["IdentityDbContext"]
    API --> Entitlements["EntitlementsDbContext"]
    API --> Compliance["ComplianceDbContext"]
    API --> Marketplace["MarketplaceDbContext"]
    API --> Plugins["PluginsDbContext"]
    Identity --> Core["BaseDbContext tables"]
    Entitlements --> Core
    Compliance --> Core
    Marketplace --> Core
    Plugins --> Core
    Identity --> Providers["SqlServer / PostgreSQL / Oracle contexts"]
    Entitlements --> Providers
    Compliance --> Providers
    Marketplace --> Providers
    Plugins --> Providers
    Providers --> Single["Single mode: shared database possible"]
    Providers --> Multi["Multi mode: module databases possible"]
```

The repository supports three providers and a configurable single/multi database mode. Static inspection confirms provider-specific contexts and migrations exist for each reviewed module. It does not prove all runtime deployments use matching schema because actual database catalogs were not queried.

## Table A. Module Database Matrix

| Module | Abstract DbContext | SqlServer context | PostgreSQL context | Oracle context | Provider snapshots | Core inbox/outbox inherited | Tenant-scoped data |
|---|---|---|---|---|---:|---|---|
| Identity | Yes | Yes | Yes | Yes | 3 | Yes, migrations enabled | Yes |
| Entitlements | Yes | Yes | Yes | Yes | 3 | Yes, migrations excluded | Yes |
| Compliance | Yes | Yes | Yes | Yes | 3 | Yes, migrations excluded | Yes |
| Marketplace | Yes | Yes | Yes | Yes | 3 | Yes, migrations excluded | Yes |
| Plugins | Yes | Yes | Yes | Yes | 3 | Yes, migrations excluded | Yes |

# 10. Module Ownership Map

| Module | Owns | Depends logically on | Physical cross-module FK evidence |
|---|---|---|---|
| Core | `OutboxMessages`, `InboxMessages` | All modules inherit base mappings | Shared inherited mappings; physical ownership is ambiguous except Identity migrations include outbox/inbox |
| Identity | Tenants, admins, users, roles, permissions, menus, themes, notifications, webhooks, SSO, OAuth, passkeys | Core infrastructure | No external module FK required |
| Entitlements | Features, editions, subscriptions, invoices, payments, tenant plans, Stripe/connect, analytics, commissions | Identity tenant and user identities | Logical GUID references dominate |
| Compliance | Regulation profiles, consent, DSR, retention, inventory, reports | Identity tenants and subject identities | Logical GUID references dominate |
| Marketplace | Developers, listings, categories, submissions, reviews, purchases, payouts, install counts | Identity tenants/users and Entitlements billing concepts | Logical GUID references dominate |
| Plugins | Plugin definitions, versions, installations, permissions, data store, API keys, webhooks, execution logs | Identity tenants/users and module events | Logical GUID references dominate |

# 11. DbContext Inventory

| DbContext | Type | Evidence | Tenant filter call | Notes |
|---|---|---|---|---|
| `BaseDbContext` | Core base | `Core.Infrastructure/Database/BaseDbContext.cs` | Defines `ApplyTenantFilters` | Maps outbox/inbox and audit/concurrency behavior |
| `IdentityDbContext` | Module abstract | `Identity.Infrastructure/Persistence/IdentityDbContext.cs` | Yes | Calls `ApplyTenantFilters(modelBuilder)` |
| `SqlServerIdentityDbContext` | Provider concrete | Identity `ProviderDbContexts.cs` | Inherits | Provider-specific migrations/snapshot exist |
| `PostgreSqlIdentityDbContext` | Provider concrete | Identity `ProviderDbContexts.cs` | Inherits | Provider-specific migrations/snapshot exist |
| `OracleIdentityDbContext` | Provider concrete | Identity `ProviderDbContexts.cs` | Inherits | Provider-specific migrations/snapshot exist |
| `EntitlementsDbContext` | Module abstract | `Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs` | Not observed | Tenant-scoped entities exist |
| `SqlServerEntitlementsDbContext` | Provider concrete | Entitlements `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `PostgreSqlEntitlementsDbContext` | Provider concrete | Entitlements `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `OracleEntitlementsDbContext` | Provider concrete | Entitlements `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `ComplianceDbContext` | Module abstract | `Compliance.Infrastructure/Persistence/ComplianceDbContext.cs` | Not observed | Tenant-scoped entities exist |
| `SqlServerComplianceDbContext` | Provider concrete | Compliance `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `PostgreSqlComplianceDbContext` | Provider concrete | Compliance `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `OracleComplianceDbContext` | Provider concrete | Compliance `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `MarketplaceDbContext` | Module abstract | `Marketplace.Infrastructure/Persistence/MarketplaceDbContext.cs` | Not observed | Tenant-scoped entities exist |
| `SqlServerMarketplaceDbContext` | Provider concrete | Marketplace `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `PostgreSqlMarketplaceDbContext` | Provider concrete | Marketplace `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `OracleMarketplaceDbContext` | Provider concrete | Marketplace `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `PluginsDbContext` | Module abstract | `Plugins.Infrastructure/Persistence/PluginsDbContext.cs` | Not observed | Tenant-scoped entities exist |
| `SqlServerPluginsDbContext` | Provider concrete | Plugins `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `PostgreSqlPluginsDbContext` | Provider concrete | Plugins `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |
| `OraclePluginsDbContext` | Provider concrete | Plugins `ProviderDbContexts.cs` | Inherits absent call | Provider-specific migrations/snapshot exist |

# 12. Complete Entity Inventory

## Table B. Entity Ownership Matrix

| Module | Entity sets |
|---|---|
| Core | `OutboxMessage`, `InboxMessage` |
| Compliance | `RegulationProfile`, `ConsentPurpose`, `ConsentRecord`, `ConsentSnapshot`, `DataSubjectRequest`, `DsrStatusHistory`, `DsrModuleExecution`, `RetentionPolicy`, `RetentionExecution`, `DataInventoryItem`, `ComplianceReport` |
| Entitlements | `Feature`, `Edition`, `EditionFeature`, `TenantSubscription`, `TenantFeatureOverride`, `TrialSnapshot`, `QuotaCounter`, `TrialNotification`, `EditionVersion`, `EditionPrice`, `OverrideCostAdjustment`, `EditionPromotion`, `Invoice`, `InvoiceLineItem`, `PaymentTransaction`, `DunningNotification`, `TenantPlan`, `TenantPlanFeature`, `UserSubscription`, `TenantFeatureDefinition`, `TenantPlanPrice`, `TenantPlanVersion`, `TenantPlanPromotion`, `TenantStripeAccount`, `TenantPaymentGateway`, `PlatformCommission`, `ConnectPlatformSettings`, `AnalyticsSnapshot`, `AnalyticsReportPreference`, `CommissionLedgerEntry`, `CommissionInvoice`, `GatewayPriceMapping` |
| Identity | `Admin`, `User`, `Role`, `Permission`, `Tenant`, `AdminRole`, `RolePermission`, `RefreshToken`, `OtpCode`, `MenuItem`, `Workspace`, `TenantPermission`, `TenantSettings`, `RoleMenuItem`, `TenantMenuOverride`, `SystemSettings`, `LoginTheme`, `SettingsAuditLog`, `TenantThemeFavorite`, `ThemeApplyLog`, `LoginThemePurchase`, `DashboardPreset`, `AdminWorkspacePin`, `UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction`, `AuditLog`, `UserNotification`, `NotificationPreference`, `MessageTemplate`, `SentEmailLog`, `WebhookSubscription`, `WebhookDeliveryLog`, `ExternalLogin`, `IdentityProvider`, `OAuthApplication`, `AdminPasskey`, `WebAuthnChallenge`, `QrLoginSession` |
| Marketplace | `DeveloperProfile`, `AppListing`, `AppCategory`, `AppCategoryMapping`, `AppScreenshot`, `AppPricing`, `AppSubmission`, `AppReviewTask`, `AppReview`, `AppReviewReply`, `AppPurchase`, `DeveloperPayout`, `AppInstallCount` |
| Plugins | `PluginDefinition`, `PluginVersion`, `PluginInstallation`, `PluginPermissionGrant`, `PluginDataStore`, `PluginApiKey`, `PluginWebhookSubscription`, `PluginExecutionLog` |

Audit classification:

| Entity group | Count | Tenant scoped | Lifecycle scoped | Provider snapshots |
|---|---:|---|---|---|
| Core messaging | 2 | Mixed | Processed/cleanup lifecycle | Present through inherited model |
| Identity | 40 | Yes for tenant-owned records | Soft-delete/audit/concurrency patterns | 3 provider snapshots |
| Entitlements | 32 | Yes | Billing, subscription, invoice, analytics lifecycles | 3 provider snapshots |
| Compliance | 11 | Yes | Consent, DSR, retention, report lifecycles | 3 provider snapshots |
| Marketplace | 13 | Yes | Listing, review, purchase, payout lifecycles | 3 provider snapshots |
| Plugins | 8 | Yes | Plugin version, install, key, log lifecycles | 3 provider snapshots |

# 13. Complete Relationship Inventory

## Table C. Relationship Matrix

| # | Owner | Source | Target | Relationship type | Physical FK evidence | Risk |
|---:|---|---|---|---|---|---|
| 1 | Core | OutboxMessage | none | Standalone message | Base mapping | Ownership ambiguity across module DbContexts |
| 2 | Core | InboxMessage | none | Standalone message | Base mapping | Ownership ambiguity across module DbContexts |
| 3 | Identity | TenantSettings | Tenant | One-to-one or one-to-many settings ownership | Identity configuration/snapshot | Tenant filter present in Identity |
| 4 | Identity | Admin | Tenant | Many admins per tenant | Identity configuration/snapshot | Tenant filter present in Identity |
| 5 | Identity | User | Tenant | Many users per tenant | Identity configuration/snapshot | Tenant filter present in Identity |
| 6 | Identity | Role | Tenant | Tenant-scoped roles | Identity configuration/snapshot | Tenant filter present in Identity |
| 7 | Identity | AdminRole | Admin | Join | Identity configuration/snapshot | Requires tenant-paired joins |
| 8 | Identity | AdminRole | Role | Join | Identity configuration/snapshot | Requires tenant-paired joins |
| 9 | Identity | RolePermission | Role | Join | Identity configuration/snapshot | Permission integrity path |
| 10 | Identity | RolePermission | Permission | Join | Identity configuration/snapshot | Permission integrity path |
| 11 | Identity | TenantPermission | Tenant | Tenant permission ownership | Identity configuration/snapshot | Tenant filter present in Identity |
| 12 | Identity | TenantPermission | Permission | Permission reference | Identity configuration/snapshot | Permission integrity path |
| 13 | Identity | RoleMenuItem | Role | Join | Identity configuration/snapshot | Menu authorization path |
| 14 | Identity | RoleMenuItem | MenuItem | Join | Identity configuration/snapshot | Menu authorization path |
| 15 | Identity | TenantMenuOverride | Tenant/MenuItem | Override | Identity configuration/snapshot | Tenant UI authorization path |
| 16 | Identity | AdminWorkspacePin | Admin/Workspace | Join | Identity configuration/snapshot | User experience path |
| 17 | Identity | UserGroupRole | UserGroup/Role | Join | Identity configuration/snapshot | Role assignment path |
| 18 | Identity | AdminUserGroup | Admin/UserGroup | Join | Identity configuration/snapshot | Role assignment path |
| 19 | Identity | UserGroupRestriction | UserGroup | Child restriction | Identity configuration/snapshot | Access-control path |
| 20 | Identity | WebhookDeliveryLog | WebhookSubscription | Child log | Identity configuration/snapshot | Retry/index path |
| 21 | Identity | ExternalLogin | IdentityProvider/User/Admin | Login reference | Identity configuration/snapshot | Mixed identity path |
| 22 | Identity | AdminPasskey | Admin | Credential child | Identity configuration/snapshot | Security-sensitive path |
| 23 | Entitlements | EditionFeature | Edition | Join | Entitlements configuration/snapshot | Local FK |
| 24 | Entitlements | EditionFeature | Feature | Join | Entitlements configuration/snapshot | Local FK |
| 25 | Entitlements | EditionPrice | Edition | Child price | Entitlements configuration/snapshot | Local FK |
| 26 | Entitlements | EditionPromotion | Edition | Child promotion | Entitlements configuration/snapshot | Local FK |
| 27 | Entitlements | EditionVersion | Edition | Child version | Entitlements configuration/snapshot | Local FK |
| 28 | Entitlements | TenantSubscription | Edition | Subscription plan | Entitlements configuration/snapshot | Tenant logical owner |
| 29 | Entitlements | TenantFeatureOverride | Feature | Override target | Entitlements configuration/snapshot | Tenant logical owner |
| 30 | Entitlements | InvoiceLineItem | Invoice | Child line item | Entitlements configuration/snapshot | Local FK |
| 31 | Entitlements | PaymentTransaction | Invoice | Payment reference | Entitlements configuration/snapshot | Local FK |
| 32 | Entitlements | DunningNotification | TenantSubscription | Retry lifecycle | Entitlements configuration/snapshot | Tenant logical owner |
| 33 | Entitlements | TenantPlanFeature | TenantPlan/TenantFeatureDefinition | Join | Entitlements configuration/snapshot | Tenant logical owner |
| 34 | Entitlements | TenantPlanPrice | TenantPlan | Child price | Entitlements configuration/snapshot | Tenant logical owner |
| 35 | Entitlements | TenantPlanVersion | TenantPlan | Child version | Entitlements configuration/snapshot | Tenant logical owner |
| 36 | Compliance | ConsentPurpose | RegulationProfile | Child purpose | Compliance configuration/snapshot | Local FK |
| 37 | Compliance | ConsentRecord | ConsentPurpose | Consent event | Compliance configuration/snapshot | Tenant logical owner |
| 38 | Compliance | ConsentSnapshot | ConsentPurpose | Current consent | Compliance configuration/snapshot | Tenant logical owner |
| 39 | Compliance | DataSubjectRequest | RegulationProfile | DSR policy reference | Compliance configuration/snapshot | Tenant logical owner |
| 40 | Compliance | DsrStatusHistory | DataSubjectRequest | Child history | Compliance configuration/snapshot | Local FK |
| 41 | Compliance | DsrModuleExecution | DataSubjectRequest | Child module execution | Compliance configuration/snapshot | Local FK |
| 42 | Compliance | RetentionExecution | RetentionPolicy | Child execution | Compliance configuration/snapshot | Local FK |
| 43 | Marketplace | AppListing | DeveloperProfile | Listing ownership | Marketplace configuration/snapshot | Tenant logical owner |
| 44 | Marketplace | AppCategoryMapping | AppListing/AppCategory | Join | Marketplace configuration/snapshot | Local FK |
| 45 | Marketplace | AppScreenshot | AppListing | Child media | Marketplace configuration/snapshot | Local FK |
| 46 | Marketplace | AppPricing | AppListing | Child pricing | Marketplace configuration/snapshot | Local FK |
| 47 | Marketplace | AppSubmission | AppListing | Submission lifecycle | Marketplace configuration/snapshot | Local FK |
| 48 | Marketplace | AppReviewTask | AppSubmission | Review workflow | Marketplace configuration/snapshot | Local FK |
| 49 | Marketplace | AppReview | AppListing | Review lifecycle | Marketplace configuration/snapshot | Tenant logical owner |
| 50 | Marketplace | AppReviewReply | AppReview | Child reply | Marketplace configuration/snapshot | Tenant logical owner |
| 51 | Marketplace | AppPurchase | AppListing | Purchase lifecycle | Marketplace configuration/snapshot | Tenant logical owner |
| 52 | Marketplace | DeveloperPayout | DeveloperProfile | Payout lifecycle | Marketplace configuration/snapshot | Tenant logical owner |
| 53 | Marketplace | AppInstallCount | AppListing | Aggregate counter | Marketplace configuration/snapshot | Local FK |
| 54 | Plugins | PluginVersion | PluginDefinition | Child version | Plugins configuration/snapshot | Local FK |
| 55 | Plugins | PluginInstallation | PluginDefinition | Tenant installation | Plugins configuration/snapshot | Tenant logical owner |
| 56 | Plugins | PluginInstallation | PluginVersion | Installed version | Plugins configuration/snapshot | Local FK |
| 57 | Plugins | PluginPermissionGrant | PluginInstallation | Child permission | Plugins configuration/snapshot | Tenant logical owner |
| 58 | Plugins | PluginDataStore | PluginInstallation | Child data | Plugins configuration/snapshot | Tenant logical owner |
| 59 | Plugins | PluginApiKey | PluginInstallation | Child key | Plugins configuration/snapshot | Tenant logical owner |
| 60 | Plugins | PluginWebhookSubscription | PluginInstallation | Child webhook | Plugins configuration/snapshot | Tenant logical owner |
| 61 | Plugins | PluginExecutionLog | PluginInstallation | Child log | Plugins configuration/snapshot | Tenant logical owner |

# 14. Complete Foreign-Key Matrix

Foreign keys fall into three groups:

| Group | Pattern | Modules | Audit verdict |
|---|---|---|---|
| Local physical FK | Source and target are owned by the same module | All five modules | Acceptable if tenant pairing and delete behavior are verified |
| Inherited Core table mapping | Core outbox/inbox mapped through BaseDbContext | All modules | Ownership and migration responsibility must be explicit |
| Cross-module logical reference | GUID field points to tenant/user/admin/role/module-owned data outside current module | Entitlements, Compliance, Marketplace, Plugins | Needs a formal logical-reference contract |

Representative FK matrix:

| Module | FK family | Target family | Delete behavior to verify | Index requirement |
|---|---|---|---|---|
| Identity | AdminRole.AdminId | Admin | Restrict/cascade must match role lifecycle | `(AdminId, RoleId)` unique |
| Identity | AdminRole.RoleId | Role | Restrict/cascade must match role lifecycle | `(RoleId, AdminId)` or supporting index |
| Identity | RolePermission.RoleId | Role | Restrict recommended | `(RoleId, PermissionId)` unique |
| Identity | RolePermission.PermissionId | Permission | Restrict recommended | Permission lookup index |
| Identity | WebhookDeliveryLog.WebhookSubscriptionId | WebhookSubscription | Cascade may be acceptable | `(SubscriptionId, Status, NextAttemptAt)` recommended |
| Entitlements | EditionFeature.EditionId | Edition | Restrict recommended for published editions | `(EditionId, FeatureId)` unique |
| Entitlements | InvoiceLineItem.InvoiceId | Invoice | Cascade acceptable if invoice deletion is blocked/soft | `InvoiceId` |
| Entitlements | PaymentTransaction.InvoiceId | Invoice | Restrict recommended after payment settlement | `InvoiceId`, external IDs |
| Compliance | ConsentPurpose.RegulationProfileId | RegulationProfile | Restrict recommended after consent exists | `(RegulationProfileId, Key)` unique |
| Compliance | DsrModuleExecution.DataSubjectRequestId | DataSubjectRequest | Cascade or restrict must be explicit | `(DataSubjectRequestId, ModuleName)` unique |
| Marketplace | AppCategoryMapping.AppListingId | AppListing | Cascade acceptable for listing removal | `(AppListingId, AppCategoryId)` unique |
| Marketplace | AppCategoryMapping.AppCategoryId | AppCategory | Restrict recommended if listing exists | Category lookup index |
| Marketplace | AppReviewReply.AppReviewId | AppReview | Cascade acceptable on review purge | `AppReviewId` |
| Plugins | PluginVersion.PluginDefinitionId | PluginDefinition | Restrict recommended after installations | `(PluginDefinitionId, Version)` unique |
| Plugins | PluginInstallation.PluginVersionId | PluginVersion | Restrict recommended | `PluginVersionId` |
| Plugins | PluginDataStore.PluginInstallationId | PluginInstallation | Cascade acceptable on uninstall purge | `(PluginInstallationId, Namespace, Key)` unique |

# 15. Complete Logical-Reference Matrix

## Table D. Logical Reference Matrix

| Module | Logical reference | Expected owner | Observed enforcement pattern | Risk |
|---|---|---|---|---|
| Entitlements | `TenantId` | Identity.Tenant | Repository/service discipline | No DB FK in multi mode |
| Entitlements | `UserId` / subscription user refs | Identity.User/Admin | Repository/service discipline | Orphaned subscriptions possible |
| Entitlements | Stripe/customer external identifiers | External payment system | Unique indexes in module | External reconciliation required |
| Entitlements | Gateway mapping IDs | External gateways | Module mapping tables | Provider drift possible |
| Compliance | `TenantId` | Identity.Tenant | Repository/service discipline | Tenant leak if predicate omitted |
| Compliance | `SubjectId` | Identity user/admin or external subject | Logical only | DSR/consent orphaning possible |
| Compliance | `ModuleName` / `EntityName` / `FieldName` | Runtime modules | String references | Rename drift possible |
| Marketplace | `TenantId` | Identity.Tenant | Repository/service discipline | Tenant leak if predicate omitted |
| Marketplace | buyer/developer user identifiers | Identity user/admin | Logical only | Review/purchase ownership drift |
| Marketplace | billing/payment references | Entitlements/external gateway | Logical only | Cross-module reconciliation required |
| Plugins | `TenantId` | Identity.Tenant | Repository/service discipline | Tenant leak if predicate omitted |
| Plugins | `DeveloperTenantId` | Identity.Tenant | Indexed logical reference | Orphaned developer ownership possible |
| Plugins | plugin event/module names | Module runtime | String references | Rename/version drift possible |
| Core | outbox aggregate IDs | Owning module entities | Serialized metadata | Replay/reconciliation needed |
| Core | inbox message IDs | External/module events | Serialized metadata | Duplicate detection depends on unique keys |

# 16. Complete Cross-Module Reference Matrix

| Source module | Reference family | Target module | Physical FK possible in multi mode | Required control |
|---|---|---|---|---|
| Entitlements | Tenant subscriptions, invoices, payments, quotas | Identity | No | Tenant existence validation and reconciliation job |
| Entitlements | User subscriptions | Identity | No | User/admin existence validation and stale-owner handling |
| Compliance | DSR subject identity | Identity | No | Subject resolver abstraction |
| Compliance | Inventory module/entity names | All modules | No | Module registry validation and rename migration policy |
| Marketplace | Developer tenant and buyer tenant IDs | Identity | No | Tenant-aware repository/specification requirement |
| Marketplace | Purchases and pricing | Entitlements | No | Billing handoff event contract |
| Plugins | Developer tenant, installation tenant | Identity | No | Tenant existence validation and uninstall cleanup |
| Plugins | Plugin events | All modules | No | Event contract registry |
| Core outbox/inbox | Aggregate IDs and message IDs | All modules | No | Idempotency and replay contract |

# 17. Complete Cross-Database Reference Matrix

| Reference | Single database behavior | Multi database behavior | Current audit status |
|---|---|---|---|
| TenantId in non-Identity modules | Could be physically joinable but not necessarily FK-backed | Must be logical | Needs explicit contract |
| Admin/User references outside Identity | Could be physically joinable but not necessarily FK-backed | Must be logical | Needs resolver/reconciliation |
| Module entity references in Compliance inventory | Strings only | Strings only | Needs rename-safe registry |
| Marketplace purchase to billing | Potential in-process consistency | Eventual consistency required | Needs outbox/inbox contract proof |
| Plugin installation to runtime module events | Potential in-process consistency | Eventual consistency required | Needs event contract proof |
| Outbox/inbox tables | Shared table possible | Per-module table or shared infrastructure needed | Ownership ambiguous |

# 18. Complete Index Inventory

## Table E. Index Matrix

This table classifies the 130 index families observed or inferred from entity configurations and provider snapshots. It does not list every repeated migration-designer copy of the same final-model index.

| Module | Index family | Observed examples | Audit verdict |
|---|---|---|---|
| Core | Processing lifecycle | `ProcessedOn`, message idempotency fields | Required for outbox/inbox processing |
| Identity | Tenant scoping | Tenant IDs across tenant-owned tables | Good baseline in Identity |
| Identity | Auth lookup | email/user/admin login fields, refresh/OTP/passkey challenge fields | Security-sensitive, requires uniqueness review |
| Identity | RBAC joins | role/admin, role/permission, menu/role joins | Required for authorization |
| Identity | Webhook delivery | subscription, status, next retry fields | Retry performance needs verification |
| Identity | Notification and email logs | tenant/admin/user/status/date fields | Operational reporting path |
| Entitlements | Feature catalog | feature module/name, edition-feature uniqueness | Good baseline, uniqueness critical |
| Entitlements | Billing lifecycle | invoice number, subscription ID, status, tenant, payment IDs | Good baseline, external ID uniqueness critical |
| Entitlements | Quota counters | tenant/resource/pool fields | Good baseline, concurrency needs verification |
| Entitlements | Plans and promotions | tenant/name, plan/feature, code/currency/cycle | Good baseline, uniqueness critical |
| Entitlements | Stripe/connect | tenant, Stripe account, payment intent, gateway IDs | Good baseline, reconciliation required |
| Compliance | Regulation and purpose | code, regulation/key | Good baseline |
| Compliance | Consent | tenant/subject/purpose | Good baseline |
| Compliance | DSR | tenant, status, regulation | Missing composite SLA/index proof |
| Compliance | Retention | tenant, regulation, policy execution | Needs time-window query coverage proof |
| Marketplace | Catalog | listing slug/key/status/category | Good baseline in snapshots/configs |
| Marketplace | Reviews | listing, user/tenant, rating/status | Needs query-path verification |
| Marketplace | Purchases/payouts | tenant/listing/developer/status/date | Financial reconciliation requires coverage proof |
| Plugins | Definition/version | key, status, tier, definition/version | Good baseline |
| Plugins | Installation | `(TenantId, PluginDefinitionId)`, status | Good baseline |
| Plugins | Data/API/webhooks/logs | key hash, installation namespace key, event type, executed date | Good baseline with retention needs |

# 19. Query-to-Index Traceability Matrix

## Table F. Query-to-Index Matrix

| Query family | Typical predicates | Supporting index family | Coverage |
|---|---|---|---|
| Identity login | email/user name, tenant, active flags | Auth lookup indexes | Requires security uniqueness confirmation |
| Identity RBAC | admin/role/permission/menu joins | RBAC join indexes | Covered by configuration/snapshot families |
| Identity webhook retry | status, next attempt, subscription | Webhook delivery index family | Needs exact composite verification |
| Entitlements active subscription | tenant, type, status, trial/grace dates | Tenant subscription status indexes | Good baseline |
| Entitlements invoice lookup | tenant, invoice number, status, external invoice ID | Invoice indexes | Good baseline |
| Entitlements payment reconciliation | tenant, status, gateway transaction/payment intent IDs | Payment transaction indexes | Good baseline |
| Entitlements quota resolution | tenant, resource type, pool root, deleted flag | Quota counter indexes | Good baseline |
| Compliance current consent | tenant, subject, purpose | Consent snapshot unique index | Covered |
| Compliance consent history | tenant, subject, purpose/date | Consent record tenant/subject plus purpose | Date coverage requires verification |
| Compliance DSR queue | tenant, status, due date/created date | Status and tenant indexes | Composite SLA index not confirmed |
| Compliance retention enforcement | tenant, enabled, next run/date | Tenant/policy indexes | Time-window index not confirmed |
| Marketplace catalog search | status, category, slug, visibility | Listing/category indexes | Needs query-plan verification |
| Marketplace purchase history | tenant/buyer, listing, status, created date | Purchase indexes | Financial date composite needs verification |
| Marketplace payout batch | developer, status, period/date | Payout indexes | Batch window index needs verification |
| Plugins installation lookup | tenant, plugin definition, status | Installation unique and status indexes | Covered |
| Plugins API key auth | key hash | Unique key hash index | Covered |
| Plugins execution logs | installation, executed at, tenant | Execution log indexes | Covered |
| Core outbox processing | processed flag/date, occurred/enqueued date | Outbox lifecycle indexes | Raw SQL initializer parity required |

# 20. Unique-Constraint Audit

| Area | Unique constraint family | Status | Risk |
|---|---|---|---|
| Plugins | `PluginDefinition.Key` | Observed | Good |
| Plugins | `PluginVersion(PluginDefinitionId, Version)` | Observed | Good |
| Plugins | `PluginInstallation(TenantId, PluginDefinitionId)` | Observed | Good |
| Plugins | `PluginPermissionGrant(PluginInstallationId, Permission)` | Observed | Good |
| Plugins | `PluginDataStore(PluginInstallationId, Namespace, Key)` | Observed | Good |
| Plugins | `PluginApiKey.KeyHash` | Observed | Security-critical |
| Compliance | `RegulationProfile.Code` | Observed | Good |
| Compliance | `ConsentPurpose(RegulationProfileId, Key)` | Observed | Good |
| Compliance | `ConsentSnapshot(TenantId, SubjectId, PurposeId)` | Observed | Good |
| Compliance | `DsrModuleExecution(DataSubjectRequestId, ModuleName)` | Observed | Good |
| Compliance | `DataInventoryItem(TenantId, ModuleName, EntityName, FieldName)` | Observed | Rename drift risk |
| Entitlements | Edition/feature/plan/promotion/external billing keys | Observed in snapshots/configs | Needs provider parity tests |
| Identity | Auth, RBAC, webhooks, passkeys, OAuth, notification preferences | Observed in snapshots/configs | Needs security uniqueness audit |
| Marketplace | Listing/category/purchase/review/payout uniqueness families | Observed in snapshots/configs | Needs financial duplication audit |

# 21. Multi-Tenancy Isolation Audit

Key static evidence:

- `BaseDbContext` defines a tenant-filter helper.
- `IdentityDbContext` calls `ApplyTenantFilters(modelBuilder)`.
- `EntitlementsDbContext`, `ComplianceDbContext`, `MarketplaceDbContext`, and `PluginsDbContext` do not show the same call.
- Tenant-scoped entities exist in all four non-Identity modules.

Impact:

The architecture relies on every repository, specification, handler, and background job to remember tenant predicates. That is a fragile security boundary. A single missing predicate, `IgnoreQueryFilters()` path, bulk operation, or background job can become a tenant leak or cross-tenant mutation.

Audit verdict:

P0 until proven otherwise with code changes and tests.

# 22. Single Mode vs Multi Mode Compatibility

| Concern | Single mode | Multi mode | Finding |
|---|---|---|---|
| Physical joins to Identity | Possible if tables share DB | Not possible | Code must not require cross-module FKs |
| Tenant validation | Could use direct query | Requires resolver/service/event | Needs explicit contract |
| Outbox/inbox | Shared table possible | Per-module or shared infrastructure decision required | Ownership ambiguous |
| Migrations | All module schemas in one catalog | Independent module catalogs | Provider parity must be verified separately |
| Transactions | Cross-module transaction possible in-process | Distributed transaction should be avoided | Eventual consistency contract needed |

# 23. SQL Server Compatibility

SQL Server has provider-specific DbContexts, migrations, and snapshots for all reviewed modules. It appears to be the default provider. Static evidence confirms model coverage, but not that deployed schema matches snapshots.

SQL Server-specific risks:

- Raw SQL initializer paths must match final snapshot schema.
- Filtered index support can hide parity gaps if PostgreSQL or Oracle snapshots differ.
- Financial and auth unique indexes should be verified against collation/case-sensitivity expectations.

# 24. PostgreSQL Compatibility

PostgreSQL has provider-specific DbContexts, migrations, and snapshots for all reviewed modules.

PostgreSQL-specific risks:

- Identifier casing and quoted names can drift from SQL Server conventions.
- JSON/text column behavior may differ from SQL Server.
- Case-insensitive auth uniqueness requires explicit collation or normalized-key strategy.

# 25. Oracle Compatibility

Oracle has provider-specific DbContexts, migrations, and snapshots for all reviewed modules.

Oracle-specific risks:

- The Core DbContext comment says global soft-delete filters were removed because of Oracle provider issues, making Oracle compatibility a direct driver of security/lifecycle behavior.
- Identifier length and index-name length must be verified against generated migration names.
- Large text and boolean mapping parity needs provider tests.

# 26. Migration and Snapshot Drift

## Table G. Provider Parity Matrix

| Module | SqlServer snapshot | PostgreSQL snapshot | Oracle snapshot | Relationship parity | Index parity | Runtime status |
|---|---|---|---|---|---|---|
| Identity | Present | Present | Present | Structurally present | Structurally present | Requires runtime verification |
| Entitlements | Present | Present | Present | Structurally present | Structurally present | Requires runtime verification |
| Compliance | Present | Present | Present | Structurally present | Structurally present | Requires runtime verification |
| Marketplace | Present | Present | Present | Structurally present | Structurally present | Requires runtime verification |
| Plugins | Present | Present | Present | Structurally present | Structurally present | Requires runtime verification |
| Core outbox/inbox | Inherited through module models | Inherited through module models | Inherited through module models | Ownership ambiguous | Raw SQL parity required | Requires runtime verification |

| Module | SqlServer migrations | PostgreSQL migrations | Oracle migrations | Snapshot parity status |
|---|---|---|---|---|
| Identity | Present | Present | Present | Requires provider diff tooling |
| Entitlements | Present | Present | Present | Requires provider diff tooling |
| Compliance | Present | Present | Present | Requires provider diff tooling |
| Marketplace | Present | Present | Present | Requires provider diff tooling |
| Plugins | Present | Present | Present | Requires provider diff tooling |

Confirmed drift risk:

- Multiple provider migration histories exist and may not evolve identically unless CI verifies provider-specific model snapshots and generated SQL.
- Marketplace contains explicit audit-fix migrations for purchase uniqueness across providers, which is good evidence of parity work but also proof that drift can happen.
- Plugin migrations include later health-check fields for SQL Server and corresponding initial snapshots for other providers; exact parity requires generated SQL diff.

# 27. Transaction and Consistency Audit

| Path | Static observation | Risk |
|---|---|---|
| Same-module writes | Repository plus unit-of-work pattern is expected | Good if consistently used |
| Cross-module writes | Logical references and event/outbox patterns appear necessary | Requires explicit eventual-consistency contract |
| Billing/payment writes | Entitlements owns invoices/payments; Marketplace may initiate purchase paths | Financial double-write risk |
| DSR/retention writes | Compliance touches module inventory and subject data logically | Cross-module consistency risk |
| Plugin install/uninstall | Plugins owns installation state; other modules may react | Requires outbox/inbox idempotency |
| Bulk update/delete | Multiple `ExecuteUpdateAsync` / `ExecuteDeleteAsync` sites | Must include tenant predicates and audit/lifecycle guarantees |

# 28. Delete/Restore/Purge Integrity

Soft-delete evidence is mixed:

- The repo rules say entities use soft delete and global filters should exclude deleted records.
- `BaseDbContext` contains a note that global soft-delete filters were removed because of Oracle provider issues.
- Repositories and recycle-bin paths use `IgnoreQueryFilters()` and bulk operations in multiple places.
- Background soft-delete cleanup jobs exist.

Audit verdict:

Soft delete is not a single enforced invariant. It is a layered convention spread across repositories, jobs, and docs. That is P2 architecture drift and can become P0 if paired with tenant-filter gaps.

# 29. Background-Job Tenant Safety

| Module | Job families observed | Tenant risk |
|---|---|---|
| Core | Outbox processor, outbox cleanup, email processing, soft-delete cleanup base | Cross-module message ownership and purge safety |
| Identity | Soft-delete cleanup, auth session cleanup, guardian-related jobs | Security-sensitive tenant/admin cleanup |
| Entitlements | Subscription reconciliation, trials, quotas, invoices, dunning, commissions, analytics | Financial tenant isolation and external gateway idempotency |
| Compliance | Retention enforcement, DSR export cleanup, consent/data inventory/report jobs | Data-rights and cross-module subject safety |
| Marketplace | Submission reminders, payout batch, install aggregation, cleanup | Financial and tenant ownership safety |
| Plugins | Key rotation, execution cleanup, webhook dispatch/cleanup | Tenant isolation and credential lifecycle |

Job rule:

Every tenant-scoped job query must either prove a tenant predicate exists or intentionally operate as a system-wide job with tenant-partitioned inner processing and idempotency. Static inspection found the need for this rule; it did not prove every job satisfies it.

# 30. Raw SQL and Cross-Database Object Audit

| Location | Raw SQL family | Risk |
|---|---|---|
| `Core.Infrastructure/Outbox/OutboxTableInitializer.cs` | Outbox/inbox table and index initialization | Provider parity and ownership ambiguity |
| `Identity.Infrastructure/Persistence/Seeding/GuardianTriggerSeeder.cs` | Provider-specific guardian trigger/SQL setup | Provider parity, deploy repeatability |
| `Identity.Infrastructure/Persistence/Repositories/TenantRepository.cs` | Tenant hierarchy/raw query paths | Tenant hierarchy correctness and provider parity |

Raw SQL rule:

Every raw SQL path should have a provider matrix, idempotency guarantee, migration/snapshot relationship, and test coverage that does not require a production database.

# 31. CLI and Scaffolding Audit

| Template area | Evidence | Risk |
|---|---|---|
| Backend feature entity configuration template | `tools/scripe-cli/templates/backend/feature/FeatureEntityConfig.cs.hbs` | Existing user-modified baseline; audit read only |
| Backend module entity configuration template | `tools/scripe-cli/templates/backend/module/EntityConfig.cs.hbs` | Existing user-modified baseline; audit read only |
| FK generation | Templates generate EF configuration patterns | Needs tenant-paired FK/index policy for tenant-scoped entities |
| Index generation | Templates generate indexes from feature metadata | Needs query-to-index template rules |
| Multi-provider migrations | CLI supports provider-specific migration workflows | Needs generated parity tests |

The CLI can either amplify or eliminate future drift. It should encode tenant, soft-delete, logical-reference, and provider-parity rules once P0/P1 policies are settled.

# 32. Architecture-Check Gap Analysis

Architecture checks should add rules for:

- Every tenant-scoped module DbContext must call the tenant-filter helper or explicitly declare a safe exemption.
- Every tenant-scoped repository/specification query must include tenant predicates unless it is system-owned and documented.
- Every `IgnoreQueryFilters()` call must be paired with tenant and lifecycle guards.
- Every `ExecuteUpdateAsync` and `ExecuteDeleteAsync` call must include tenant and soft-delete constraints unless system-owned and documented.
- Every cross-module `TenantId`, `UserId`, `AdminId`, `RoleId`, `ModuleName`, or external gateway ID must be classified as physical FK, logical reference, or external reference.
- Every raw SQL path must declare provider coverage.
- Every provider snapshot must be compared in CI for relationship/index parity.

# 33. Test-Coverage Gap Analysis

| Test family | Current static status | Needed coverage |
|---|---|---|
| Tenant isolation | Not proven across non-Identity modules | Cross-tenant read/write denial tests |
| Soft delete | Not proven consistently | Deleted rows excluded from reads, restore/purge behavior |
| Provider parity | Not proven | Snapshot/model diff for SqlServer/PostgreSQL/Oracle |
| Logical references | Not proven | Orphan detection and reconciliation tests |
| Background jobs | Not proven | Tenant-partitioned job execution tests |
| Raw SQL | Not proven | Provider-specific idempotency tests |
| Financial integrity | Not proven | Duplicate purchase/payment/payout prevention |
| Compliance integrity | Not proven | DSR/consent/retention traceability |

# 34. Documentation vs Implementation Drift

| Topic | Documentation claim | Implementation evidence | Drift |
|---|---|---|---|
| Soft delete | Global query filters exclude deleted entities | BaseDbContext comment says global soft-delete filters removed due Oracle issues | Confirmed |
| Tenant filtering | Always filter by TenantId | Only Identity DbContext calls tenant filter helper | Confirmed architecture gap |
| Multi database | Modules can run in separate databases | Cross-module logical GUIDs are common | Needs explicit logical-reference contract |
| Provider parity | Three providers supported | Provider contexts/migrations exist | Runtime parity not proven |
| Docs location | Technical docs live in frontend docs portal | This requested audit is standalone markdown | Explicit narrow exception |

# 35. Prioritized Findings

## Table H. Finding Summary

| ID | Severity | Finding | Confidence | Primary owner |
|---|---|---|---|---|
| DB-AUD-P0-001 | P0 | Missing DbContext-level tenant filters in non-Identity tenant-scoped modules | High | Backend architecture |
| DB-AUD-P1-001 | P1 | Logical cross-module references lack a uniform integrity/reconciliation contract | High | Backend architecture |
| DB-AUD-P1-002 | P1 | Single-mode and multi-mode database semantics are not proven equivalent | Medium | Backend architecture |
| DB-AUD-P1-003 | P1 | Core outbox/inbox ownership and migration responsibility are ambiguous | Medium | Core infrastructure |
| DB-AUD-P2-001 | P2 | Soft-delete behavior drifts between docs, BaseDbContext, repositories, and jobs | High | Backend architecture |
| DB-AUD-P2-002 | P2 | Raw SQL paths lack an explicit provider parity contract | Medium | Core/Identity infrastructure |
| DB-AUD-P2-003 | P2 | Query-to-index coverage needs automated traceability | Medium | Module owners |
| DB-AUD-P2-004 | P2 | Bulk update/delete and filter-bypass sites need guardrails | High | Module owners |
| DB-AUD-P3-001 | P3 | CLI templates do not yet encode database safety policy | Medium | CLI owners |
| DB-AUD-P3-002 | P3 | Architecture checks do not enforce database safety invariants | Medium | Platform owners |
| DB-AUD-P4-001 | P4 | Database documentation should align with implemented soft-delete and tenant behavior | High | Documentation owners |

# 36. P0 Findings

## DB-AUD-P0-001: Non-Identity tenant-scoped DbContexts do not apply global tenant filters

Evidence:

- `IdentityDbContext` calls `ApplyTenantFilters(modelBuilder)`.
- `EntitlementsDbContext`, `ComplianceDbContext`, `MarketplaceDbContext`, and `PluginsDbContext` do not show equivalent calls.
- Tenant-scoped entities exist in all four modules.

Impact:

A tenant predicate omission in any repository, specification, handler, or background job can expose or mutate another tenant's data.

Recommendation:

Establish one mandatory tenant-safety mechanism for all tenant-scoped modules. Prefer a centrally enforced DbContext-level filter with audited system-job escape hatches, or a proven equivalent rule enforced by analyzers and tests.

# 37. P1 Findings

## DB-AUD-P1-001: Cross-module logical references lack a uniform contract

Tenant, user, admin, role, module, subject, and external payment identifiers appear in modules that do not own the target table. This is correct for multi-database support, but it must be formalized.

Required contract:

- Reference type: physical FK, logical local reference, cross-module logical reference, or external reference.
- Validation point: command, resolver, background reconciliation, or eventual event.
- Orphan policy: block, soft orphan, reconcile, archive, or purge.
- Index policy: tenant first, owner second, status/date where queryable.

## DB-AUD-P1-002: Single-mode and multi-mode semantics are not proven equivalent

Single mode can mask cross-module coupling. Multi mode removes physical joins and cross-module transactions. The current static evidence does not prove all code paths remain correct when module databases split.

## DB-AUD-P1-003: Outbox/inbox ownership is ambiguous

`BaseDbContext` maps `OutboxMessages` and `InboxMessages`, and all module DbContexts inherit them. Identity appears to include these tables in migrations while other modules exclude them. This can be valid, but the ownership rule must be explicit and provider-tested.

# 38. P2 Findings

## DB-AUD-P2-001: Soft-delete behavior is inconsistent as an invariant

The code comment in BaseDbContext says global soft-delete filters were removed due Oracle provider issues, while repository rules and docs describe global soft-delete behavior. Repository-level discipline is not enough for a safety invariant without static checks and tests.

## DB-AUD-P2-002: Raw SQL lacks an explicit parity contract

Outbox initialization, guardian trigger seeding, and tenant repository raw SQL paths should each have provider-specific tests and deployment idempotency checks.

## DB-AUD-P2-003: Query-to-index traceability is manual

Important query families have indexes, but the repo lacks a generated matrix tying queries to final provider snapshots.

## DB-AUD-P2-004: Bulk operations and filter bypasses need guardrails

`IgnoreQueryFilters()`, `ExecuteUpdateAsync`, and `ExecuteDeleteAsync` appear in multiple infrastructure paths. These should be statically guarded and reviewed with tenant and lifecycle predicates.

# 39. P3 Findings

## DB-AUD-P3-001: CLI templates should encode database safety

New modules and features should be generated with tenant filter calls, tenant-paired composite indexes, logical-reference classification, soft-delete policy, and provider-parity tests by default.

## DB-AUD-P3-002: Architecture checks should enforce database policy

The architecture checker should flag missing tenant filters, unsafe bulk operations, raw SQL without provider matrices, and unclassified logical references.

# 40. P4 Findings

## DB-AUD-P4-001: Documentation should be corrected after implementation

After remediation, docs should say exactly where tenant filtering and soft delete are enforced and what exceptions exist.

# 41. Root-Cause Analysis

The root cause is policy split across too many places:

- Module ownership is implemented through DbContexts and migrations.
- Tenant isolation is partly DbContext-based and partly repository-based.
- Soft delete is documented as global but implemented with provider-specific compromises.
- Cross-module references are necessary for multi-database support but are not classified.
- Provider parity exists structurally but lacks automated equivalence checks.
- CLI templates generate useful boilerplate but do not yet enforce database safety rules.

# 42. Target Architecture

Target state:

```mermaid
flowchart TD
    Policy["Database Safety Policy"] --> Generator["CLI Templates"]
    Policy --> ArchCheck["Architecture Checks"]
    Policy --> Tests["Provider and Tenant Tests"]
    Generator --> Modules["Module EF Models"]
    ArchCheck --> Modules
    Tests --> Snapshots["Provider Snapshots"]
    Modules --> Runtime["Runtime DbContexts"]
    Runtime --> Tenant["Tenant Filter Enforcement"]
    Runtime --> Lifecycle["Soft Delete Enforcement"]
    Runtime --> References["Logical Reference Contracts"]
```

Every persistent relationship should be classified, indexed, provider-tested, tenant-safe, lifecycle-safe, and generated by default.

# 43. Recommended Relationship Rules

- Physical FKs are allowed only within the same module database boundary.
- Cross-module references must be logical and explicitly named.
- Every relationship must declare delete behavior.
- Every tenant-owned child relationship must carry tenant context or be reachable only through a tenant-filtered parent.
- Every many-to-many join must have a unique composite index.
- Every financial/security relationship must prefer restrict/no-action over cascade unless lifecycle requirements prove otherwise.

# 44. Recommended Index Rules

- Tenant-scoped operational indexes should generally start with `TenantId`.
- Status queue indexes should include status and next actionable timestamp.
- External gateway IDs should be unique or explicitly non-unique with reason.
- Join tables should have a unique pair and reverse lookup support where queries need it.
- Soft-delete flags should be included only where query plans prove benefit; otherwise filtered/partial alternatives should be provider-specific.
- Provider snapshots must prove equivalent uniqueness semantics.

# 45. Recommended Logical-Reference Rules

- Use typed value objects or named columns for logical references where possible.
- Add command-time existence checks for user-driven writes.
- Add reconciliation jobs for external or eventual references.
- Store enough denormalized display data for audit history if the target can disappear.
- Define orphan behavior per reference.
- Avoid physical FKs across module database boundaries.

# 46. Recommended Tenant-Safety Rules

- Every tenant-scoped DbContext must call the tenant-filter helper or document a safe exemption.
- Every tenant-scoped query must include tenant criteria or run through a global tenant filter.
- Every system-wide job must process tenant partitions explicitly.
- Every bulk operation must prove tenant predicates.
- Every `IgnoreQueryFilters()` call must include a reason, tenant guard, and test.
- Every controller/handler path must derive tenant from trusted context, not client input alone.

# 47. Recommended Eventual-Consistency Rules

- Cross-module writes must publish outbox events.
- Consumers must be idempotent through inbox deduplication.
- Financial and compliance events must carry tenant, aggregate ID, event type, and schema version.
- Replay must be safe.
- Reconciliation jobs must identify missing or failed handoffs.
- Event contracts must be versioned and documented.

# 48. Recommended Migration Rules

- Never hand-edit migrations unless explicitly approved by a migration policy.
- Generate migrations per provider.
- Diff final provider snapshots for expected relationship/index parity.
- Include raw SQL in migration ownership decisions.
- Include rollback notes for every destructive or uniqueness-enforcing migration.
- Redact secrets from generated SQL artifacts and logs.

# 49. Implementation Roadmap

## Table I. Remediation Matrix

| Phase | Priority | Work | Success signal |
|---:|---|---|---|
| 0 | P0 | Freeze database remediation scope and assign owners | Owners named for Core and each module |
| 1 | P0 | Enforce tenant filters or equivalent in non-Identity modules | Cross-tenant tests fail before fix and pass after |
| 2 | P1 | Classify every cross-module logical reference | Reference registry merged |
| 3 | P1 | Decide outbox/inbox ownership in single and multi mode | ADR and provider migrations verified |
| 4 | P2 | Normalize soft-delete policy | Docs, code, tests agree |
| 5 | P2 | Add raw SQL provider parity tests | SqlServer/PostgreSQL/Oracle paths pass |
| 6 | P2 | Generate query-to-index matrix | CI artifact generated |
| 7 | P3 | Update CLI templates | New generated module passes safety checks |
| 8 | P3 | Add architecture-check rules | Unsafe patterns fail CI |
| 9 | P3 | Add reconciliation jobs/monitors | Orphan reports available |
| 10 | P4 | Update docs portal | Implementation and docs align |

# 50. Exact File-Level Change Plan

No changes were made as part of this audit. Future remediation likely touches:

| Area | Likely files |
|---|---|
| Tenant filters | `*DbContext.cs`, `BaseDbContext.cs`, tenant context abstractions |
| Repository safety | `Persistence/Repositories/*`, `Domain/Specifications/*` |
| Bulk operation guards | Files containing `IgnoreQueryFilters`, `ExecuteUpdateAsync`, `ExecuteDeleteAsync` |
| Outbox/inbox ownership | `BaseDbContext.cs`, `OutboxTableInitializer.cs`, provider migrations/snapshots |
| Raw SQL parity | `OutboxTableInitializer.cs`, `GuardianTriggerSeeder.cs`, `TenantRepository.cs` |
| CLI templates | `tools/scripe-cli/templates/backend/...` |
| Architecture checks | CLI/studio architecture-check implementation files |
| Tests | Backend module test projects and provider integration tests |
| Docs | Frontend docs portal source files, not legacy generated markdown |

# 51. Migration Plan

Future migration work should be phased:

1. Add tests that capture current provider snapshots.
2. Introduce tenant-filter changes without schema migration where possible.
3. Add missing composite indexes per provider.
4. Backfill or clean orphaned logical references before adding uniqueness constraints.
5. Apply financial/security uniqueness constraints with duplicate-detection scripts.
6. Verify rollback for every new unique index or delete behavior change.

# 52. Testing Plan

Required tests:

- Cross-tenant read isolation per module.
- Cross-tenant write/update/delete isolation per module.
- `IgnoreQueryFilters()` guard tests.
- Bulk update/delete tenant predicate tests.
- Provider model parity tests.
- Raw SQL idempotency tests per provider.
- Outbox/inbox idempotency and replay tests.
- Billing duplicate prevention tests.
- Compliance DSR/retention traceability tests.
- CLI generated-module safety tests.

# 53. Rollout Plan

Recommended rollout:

1. Ship architecture checks in warning mode.
2. Add tests that expose current gaps.
3. Remediate P0 tenant isolation.
4. Enable architecture checks in blocking mode for new code.
5. Remediate P1 logical references and outbox ownership.
6. Add provider parity checks to CI.
7. Deploy provider-specific schema changes with backup and rollback plans.

# 54. Rollback Plan

Rollback principles:

- Tenant-filter changes should be feature-flagged only if the flag cannot weaken production isolation.
- Index migrations should include provider-specific rollback SQL.
- Unique constraints require preflight duplicate reports before deployment.
- Raw SQL changes require idempotent create/drop behavior.
- Outbox/inbox ownership changes require replay-safe migration and message retention.

# 55. Observability and Reconciliation Plan

Add monitors for:

- Cross-tenant query anomalies.
- Orphaned logical references by module.
- Outbox backlog and retry count.
- Inbox duplicate/replay count.
- DSR queue SLA.
- Retention execution failures.
- Payment reconciliation mismatches.
- Plugin execution failures by tenant.
- Marketplace payout inconsistencies.

# 56. ADRs That Should Be Created

- ADR: Tenant isolation enforcement strategy.
- ADR: Soft-delete enforcement and Oracle compatibility.
- ADR: Cross-module logical reference contract.
- ADR: Outbox/inbox ownership in single and multi database modes.
- ADR: Provider parity verification policy.
- ADR: Raw SQL policy.
- ADR: CLI generation safety policy.

# 57. Risks of Doing Nothing

- Tenant data leak through an unguarded query or background job.
- Cross-tenant mutation through bulk update/delete.
- Orphaned billing, marketplace, plugin, or compliance records.
- Provider-specific production failure during migration or raw SQL setup.
- Duplicate financial records if uniqueness gaps exist.
- Soft-deleted records appearing in read paths.
- Future generated modules repeating the same safety gaps.

# 58. Open Questions

- Should all tenant-scoped modules use DbContext-level tenant filters, or should the project standardize on repository/specification filters with static enforcement?
- Who owns outbox/inbox tables in multi-database mode?
- Are subject IDs in Compliance always Identity users/admins, or can they be external data subjects?
- What is the official orphan policy for tenant/user references after tenant deletion or anonymization?
- Which provider is production-primary today?
- Should financial external IDs be globally unique or tenant-scoped unique?
- Should docs continue to export legacy markdown after the docs-portal migration?

# 59. Coverage Limitations

- Runtime EF model inspection was not performed.
- Actual databases were not queried.
- Migration SQL was not generated.
- No provider container or database instance was started.
- No source code was changed to add temporary instrumentation.
- Query-plan analysis was not performed.
- The worktree was dirty before this audit, so baseline attribution relies on pre/post file-name comparison.
- Some index families are classified from final model snapshots and configuration files rather than enumerating every duplicate migration-designer occurrence.

# 60. Final Go/No-Go Recommendation

No-Go for declaring the current persistence architecture production-hardened.

Go for continuing development with a remediation program, provided P0 tenant isolation work is prioritized before new tenant-scoped features are added.

# 61. Appendices

## Appendix A: Static Inspection Commands Used

Safe command families used:

- `rg`
- `Get-ChildItem`
- `Get-Content`
- `git status --short`
- `git diff`

Unsafe command families intentionally not used:

- Database clients.
- Migration generation.
- Database update/seed/reset commands.
- Formatting commands.
- Build commands that could generate artifacts.
- Commit or PR commands.

## Appendix B: Mermaid Relationship View

```mermaid
erDiagram
    TENANT ||--o{ IDENTITY_RECORD : owns
    TENANT ||--o{ ENTITLEMENTS_RECORD : logical_owner
    TENANT ||--o{ COMPLIANCE_RECORD : logical_owner
    TENANT ||--o{ MARKETPLACE_RECORD : logical_owner
    TENANT ||--o{ PLUGIN_RECORD : logical_owner
    EDITION ||--o{ EDITION_FEATURE : contains
    FEATURE ||--o{ EDITION_FEATURE : enabled_by
    INVOICE ||--o{ INVOICE_LINE_ITEM : contains
    APP_LISTING ||--o{ APP_REVIEW : receives
    APP_LISTING ||--o{ APP_PURCHASE : purchased_as
    PLUGIN_DEFINITION ||--o{ PLUGIN_VERSION : versions
    PLUGIN_INSTALLATION ||--o{ PLUGIN_EXECUTION_LOG : produces
    DATA_SUBJECT_REQUEST ||--o{ DSR_STATUS_HISTORY : tracks
```

# 62. Full Evidence Ledger

| Evidence ID | File or search target | Evidence summary |
|---|---|---|
| E-001 | `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs` | Base DbContext maps `OutboxMessage` and `InboxMessage`, defines tenant-filter helper, and contains soft-delete/global-filter comments. |
| E-002 | `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/IdentityDbContext.cs` | Identity DbContext declares 40 DbSets and calls tenant filter helper. |
| E-003 | `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs` | Entitlements DbContext declares 32 DbSets and does not show tenant filter call in static inspection. |
| E-004 | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/ComplianceDbContext.cs` | Compliance DbContext declares 11 DbSets and does not show tenant filter call in static inspection. |
| E-005 | `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Infrastructure/Persistence/MarketplaceDbContext.cs` | Marketplace DbContext declares 13 DbSets and does not show tenant filter call in static inspection. |
| E-006 | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/PluginsDbContext.cs` | Plugins DbContext declares 8 DbSets and does not show tenant filter call in static inspection. |
| E-007 | `SCRIPE-Backend/src/Modules/*/*Infrastructure/Persistence/ProviderDbContexts.cs` | Provider-specific DbContexts exist for SqlServer, PostgreSQL, and Oracle across reviewed modules. |
| E-008 | `SCRIPE-Backend/src/Modules/*/*Infrastructure/Migrations/*/*ModelSnapshot.cs` | Provider-specific model snapshots exist across reviewed modules. |
| E-009 | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/EntityConfigurations/PluginInstallationConfiguration.cs` | Unique tenant/plugin installation index observed. |
| E-010 | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/EntityConfigurations/PluginDataStoreConfiguration.cs` | Unique installation/namespace/key index observed. |
| E-011 | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Persistence/EntityConfigurations/PluginApiKeyConfiguration.cs` | Unique key-hash index observed. |
| E-012 | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/Configurations/ConsentSnapshotConfiguration.cs` | Unique tenant/subject/purpose index observed. |
| E-013 | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/Configurations/DsrModuleExecutionConfiguration.cs` | Unique request/module execution index observed. |
| E-014 | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Persistence/Configurations/DataInventoryItemConfiguration.cs` | Unique tenant/module/entity/field inventory index observed. |
| E-015 | `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs` | Raw SQL initializes outbox/inbox structures. |
| E-016 | `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/GuardianTriggerSeeder.cs` | Raw SQL guardian trigger/seeding paths observed. |
| E-017 | `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/TenantRepository.cs` | Raw SQL tenant hierarchy paths observed. |
| E-018 | `rg IgnoreQueryFilters` across backend modules | Multiple filter-bypass sites observed. |
| E-019 | `rg ExecuteUpdateAsync` across backend modules | Multiple bulk update sites observed. |
| E-020 | `rg ExecuteDeleteAsync` across backend modules | Multiple bulk delete sites observed. |
| E-021 | `SCRIPE-Backend/src/Modules/*/*Infrastructure/DependencyInjection.cs` | Background jobs registered across Core and modules. |
| E-022 | `tools/scripe-cli/templates/backend/feature/FeatureEntityConfig.cs.hbs` | CLI template participates in generated EF configuration. |
| E-023 | `tools/scripe-cli/templates/backend/module/EntityConfig.cs.hbs` | CLI template participates in generated EF configuration. |
| E-024 | `AGENTS.md` | Repository rules describe soft-delete, tenancy, migrations, and docs workflow. |
| E-025 | `git status --short` | Worktree was dirty before audit artifact generation. |
| E-026 | `.git/refs/heads/main` | Commit SHA recorded without running mutating commands. |
| E-027 | `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Infrastructure/Migrations/*` | Marketplace provider migrations include purchase uniqueness audit-fix family. |
| E-028 | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/Migrations/*` | Plugins provider migrations and snapshots include plugin installation and health-check schema evolution. |
| E-029 | `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Migrations/*` | Entitlements provider migrations cover subscriptions, plans, invoices, payments, and analytics entities. |
| E-030 | `SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Migrations/*` | Compliance provider migrations cover consent, DSR, retention, inventory, and report entities. |
