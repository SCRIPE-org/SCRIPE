# SCRIPE Feature & Permission Catalog (`490` Permissions / `190` Features)

> **Single Source of Truth:** Reconciled directly from all `19` backend `*PermissionProvider*.cs` and `*FeatureProvider*.cs` providers, `PermissionDefinition.cs`, `PermissionCatalogCache.cs`, `PermissionFeatureCatalogIntegrityTests.cs`, and `EditionSeeder.cs` (`scripe-internal`).

## 1. Executive Totals & `scripe-internal` Partition

| Metric | Count | Breakdown / Invariant |
| --- | ---: | --- |
| Total Declared Permissions | **490** | `0` duplicates across `19` modules (`PermissionFeatureCatalogIntegrityTests`) |
| Total Declared Features | **190** | `0` duplicates across `19` modules (`FeatureDefinition.Key`) |
| `PlatformOnly` Permissions | **69** | `Entitlements` (`47`), `Identity` (`11`), `CustomFields` (`8`), `Marketplace` (`2`), `CRM` (`1`) — **always blocked for tenant contexts** |
| Tenant-Eligible Permissions | **421** | `490 - 69 = 421` (`!PlatformOnly`) |
| Active on `SCRIPE` (`scripe-internal`) | **389** | `366` across `16` active operational modules + `23` Tier-2 self-service `Entitlements` permissions |
| Disabled on `SCRIPE` (`scripe-internal`) | **32** | `Marketplace` (`18` tenant-eligible) + `Plugins` (`14` tenant-eligible) — all module toggles `false`/`0` |
| Multi-Feature (`RequiredAnyFeatures`) | **10** | `Marketplace` vendor portal vs platform review OR-semantics (`appsubmissions`, `developerprofiles`, `appreviews`) |
| Explicitly Global (`IsGloballyAvailable`) | **10** | `7` tenant self-service (`tenants.view_self`, `profile.*`, `identity_context.*`) + `3` unflagged `PlatformOnly` (`system.security.manage`, `signup_content.*`) |
| Literal-Unreferenced Classified | **56** | `100%` classified across `6` verified enforcement categories (`0` unclassified) |

## 2. Module-by-Module Breakdown

| Module | Features | Total Perms | Active (`scripe-internal`) | Disabled Module | `PlatformOnly` | Global | `RequiredAnyFeatures` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Analytics` | 3 | 1 | **1** | 0 | 0 | 0 | 0 |
| `CRM` | 8 | 46 | **45** | 0 | 1 | 0 | 0 |
| `CatalogPricing` | 3 | 12 | **12** | 0 | 0 | 0 | 0 |
| `Communication` | 7 | 10 | **10** | 0 | 0 | 0 | 0 |
| `Compliance` | 15 | 21 | **21** | 0 | 0 | 0 | 0 |
| `CustomFields` | 4 | 32 | **24** | 0 | 8 | 0 | 0 |
| `DataTransfer` | 4 | 5 | **5** | 0 | 0 | 0 | 0 |
| `Entitlements` | 25 | 70 | **23** | 0 | 47 | 2 | 0 |
| `Finance` | 2 | 7 | **7** | 0 | 0 | 0 | 0 |
| `Hrms` | 3 | 28 | **28** | 0 | 0 | 0 | 0 |
| `Identity` | 68 | 94 | **83** | 0 | 11 | 8 | 0 |
| `Integrations` | 6 | 12 | **12** | 0 | 0 | 0 | 0 |
| `Marketplace` | 6 | 20 | **0** | 18 | 2 | 0 | 10 |
| `Media` | 5 | 4 | **4** | 0 | 0 | 0 | 0 |
| `OrganizationCore` | 5 | 24 | **24** | 0 | 0 | 0 | 0 |
| `PartyKernel` | 4 | 37 | **37** | 0 | 0 | 0 | 0 |
| `Plugins` | 8 | 14 | **0** | 14 | 0 | 0 | 0 |
| `Venue` | 11 | 49 | **49** | 0 | 0 | 0 | 0 |
| `WorkManagement` | 3 | 4 | **4** | 0 | 0 | 0 | 0 |
| **TOTAL** | **190** | **490** | **389** | **32** | **69** | **10** | **10** |

## 3. Slice 1 Catalog Fixes & Entitlements Tier-1 vs Tier-2 Split

### 3.1 Broken `RequiredFeature` Fixes
| Permission Code | Broken Reference (Before) | Fixed Reference (After) | Verification Source |
| --- | --- | --- | --- |
| `compliance_regulations.manage` | `Compliance.Regulations.Enabled` (non-existent) | `Compliance.Enabled` | `CompliancePermissionProvider.cs:66` |
| `users.reset_password` | `Identity.Users.ResetPassword.Enabled` (non-existent) | `Identity.Users.Enabled` | `IdentityPermissionProvider.UserAndContextPermissions.cs:87` |

### 3.2 Explicitly Globally Available Permissions (`10` Allowlisted)
| Code | Module | Scope | Justification |
| --- | --- | --- | --- |
| `tenants.view_self` | `Identity` | Tenant Self-Service | Every authenticated tenant admin needs own tenant profile metadata |
| `profile.view`, `profile.update` | `Identity` | Tenant Self-Service | Authenticated self-owned profile endpoints (`AccountController`) |
| `identity_context.switch`, `scopes_view`, `scopes_manage`, `devices_manage` | `Identity` | Tenant Self-Service | Actor workspace/device/membership switching |
| `system.security.manage` | `Identity` | `PlatformOnly` Global | Host-only system security configuration |
| `signup_content.view`, `signup_content.manage` | `Entitlements` | `PlatformOnly` Global | Host-only signup editorial content |

### 3.3 Entitlements Tier-1 vs Tier-2 Split on `scripe-internal`
- **Tier-1 Platform Flags (`false` on `scripe-internal`, `47` `PlatformOnly` perms blocked):** `Entitlements.Enabled`, `Editions.Enabled`, `Features.Enabled`, `Bundles.Enabled`, `Subscriptions.Enabled`, `TenantOverrides.Enabled`, `Billing.Enabled`, `Billing.Export.Enabled`, `StripeConnect.Enabled`, `Commissions.Enabled`, `Analytics.Enabled`, `OnboardingEngine.Enabled`.
- **Tier-2 Tenant Self-Service Flags (`true` / `-1` on `scripe-internal`, `23` Active Tenant perms):** `Entitlements.TenantPlans.Enabled` (`12` perms: `tenant_plans.*`, `tenant_feature_definitions.*`, `tenant_plan_promotions.*`), `Entitlements.UserSubscriptions.Enabled` (`4` perms), `Entitlements.TenantStripeConnect.Enabled` (`2` perms), `Entitlements.TenantGateways.Enabled` (`5` perms).

## 4. Literal-Unreferenced Permission Classification (`56/56` Parity)

| Classification Category | Count | Permission Codes | Runtime / Architectural Rationale |
| --- | ---: | --- | --- |
| `UnimplementedOrDeferredApiSurface` | 14 | `catalog-pricing.apply-contract-rate.manage`, `catalog-pricing.retire-offering.manage`, `catalog-pricing.set-price-rule.manage`, `catalog-pricing.snapshot-price.manage`, `catalog-pricing.validate-eligibility.view`, `bundles.create`, `bundles.delete`, `bundles.update`, `bundles.view`, `bundles.view_details`, `menus.manage_links`, `plugins_data_store.manage`, `plugins_data_store.view`, `plugins_installed.configure` | Declared ahead of controllers (`CatalogPricing` advanced actions, `bundles.*`, `menus.manage_links`) or inside DI-deferred `Plugins` module (`PluginDataStoreController` is `[UserOnly]`). |
| `ConsolidatedIntoSiblingPermission` | 14 | `features.resolve`, `admins.bulk_activate`, `admins.bulk_deactivate`, `admins.bulk_delete`, `admins.view_details`, `roles.clone`, `security.manage_settings`, `system.impersonate`, `system.manage_settings`, `tenants.manage_quotas`, `tenants.manage_settings`, `users.assign_group`, `users.impersonate`, `users.reset_password` | Controller actions check the consolidated sibling permission (`admins.view`, `roles.create`, `tenants.update`, `features.view`, `admins.impersonate`, `user_groups.manage_members`). |
| `PolymorphicEntityBridge` | 12 | `crm.accounts.view`, `crm.activities.view`, `crm.contacts.view`, `crm.opportunities.view`, `compliance_data_inventory.update`, `compliance_dsr.update`, `compliance_retention.update`, `tenant_payment_gateways.update`, `appreviews.update`, `plugins_installed.update`, `availability-exceptions.update`, `reservations.update` | Resolved dynamically via `$"{res}.update"` (`CustomFields` / `UploadsController`) or `.view` (`MenuPermissionEvaluator` / `EntityReadAuthorizer` while CRM HTTP routes check `.read`). |
| `DataExchangeOrReservedActionVariant` | 11 | `commissions.export`, `invoices.export`, `stripe_connect.delete`, `user_subscriptions.delete`, `analytics.export`, `analytics.view_children`, `audit.export_pdf`, `audit.view_children`, `parties.audit`, `parties.export`, `parties.import` | Granular DataExchange / reserved action codes not directly bound to a route (`parties.{audit,import,export}` use `party-people.*`/`party-organizations.*`). |
| `MenuResourceConvention` | 3 | `analytics.view`, `themes.view`, `venue-reports.view` | `MenuPermissionEvaluator` resolves `$"{MenuItem.Resource}.view"` dynamically from DB menu rows. |
| `SelfServiceAdminOnlyEndpoint` | 2 | `profile.update`, `profile.view` | Self-owned authenticated `[AdminOnly]` endpoints in `AccountController`. |

## 5. Complete `490`-Permission Catalog Reference

> Machine-readable exports: [`feature_permission_catalog.json`](./feature_permission_catalog.json) & [`feature_permission_catalog.csv`](./feature_permission_catalog.csv).

| # | Module | Code | Resource | Feature Ownership (`RequiredFeature` / Any / Global) | `PlatformOnly` | `SCRIPE` Status | Enforcement / Runtime Anchor |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `Analytics` | `analytics-events.view` | `analytics-events` | `Analytics.Enabled` | no | **Active** | `src/Host/API/Controllers/Analytics/AnalyticsMetricsController.cs:43` |
| 2 | `CRM` | `crm.accounts.create` | `crm.accounts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/AccountsController.cs:100` |
| 3 | `CRM` | `crm.accounts.export` | `crm.accounts` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmAccountDataExchangeProvider.cs:138` |
| 4 | `CRM` | `crm.accounts.import` | `crm.accounts` | `CRM.DataImport` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/Services/PartyProvisioningPermissionPolicy.cs:30` |
| 5 | `CRM` | `crm.accounts.read` | `crm.accounts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/AccountsController.cs:46` |
| 6 | `CRM` | `crm.accounts.update` | `crm.accounts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/AccountsController.cs:132` |
| 7 | `CRM` | `crm.accounts.view` | `crm.accounts` | `CRM.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 8 | `CRM` | `crm.activities.create` | `crm.activities` | `CRM.Activities.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ActivitiesController.cs:76` |
| 9 | `CRM` | `crm.activities.export` | `crm.activities` | `CRM.Activities.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmActivityDataExchangeProvider.cs:145` |
| 10 | `CRM` | `crm.activities.followup` | `crm.activities` | `CRM.Activities.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ActivitiesController.cs:101` |
| 11 | `CRM` | `crm.activities.import` | `crm.activities` | `CRM.DataImport` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmActivityDataExchangeProvider.cs:144` |
| 12 | `CRM` | `crm.activities.read` | `crm.activities` | `CRM.Activities.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ActivitiesController.cs:44` |
| 13 | `CRM` | `crm.activities.view` | `crm.activities` | `CRM.Activities.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 14 | `CRM` | `crm.communications.send` | `crm.communications` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Application/Common/CrmGovernanceCatalog.Fields.cs:74` |
| 15 | `CRM` | `crm.contacts.create` | `crm.contacts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ContactsController.cs:80` |
| 16 | `CRM` | `crm.contacts.export` | `crm.contacts` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmContactDataExchangeProvider.cs:132` |
| 17 | `CRM` | `crm.contacts.import` | `crm.contacts` | `CRM.DataImport` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/Services/PartyProvisioningPermissionPolicy.cs:18` |
| 18 | `CRM` | `crm.contacts.read` | `crm.contacts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ContactsController.cs:42` |
| 19 | `CRM` | `crm.contacts.update` | `crm.contacts` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ContactsController.cs:113` |
| 20 | `CRM` | `crm.contacts.view` | `crm.contacts` | `CRM.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 21 | `CRM` | `crm.leads.create` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:73` |
| 22 | `CRM` | `crm.leads.export` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmLeadDataExchangeProvider.cs:227` |
| 23 | `CRM` | `crm.leads.import` | `crm.leads` | `CRM.DataImport` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmLeadDataExchangeProvider.cs:226` |
| 24 | `CRM` | `crm.leads.qualify` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:176` |
| 25 | `CRM` | `crm.leads.read` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:44` |
| 26 | `CRM` | `crm.leads.update` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:115` |
| 27 | `CRM` | `crm.leads.view` | `crm.leads` | `CRM.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Application/Queries/Menu/MenuPermissionEvaluator.cs:56` |
| 28 | `CRM` | `crm.opportunities.close` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/OpportunitiesController.cs:209` |
| 29 | `CRM` | `crm.opportunities.create` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:223` |
| 30 | `CRM` | `crm.opportunities.export` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmOpportunityDataExchangeProvider.cs:195` |
| 31 | `CRM` | `crm.opportunities.import` | `crm.opportunities` | `CRM.DataImport` | no | **Active** | `src/Modules/CRM/CRM.Infrastructure/DataExchange/CrmOpportunityDataExchangeProvider.cs:194` |
| 32 | `CRM` | `crm.opportunities.read` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/DealContactRolesController.cs:42` |
| 33 | `CRM` | `crm.opportunities.reopen` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/OpportunitiesController.cs:242` |
| 34 | `CRM` | `crm.opportunities.stage` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/OpportunitiesController.cs:169` |
| 35 | `CRM` | `crm.opportunities.stage.override` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Application/Common/CrmGovernanceCatalog.cs:100` |
| 36 | `CRM` | `crm.opportunities.update` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/DealContactRolesController.cs:53` |
| 37 | `CRM` | `crm.opportunities.view` | `crm.opportunities` | `CRM.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 38 | `CRM` | `crm.overview.read` | `crm.overview` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/SettingsController.cs:44` |
| 39 | `CRM` | `crm.pipelines.manage` | `crm.pipelines` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/PipelinesController.cs:52` |
| 40 | `CRM` | `crm.pipelines.read` | `crm.pipelines` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/PipelinesController.cs:41` |
| 41 | `CRM` | `crm.records.assign` | `crm.records` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/LeadsController.cs:154` |
| 42 | `CRM` | `crm.reports.export` | `crm.reports` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Application/Common/CrmGovernanceCatalog.Fields.cs:106` |
| 43 | `CRM` | `crm.reports.read` | `crm.reports` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/ReportsController.cs:38` |
| 44 | `CRM` | `crm.roles.manage_scoped` | `crm.roles` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Application/Common/CrmGovernanceCatalog.Fields.cs:94` |
| 45 | `CRM` | `crm.settings.manage` | `crm.settings` | `CRM.Enabled` | no | **Active** | `src/Host/API/Controllers/CRM/SettingsController.cs:82` |
| 46 | `CRM` | `crm.workflow_roles.manage` | `crm.workflow_roles` | `CRM.Enabled` | no | **Active** | `src/Modules/CRM/CRM.Application/Common/CrmGovernanceCatalog.Fields.cs:87` |
| 47 | `CRM` | `provider.sales.fulfillment.request` | `provider.sales.fulfillment` | `CRM.Enabled` | YES | **Blocked-PlatformOnly** | `src/Modules/CRM/CRM.Application/Commands/Opportunities/CloseOpportunityCommandHandler.cs:98` |
| 48 | `CatalogPricing` | `catalog-pricing.apply-contract-rate.manage` | `catalog-pricing.apply-contract-rate` | `CatalogPricing.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 49 | `CatalogPricing` | `catalog-pricing.apply-discount-tax.manage` | `catalog-pricing.apply-discount-tax` | `CatalogPricing.TaxesDiscounts.Enabled` | no | **Active** | `src/Host/API/Controllers/CatalogPricing/TaxCategoriesController.cs:31` |
| 50 | `CatalogPricing` | `catalog-pricing.calculate-quote.view` | `catalog-pricing.calculate-quote` | `CatalogPricing.Enabled` | no | **Active** | `src/Host/API/Controllers/CatalogPricing/PriceQuotesController.cs:26` |
| 51 | `CatalogPricing` | `catalog-pricing.create-catalog-item.manage` | `catalog-pricing.create-catalog-item` | `CatalogPricing.Enabled` | no | **Active** | `src/Modules/CatalogPricing/CatalogPricing.Application/Commands/ConfigureResourceRentalPriceCommandHandler.cs:42` |
| 52 | `CatalogPricing` | `catalog-pricing.create-price-book-version.manage` | `catalog-pricing.create-price-book-version` | `CatalogPricing.Enabled` | no | **Active** | `src/Host/API/Controllers/CatalogPricing/ResourceRentalPricingController.cs:43` |
| 53 | `CatalogPricing` | `catalog-pricing.override-price.manage` | `catalog-pricing.override-price` | `CatalogPricing.DynamicRules.Enabled` | no | **Active** | `src/Host/API/Controllers/CatalogPricing/PriceQuotesController.cs:61` |
| 54 | `CatalogPricing` | `catalog-pricing.publish-offering.manage` | `catalog-pricing.publish-offering` | `CatalogPricing.Enabled` | no | **Active** | `src/Modules/CatalogPricing/CatalogPricing.Application/Commands/ConfigureResourceRentalPriceCommandHandler.cs:43` |
| 55 | `CatalogPricing` | `catalog-pricing.retire-offering.manage` | `catalog-pricing.retire-offering` | `CatalogPricing.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 56 | `CatalogPricing` | `catalog-pricing.set-price-rule.manage` | `catalog-pricing.set-price-rule` | `CatalogPricing.DynamicRules.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 57 | `CatalogPricing` | `catalog-pricing.snapshot-price.manage` | `catalog-pricing.snapshot-price` | `CatalogPricing.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 58 | `CatalogPricing` | `catalog-pricing.validate-eligibility.view` | `catalog-pricing.validate-eligibility` | `CatalogPricing.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 59 | `CatalogPricing` | `catalog-pricing.view-commercials.view` | `catalog-pricing.view-commercials` | `CatalogPricing.Enabled` | no | **Active** | `src/Host/API/Controllers/CatalogPricing/ResourceRentalPricingController.cs:23` |
| 60 | `Communication` | `emails.create` | `emails` | `Communication.ManualEmails.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/EmailsController.cs:47` |
| 61 | `Communication` | `emails.view` | `emails` | `Communication.ManualEmails.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/EmailsController.cs:91` |
| 62 | `Communication` | `message-templates.create` | `message-templates` | `Communication.EmailTemplates.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/MessageTemplatesController.cs:101` |
| 63 | `Communication` | `message-templates.delete` | `message-templates` | `Communication.EmailTemplates.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/MessageTemplatesController.cs:145` |
| 64 | `Communication` | `message-templates.update` | `message-templates` | `Communication.EmailTemplates.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/MessageTemplatesController.cs:122` |
| 65 | `Communication` | `message-templates.view` | `message-templates` | `Communication.EmailTemplates.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/MessageTemplatesController.cs:53` |
| 66 | `Communication` | `notifications.create` | `notifications` | `Communication.Notifications.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/NotificationsController.cs:122` |
| 67 | `Communication` | `notifications.delete` | `notifications` | `Communication.Notifications.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/NotificationsController.cs:196` |
| 68 | `Communication` | `notifications.update` | `notifications` | `Communication.Notifications.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/NotificationsController.cs:167` |
| 69 | `Communication` | `notifications.view` | `notifications` | `Communication.Notifications.Enabled` | no | **Active** | `src/Host/API/Controllers/Communication/NotificationsController.cs:59` |
| 70 | `Compliance` | `compliance_consent.manage` | `compliance_consent` | `Compliance.ConsentManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceConsentController.cs:35` |
| 71 | `Compliance` | `compliance_consent.view` | `compliance_consent` | `Compliance.ConsentManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceConsentController.cs:86` |
| 72 | `Compliance` | `compliance_consent.view_analytics` | `compliance_consent` | `Compliance.ConsentManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceConsentController.cs:105` |
| 73 | `Compliance` | `compliance_dashboard.export` | `compliance_dashboard` | `Compliance.Reports.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDashboardController.cs:42` |
| 74 | `Compliance` | `compliance_dashboard.view` | `compliance_dashboard` | `Compliance.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDashboardController.cs:31` |
| 75 | `Compliance` | `compliance_data_inventory.manage` | `compliance_data_inventory` | `Compliance.DataInventory.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDataInventoryController.cs:62` |
| 76 | `Compliance` | `compliance_data_inventory.update` | `compliance_data_inventory` | `Compliance.DataInventory.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 77 | `Compliance` | `compliance_data_inventory.view` | `compliance_data_inventory` | `Compliance.DataInventory.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDataInventoryController.cs:40` |
| 78 | `Compliance` | `compliance_dsr.cancel` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:193` |
| 79 | `Compliance` | `compliance_dsr.create` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:57` |
| 80 | `Compliance` | `compliance_dsr.execute` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:158` |
| 81 | `Compliance` | `compliance_dsr.review` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:133` |
| 82 | `Compliance` | `compliance_dsr.update` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 83 | `Compliance` | `compliance_dsr.view` | `compliance_dsr` | `Compliance.Dsr.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:35` |
| 84 | `Compliance` | `compliance_regulations.manage` | `compliance_regulations` | `Compliance.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceRegulationsController.cs:55` |
| 85 | `Compliance` | `compliance_regulations.view` | `compliance_regulations` | `Compliance.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceRegulationsController.cs:33` |
| 86 | `Compliance` | `compliance_reports.generate` | `compliance_reports` | `Compliance.Reports.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceReportsController.cs:109` |
| 87 | `Compliance` | `compliance_reports.view` | `compliance_reports` | `Compliance.Reports.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceReportsController.cs:35` |
| 88 | `Compliance` | `compliance_retention.manage` | `compliance_retention` | `Compliance.Retention.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceRetentionController.cs:46` |
| 89 | `Compliance` | `compliance_retention.update` | `compliance_retention` | `Compliance.Retention.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 90 | `Compliance` | `compliance_retention.view` | `compliance_retention` | `Compliance.Retention.Enabled` | no | **Active** | `src/Host/API/Controllers/Compliance/ComplianceRetentionController.cs:35` |
| 91 | `CustomFields` | `custom-field-groups.create` | `custom-field-groups` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:349` |
| 92 | `CustomFields` | `custom-field-groups.delete` | `custom-field-groups` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldGroupsController.cs:124` |
| 93 | `CustomFields` | `custom-field-groups.reorder` | `custom-field-groups` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldGroupsController.cs:139` |
| 94 | `CustomFields` | `custom-field-groups.update` | `custom-field-groups` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldGroupsController.cs:97` |
| 95 | `CustomFields` | `custom-field-groups.view` | `custom-field-groups` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldGroupsController.cs:45` |
| 96 | `CustomFields` | `custom-field-option-sets.bind` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:231` |
| 97 | `CustomFields` | `custom-field-option-sets.create` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:90` |
| 98 | `CustomFields` | `custom-field-option-sets.delete` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:146` |
| 99 | `CustomFields` | `custom-field-option-sets.publish` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:206` |
| 100 | `CustomFields` | `custom-field-option-sets.update` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:120` |
| 101 | `CustomFields` | `custom-field-option-sets.view` | `custom-field-option-sets` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/OptionSetsController.cs:52` |
| 102 | `CustomFields` | `custom-field-visibility-rules.create` | `custom-field-visibility-rules` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldVisibilityRulesController.cs:80` |
| 103 | `CustomFields` | `custom-field-visibility-rules.delete` | `custom-field-visibility-rules` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldVisibilityRulesController.cs:134` |
| 104 | `CustomFields` | `custom-field-visibility-rules.update` | `custom-field-visibility-rules` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldVisibilityRulesController.cs:108` |
| 105 | `CustomFields` | `custom-field-visibility-rules.view` | `custom-field-visibility-rules` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/FieldVisibilityRulesController.cs:60` |
| 106 | `CustomFields` | `custom-fields.backfill` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:45` |
| 107 | `CustomFields` | `custom-fields.backfill-field-group-keys` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:186` |
| 108 | `CustomFields` | `custom-fields.backfill-values` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:63` |
| 109 | `CustomFields` | `custom-fields.create` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:93` |
| 110 | `CustomFields` | `custom-fields.delete` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:193` |
| 111 | `CustomFields` | `custom-fields.export` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:225` |
| 112 | `CustomFields` | `custom-fields.manage-keys` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/TenantEncryptionKeyController.cs:39` |
| 113 | `CustomFields` | `custom-fields.move-date-values` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:160` |
| 114 | `CustomFields` | `custom-fields.publish` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/FieldVersionsController.cs:104` |
| 115 | `CustomFields` | `custom-fields.reconcile-values` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:92` |
| 116 | `CustomFields` | `custom-fields.repair-twins` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:139` |
| 117 | `CustomFields` | `custom-fields.sweep-orphaned-twins` | `custom-fields` | `CustomFields.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs:118` |
| 118 | `CustomFields` | `custom-fields.update` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:142` |
| 119 | `CustomFields` | `custom-fields.view` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:41` |
| 120 | `CustomFields` | `custom-fields.view-history` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:416` |
| 121 | `CustomFields` | `custom-fields.view-sensitive` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldValuesController.cs:165` |
| 122 | `CustomFields` | `custom-fields.view-usage` | `custom-fields` | `CustomFields.Enabled` | no | **Active** | `src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:383` |
| 123 | `DataTransfer` | `datatransfer.jobs.manage` | `datatransfer.jobs` | `DataTransfer.Access` | no | **Active** | `src/Host/API/Controllers/DataTransfer/DataTransferController.cs:101` |
| 124 | `DataTransfer` | `datatransfer.jobs.view` | `datatransfer.jobs` | `DataTransfer.Access` | no | **Active** | `src/Host/API/Controllers/DataTransfer/DataTransferController.cs:30` |
| 125 | `DataTransfer` | `datatransfer.migrations.execute` | `datatransfer.migrations` | `DataTransfer.MultiSheetMigration` | no | **Active** | `src/Modules/DataTransfer/DataTransfer.Infrastructure/Services/DataExchangeOrchestrator.DescriptorsAndGates.cs:340` |
| 126 | `DataTransfer` | `datatransfer.presets.manage` | `datatransfer.presets` | `DataTransfer.Access` | no | **Active** | `src/Host/API/Controllers/DataTransfer/DataTransferController.cs:222` |
| 127 | `DataTransfer` | `datatransfer.presets.view` | `datatransfer.presets` | `DataTransfer.Access` | no | **Active** | `src/Host/API/Controllers/DataTransfer/DataTransferController.cs:203` |
| 128 | `Entitlements` | `billing.manage` | `billing` | `Entitlements.Billing.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/BillingController.cs:43` |
| 129 | `Entitlements` | `bundles.create` | `bundles` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `UnimplementedOrDeferredApiSurface` |
| 130 | `Entitlements` | `bundles.delete` | `bundles` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `UnimplementedOrDeferredApiSurface` |
| 131 | `Entitlements` | `bundles.update` | `bundles` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `UnimplementedOrDeferredApiSurface` |
| 132 | `Entitlements` | `bundles.view` | `bundles` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `UnimplementedOrDeferredApiSurface` |
| 133 | `Entitlements` | `bundles.view_details` | `bundles` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `UnimplementedOrDeferredApiSurface` |
| 134 | `Entitlements` | `commissions.export` | `commissions` | `Entitlements.Commissions.Enabled` | YES | **Blocked-PlatformOnly** | `DataExchangeOrReservedActionVariant` |
| 135 | `Entitlements` | `commissions.manage` | `commissions` | `Entitlements.Commissions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/CommissionInvoicesController.cs:73` |
| 136 | `Entitlements` | `commissions.view` | `commissions` | `Entitlements.Commissions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/CommissionInvoicesController.cs:41` |
| 137 | `Entitlements` | `commissions.waive` | `commissions` | `Entitlements.Commissions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/CommissionInvoicesController.cs:93` |
| 138 | `Entitlements` | `editions.assign` | `editions` | `Entitlements.Subscriptions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Modules/Identity/Identity.Application/Queries/Menu/MenuAccessEvaluator.cs:18` |
| 139 | `Entitlements` | `editions.create` | `editions` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/EditionCategoriesController.cs:74` |
| 140 | `Entitlements` | `editions.delete` | `editions` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/EditionCategoriesController.cs:128` |
| 141 | `Entitlements` | `editions.update` | `editions` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/CurrencyController.cs:62` |
| 142 | `Entitlements` | `editions.view` | `editions` | `Entitlements.Editions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/EditionCategoriesController.cs:40` |
| 143 | `Entitlements` | `features.create` | `features` | `Entitlements.Features.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/FeaturesController.cs:98` |
| 144 | `Entitlements` | `features.delete` | `features` | `Entitlements.Features.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/FeaturesController.cs:171` |
| 145 | `Entitlements` | `features.override` | `features` | `Entitlements.TenantOverrides.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/TenantFeaturesController.cs:68` |
| 146 | `Entitlements` | `features.resolve` | `features` | `Entitlements.TenantOverrides.Enabled` | YES | **Blocked-PlatformOnly** | `ConsolidatedIntoSiblingPermission` |
| 147 | `Entitlements` | `features.update` | `features` | `Entitlements.Features.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/FeaturesController.cs:133` |
| 148 | `Entitlements` | `features.view` | `features` | `Entitlements.Features.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/FeaturesController.cs:45` |
| 149 | `Entitlements` | `invoices.export` | `invoices` | `Entitlements.Billing.Export.Enabled` | YES | **Blocked-PlatformOnly** | `DataExchangeOrReservedActionVariant` |
| 150 | `Entitlements` | `invoices.manage` | `invoices` | `Entitlements.Billing.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/InvoicesController.cs:122` |
| 151 | `Entitlements` | `invoices.view` | `invoices` | `Entitlements.Billing.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/InvoicesController.cs:44` |
| 152 | `Entitlements` | `onboarding_questions.create` | `onboarding_questions` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs:77` |
| 153 | `Entitlements` | `onboarding_questions.delete` | `onboarding_questions` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs:112` |
| 154 | `Entitlements` | `onboarding_questions.update` | `onboarding_questions` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs:94` |
| 155 | `Entitlements` | `onboarding_questions.view` | `onboarding_questions` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs:42` |
| 156 | `Entitlements` | `onboarding_rules.create` | `onboarding_rules` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingRulesController.cs:73` |
| 157 | `Entitlements` | `onboarding_rules.delete` | `onboarding_rules` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingRulesController.cs:108` |
| 158 | `Entitlements` | `onboarding_rules.update` | `onboarding_rules` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingRulesController.cs:90` |
| 159 | `Entitlements` | `onboarding_rules.view` | `onboarding_rules` | `Entitlements.OnboardingEngine.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/OnboardingRulesController.cs:37` |
| 160 | `Entitlements` | `payment_gateways.manage` | `payment_gateways` | `Entitlements.Billing.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/PaymentGatewaySettingsController.cs:26` |
| 161 | `Entitlements` | `platform_stripe.view` | `platform_stripe` | `Entitlements.StripeConnect.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/PlatformStripeController.cs:41` |
| 162 | `Entitlements` | `revenue_analytics.export` | `revenue_analytics` | `Entitlements.Analytics.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/AnalyticsController.cs:259` |
| 163 | `Entitlements` | `revenue_analytics.manage_reports` | `revenue_analytics` | `Entitlements.Analytics.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/AnalyticsController.cs:216` |
| 164 | `Entitlements` | `revenue_analytics.view` | `revenue_analytics` | `Entitlements.Analytics.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/AnalyticsController.cs:47` |
| 165 | `Entitlements` | `revenue_analytics.view_health` | `revenue_analytics` | `Entitlements.Analytics.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/AnalyticsController.cs:164` |
| 166 | `Entitlements` | `signup_content.manage` | `signup_content` | `*Global*` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/SignupContentController.cs:67` |
| 167 | `Entitlements` | `signup_content.view` | `signup_content` | `*Global*` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/SignupContentController.cs:56` |
| 168 | `Entitlements` | `stripe_connect.create` | `stripe_connect` | `Entitlements.StripeConnect.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/StripeConnectController.cs:108` |
| 169 | `Entitlements` | `stripe_connect.delete` | `stripe_connect` | `Entitlements.StripeConnect.Enabled` | YES | **Blocked-PlatformOnly** | `DataExchangeOrReservedActionVariant` |
| 170 | `Entitlements` | `stripe_connect.update` | `stripe_connect` | `Entitlements.StripeConnect.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/StripeConnectController.cs:135` |
| 171 | `Entitlements` | `stripe_connect.view` | `stripe_connect` | `Entitlements.StripeConnect.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/StripeConnectController.cs:56` |
| 172 | `Entitlements` | `subscriptions.assign` | `subscriptions` | `Entitlements.Subscriptions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/SubscriptionsController.cs:62` |
| 173 | `Entitlements` | `subscriptions.view` | `subscriptions` | `Entitlements.Subscriptions.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/SubscriptionsController.cs:319` |
| 174 | `Entitlements` | `tenant_feature_definitions.create` | `tenant_feature_definitions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantFeatureDefinitionsController.cs:130` |
| 175 | `Entitlements` | `tenant_feature_definitions.delete` | `tenant_feature_definitions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantFeatureDefinitionsController.cs:198` |
| 176 | `Entitlements` | `tenant_feature_definitions.update` | `tenant_feature_definitions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantFeatureDefinitionsController.cs:164` |
| 177 | `Entitlements` | `tenant_feature_definitions.view` | `tenant_feature_definitions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantFeatureDefinitionsController.cs:61` |
| 178 | `Entitlements` | `tenant_payment_gateways.configure` | `tenant_payment_gateways` | `Entitlements.TenantGateways.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPaymentGatewaysController.cs:72` |
| 179 | `Entitlements` | `tenant_payment_gateways.remove` | `tenant_payment_gateways` | `Entitlements.TenantGateways.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPaymentGatewaysController.cs:125` |
| 180 | `Entitlements` | `tenant_payment_gateways.update` | `tenant_payment_gateways` | `Entitlements.TenantGateways.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 181 | `Entitlements` | `tenant_payment_gateways.verify` | `tenant_payment_gateways` | `Entitlements.TenantGateways.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPaymentGatewaysController.cs:103` |
| 182 | `Entitlements` | `tenant_payment_gateways.view` | `tenant_payment_gateways` | `Entitlements.TenantGateways.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPaymentGatewaysController.cs:57` |
| 183 | `Entitlements` | `tenant_plan_promotions.create` | `tenant_plan_promotions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlanPromotionsController.cs:96` |
| 184 | `Entitlements` | `tenant_plan_promotions.delete` | `tenant_plan_promotions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlanPromotionsController.cs:169` |
| 185 | `Entitlements` | `tenant_plan_promotions.update` | `tenant_plan_promotions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlanPromotionsController.cs:131` |
| 186 | `Entitlements` | `tenant_plan_promotions.view` | `tenant_plan_promotions` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlanPromotionsController.cs:59` |
| 187 | `Entitlements` | `tenant_plans.create` | `tenant_plans` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlansController.cs:115` |
| 188 | `Entitlements` | `tenant_plans.delete` | `tenant_plans` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlansController.cs:221` |
| 189 | `Entitlements` | `tenant_plans.update` | `tenant_plans` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlansController.cs:167` |
| 190 | `Entitlements` | `tenant_plans.view` | `tenant_plans` | `Entitlements.TenantPlans.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantPlansController.cs:70` |
| 191 | `Entitlements` | `tenant_stripe_connect.manage` | `tenant_stripe_connect` | `Entitlements.TenantStripeConnect.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantStripeConnectController.cs:79` |
| 192 | `Entitlements` | `tenant_stripe_connect.view` | `tenant_stripe_connect` | `Entitlements.TenantStripeConnect.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/TenantStripeConnectController.cs:66` |
| 193 | `Entitlements` | `transactions.view` | `transactions` | `Entitlements.Billing.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Entitlements/InvoicesController.cs:82` |
| 194 | `Entitlements` | `user_subscriptions.create` | `user_subscriptions` | `Entitlements.UserSubscriptions.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/UserSubscriptionsController.cs:228` |
| 195 | `Entitlements` | `user_subscriptions.delete` | `user_subscriptions` | `Entitlements.UserSubscriptions.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 196 | `Entitlements` | `user_subscriptions.update` | `user_subscriptions` | `Entitlements.UserSubscriptions.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/UserSubscriptionsController.cs:263` |
| 197 | `Entitlements` | `user_subscriptions.view` | `user_subscriptions` | `Entitlements.UserSubscriptions.Enabled` | no | **Active** | `src/Host/API/Controllers/Entitlements/UserSubscriptionsController.cs:176` |
| 198 | `Finance` | `finance.payment-allocations.update` | `finance.payment-allocations` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/RecordedPaymentsController.cs:112` |
| 199 | `Finance` | `finance.payments.create` | `finance.payments` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/RecordedPaymentsController.cs:78` |
| 200 | `Finance` | `finance.payments.view` | `finance.payments` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/RecordedPaymentsController.cs:34` |
| 201 | `Finance` | `finance.receipts.create` | `finance.receipts` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/RecordedPaymentsController.cs:132` |
| 202 | `Finance` | `finance.receivables.create` | `finance.receivables` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/CustomerInvoicesController.cs:71` |
| 203 | `Finance` | `finance.receivables.view` | `finance.receivables` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/CustomerInvoicesController.cs:34` |
| 204 | `Finance` | `finance.refunds.approve` | `finance.refunds` | `Finance.Enabled` | no | **Active** | `src/Host/API/Controllers/Finance/RecordedPaymentsController.cs:151` |
| 205 | `Hrms` | `certifications.create` | `certifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/CertificationsController.cs:74` |
| 206 | `Hrms` | `certifications.delete` | `certifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/CertificationsController.cs:134` |
| 207 | `Hrms` | `certifications.update` | `certifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/CertificationsController.cs:105` |
| 208 | `Hrms` | `certifications.view` | `certifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/CertificationsController.cs:38` |
| 209 | `Hrms` | `employment-records.create` | `employment-records` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/EmploymentRecordsController.cs:74` |
| 210 | `Hrms` | `employment-records.delete` | `employment-records` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/EmploymentRecordsController.cs:132` |
| 211 | `Hrms` | `employment-records.update` | `employment-records` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/EmploymentRecordsController.cs:104` |
| 212 | `Hrms` | `employment-records.view` | `employment-records` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/EmploymentRecordsController.cs:38` |
| 213 | `Hrms` | `qualifications.create` | `qualifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/QualificationsController.cs:74` |
| 214 | `Hrms` | `qualifications.delete` | `qualifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/QualificationsController.cs:132` |
| 215 | `Hrms` | `qualifications.update` | `qualifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/QualificationsController.cs:104` |
| 216 | `Hrms` | `qualifications.view` | `qualifications` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/QualificationsController.cs:38` |
| 217 | `Hrms` | `staff-assignments.create` | `staff-assignments` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAssignmentsController.cs:74` |
| 218 | `Hrms` | `staff-assignments.delete` | `staff-assignments` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAssignmentsController.cs:134` |
| 219 | `Hrms` | `staff-assignments.update` | `staff-assignments` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAssignmentsController.cs:105` |
| 220 | `Hrms` | `staff-assignments.view` | `staff-assignments` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAssignmentsController.cs:38` |
| 221 | `Hrms` | `staff-availabilities.create` | `staff-availabilities` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAvailabilitiesController.cs:74` |
| 222 | `Hrms` | `staff-availabilities.delete` | `staff-availabilities` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAvailabilitiesController.cs:134` |
| 223 | `Hrms` | `staff-availabilities.update` | `staff-availabilities` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAvailabilitiesController.cs:105` |
| 224 | `Hrms` | `staff-availabilities.view` | `staff-availabilities` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffAvailabilitiesController.cs:38` |
| 225 | `Hrms` | `staff-competencies.create` | `staff-competencies` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffCompetenciesController.cs:74` |
| 226 | `Hrms` | `staff-competencies.delete` | `staff-competencies` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffCompetenciesController.cs:130` |
| 227 | `Hrms` | `staff-competencies.update` | `staff-competencies` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffCompetenciesController.cs:103` |
| 228 | `Hrms` | `staff-competencies.view` | `staff-competencies` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffCompetenciesController.cs:38` |
| 229 | `Hrms` | `staff-members.create` | `staff-members` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffMembersController.cs:73` |
| 230 | `Hrms` | `staff-members.delete` | `staff-members` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffMembersController.cs:135` |
| 231 | `Hrms` | `staff-members.update` | `staff-members` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffMembersController.cs:105` |
| 232 | `Hrms` | `staff-members.view` | `staff-members` | `Hrms.Enabled` | no | **Active** | `src/Host/API/Controllers/Hrms/StaffMembersController.cs:37` |
| 233 | `Identity` | `admins.assign_roles` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.RolesBulkAndTransfers.cs:20` |
| 234 | `Identity` | `admins.bulk_activate` | `admins` | `Identity.BulkOperations.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 235 | `Identity` | `admins.bulk_deactivate` | `admins` | `Identity.BulkOperations.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 236 | `Identity` | `admins.bulk_delete` | `admins` | `Identity.BulkOperations.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 237 | `Identity` | `admins.create` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.CrudAndSecurity.cs:20` |
| 238 | `Identity` | `admins.delete` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.CrudAndSecurity.cs:125` |
| 239 | `Identity` | `admins.export` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs:256` |
| 240 | `Identity` | `admins.impersonate` | `admins` | `Identity.Impersonation.Enabled` | no | **Active** | `src/Host/API/Controllers/Auth/AdminAuthController.TwoFactorAndSecurity.cs:187` |
| 241 | `Identity` | `admins.import` | `admins` | `Identity.BulkProvisioning` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/DataExchange/AdminDataExchangeProvider.cs:255` |
| 242 | `Identity` | `admins.reset_password` | `admins` | `Identity.Admins.ResetPassword.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.CrudAndSecurity.cs:191` |
| 243 | `Identity` | `admins.transfer` | `admins` | `Identity.Admins.Transfer.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.RolesBulkAndTransfers.cs:217` |
| 244 | `Identity` | `admins.update` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Host/API/Controllers/Auth/AccountSetupController.cs:125` |
| 245 | `Identity` | `admins.view` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/AdminsController.cs:56` |
| 246 | `Identity` | `admins.view_details` | `admins` | `Identity.Admins.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 247 | `Identity` | `analytics.export` | `analytics` | `Identity.Dashboard.ExportReports.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 248 | `Identity` | `analytics.view` | `analytics` | `Identity.Dashboard.Enabled` | no | **Active** | `MenuResourceConvention` |
| 249 | `Identity` | `analytics.view_children` | `analytics` | `Identity.Dashboard.ExportReports.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 250 | `Identity` | `audit.export` | `audit` | `Identity.Audit.Export.Enabled` | no | **Active** | `src/Host/API/Controllers/System/AuditController.cs:147` |
| 251 | `Identity` | `audit.export_pdf` | `audit` | `Identity.Audit.Export.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 252 | `Identity` | `audit.view` | `audit` | `Identity.Audit.Enabled` | no | **Active** | `src/Host/API/Controllers/System/AuditController.cs:57` |
| 253 | `Identity` | `audit.view_children` | `audit` | `Identity.Audit.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 254 | `Identity` | `dashboard.view` | `dashboard` | `Identity.Dashboard.Enabled` | no | **Active** | `src/Host/API/Controllers/System/DashboardController.cs:44` |
| 255 | `Identity` | `dashboard.view_system` | `dashboard` | `Identity.Dashboard.ExportReports.Enabled` | YES | **Blocked-PlatformOnly** | `src/Modules/Entitlements/Entitlements.Application/Services/SubscriptionDashboardProviderImpl.cs:61` |
| 256 | `Identity` | `identity_context.devices_manage` | `identity_context` | `*Global*` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityContextController.cs:148` |
| 257 | `Identity` | `identity_context.scopes_manage` | `identity_context` | `*Global*` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityContextController.cs:90` |
| 258 | `Identity` | `identity_context.scopes_view` | `identity_context` | `*Global*` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityContextController.cs:72` |
| 259 | `Identity` | `identity_context.switch` | `identity_context` | `*Global*` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityContextController.cs:39` |
| 260 | `Identity` | `identity_providers.create` | `identity_providers` | `Identity.IdentityProviders.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityProvidersController.cs:78` |
| 261 | `Identity` | `identity_providers.delete` | `identity_providers` | `Identity.IdentityProviders.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityProvidersController.cs:181` |
| 262 | `Identity` | `identity_providers.update` | `identity_providers` | `Identity.IdentityProviders.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityProvidersController.cs:127` |
| 263 | `Identity` | `identity_providers.view` | `identity_providers` | `Identity.IdentityProviders.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/IdentityProvidersController.cs:39` |
| 264 | `Identity` | `menus.create` | `menus` | `Identity.MenuCustomization.Enabled` | no | **Active** | `src/Host/API/Controllers/System/MenusController.cs:73` |
| 265 | `Identity` | `menus.customize` | `menus` | `Identity.Dashboard.Enabled` | no | **Active** | `src/Host/API/Controllers/System/MenusController.Overrides.cs:117` |
| 266 | `Identity` | `menus.customize_tenant` | `menus` | `Identity.MenuCustomization.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Application/Commands/Menu/DeleteMenuOverrideCommandHandler.cs:58` |
| 267 | `Identity` | `menus.delete` | `menus` | `Identity.MenuCustomization.Enabled` | no | **Active** | `src/Host/API/Controllers/System/MenusController.cs:199` |
| 268 | `Identity` | `menus.manage_links` | `menus` | `Identity.MenuCustomization.Enabled` | no | **Active** | `UnimplementedOrDeferredApiSurface` |
| 269 | `Identity` | `menus.update` | `menus` | `Identity.MenuCustomization.Enabled` | no | **Active** | `src/Host/API/Controllers/System/MenusController.cs:134` |
| 270 | `Identity` | `menus.view` | `menus` | `Identity.Dashboard.Enabled` | no | **Active** | `src/Host/API/Controllers/System/MenusController.cs:46` |
| 271 | `Identity` | `oauth_apps.create` | `oauth_apps` | `Identity.OAuthApps.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/OAuthApplicationsController.cs:79` |
| 272 | `Identity` | `oauth_apps.delete` | `oauth_apps` | `Identity.OAuthApps.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/OAuthApplicationsController.cs:161` |
| 273 | `Identity` | `oauth_apps.update` | `oauth_apps` | `Identity.OAuthApps.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/OAuthApplicationsController.cs:119` |
| 274 | `Identity` | `oauth_apps.view` | `oauth_apps` | `Identity.OAuthApps.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/OAuthApplicationsController.cs:39` |
| 275 | `Identity` | `observability.view` | `observability` | `Identity.Dashboard.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/System/PlatformHealthController.cs:20` |
| 276 | `Identity` | `permissions.view` | `permissions` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/PermissionsController.cs:49` |
| 277 | `Identity` | `profile.update` | `profile` | `*Global*` | no | **Active** | `SelfServiceAdminOnlyEndpoint` |
| 278 | `Identity` | `profile.view` | `profile` | `*Global*` | no | **Active** | `SelfServiceAdminOnlyEndpoint` |
| 279 | `Identity` | `recycle_bin.restore` | `recycle_bin` | `Identity.RecycleBin.Enabled` | no | **Active** | `src/Host/API/Controllers/System/RecycleBinController.cs:58` |
| 280 | `Identity` | `recycle_bin.view` | `recycle_bin` | `Identity.RecycleBin.Enabled` | no | **Active** | `src/Host/API/Controllers/System/RecycleBinController.cs:42` |
| 281 | `Identity` | `roles.clone` | `roles` | `Identity.Roles.Clone.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 282 | `Identity` | `roles.create` | `roles` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/RolesController.Management.cs:23` |
| 283 | `Identity` | `roles.delete` | `roles` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/RolesController.Management.cs:132` |
| 284 | `Identity` | `roles.manage_permissions` | `roles` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/RolesController.Management.cs:153` |
| 285 | `Identity` | `roles.update` | `roles` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/RolesController.Management.cs:99` |
| 286 | `Identity` | `roles.view` | `roles` | `Identity.Roles.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/RolesController.cs:48` |
| 287 | `Identity` | `security.manage_settings` | `security` | `Identity.SecurityPage.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 288 | `Identity` | `security.view` | `security` | `Identity.SecurityPage.Enabled` | no | **Active** | `src/Host/API/Controllers/System/DashboardController.cs:119` |
| 289 | `Identity` | `system.impersonate` | `system` | `Identity.Impersonation.Enabled` | YES | **Blocked-PlatformOnly** | `ConsolidatedIntoSiblingPermission` |
| 290 | `Identity` | `system.manage_settings` | `system` | `Tenancy.Settings.Enabled` | YES | **Blocked-PlatformOnly** | `ConsolidatedIntoSiblingPermission` |
| 291 | `Identity` | `system.security.manage` | `system.security` | `*Global*` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/CustomFields/PlatformEncryptionController.cs:38` |
| 292 | `Identity` | `system_settings.update` | `system_settings` | `Tenancy.Settings.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Customization/CustomizationController.LifecycleAndSystem.cs:156` |
| 293 | `Identity` | `system_settings.view` | `system_settings` | `Tenancy.Settings.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Customization/CustomizationController.LifecycleAndSystem.cs:142` |
| 294 | `Identity` | `tenant_settings.update` | `tenant_settings` | `Tenancy.Settings.Enabled` | no | **Active** | `src/Host/API/Controllers/Customization/CustomizationController.cs:190` |
| 295 | `Identity` | `tenant_settings.view` | `tenant_settings` | `Tenancy.Settings.Enabled` | no | **Active** | `src/Host/API/Controllers/Customization/CustomizationController.cs:173` |
| 296 | `Identity` | `tenants.cascade_delete` | `tenants` | `Identity.CascadeDelete.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Application/Commands/Tenant/DeleteTenantCommandHandler.cs:164` |
| 297 | `Identity` | `tenants.create` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.cs:157` |
| 298 | `Identity` | `tenants.delete` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.cs:230` |
| 299 | `Identity` | `tenants.drill_down` | `tenants` | `Identity.DrillDown.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.Switchable.cs:21` |
| 300 | `Identity` | `tenants.manage_quotas` | `tenants` | `Tenancy.Settings.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 301 | `Identity` | `tenants.manage_settings` | `tenants` | `Tenancy.Settings.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 302 | `Identity` | `tenants.update` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Customization/CustomizationController.DashboardPresets.cs:22` |
| 303 | `Identity` | `tenants.view` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.cs:63` |
| 304 | `Identity` | `tenants.view_admins` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.HierarchyAndPermissions.cs:180` |
| 305 | `Identity` | `tenants.view_details` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.cs:97` |
| 306 | `Identity` | `tenants.view_roles` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.HierarchyAndPermissions.cs:207` |
| 307 | `Identity` | `tenants.view_self` | `tenants` | `*Global*` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.cs:96` |
| 308 | `Identity` | `tenants.view_subTenants` | `tenants` | `Tenancy.Management.Enabled` | no | **Active** | `src/Host/API/Controllers/Tenancy/TenantsController.HierarchyAndPermissions.cs:145` |
| 309 | `Identity` | `themes.create` | `themes` | `Identity.ThemeMarketplace.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Customization/ThemesController.Management.cs:24` |
| 310 | `Identity` | `themes.delete` | `themes` | `Identity.ThemeMarketplace.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Customization/ThemesController.Management.cs:130` |
| 311 | `Identity` | `themes.update` | `themes` | `Identity.ThemeMarketplace.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Customization/ThemesController.Management.cs:80` |
| 312 | `Identity` | `themes.view` | `themes` | `Identity.ThemeMarketplace.Enabled` | YES | **Blocked-PlatformOnly** | `MenuResourceConvention` |
| 313 | `Identity` | `user_groups.create` | `user_groups` | `Identity.UserGroups.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UserGroupsController.cs:130` |
| 314 | `Identity` | `user_groups.delete` | `user_groups` | `Identity.UserGroups.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UserGroupsController.cs:226` |
| 315 | `Identity` | `user_groups.update` | `user_groups` | `Identity.UserGroups.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UserGroupsController.cs:199` |
| 316 | `Identity` | `user_groups.view` | `user_groups` | `Identity.UserGroups.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UserGroupsController.cs:51` |
| 317 | `Identity` | `users.assign_group` | `users` | `Identity.UserGroups.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 318 | `Identity` | `users.create` | `users` | `Identity.Users.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/DataExchange/UserDataExchangeProvider.cs:259` |
| 319 | `Identity` | `users.delete` | `users` | `Identity.Users.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UsersController.cs:125` |
| 320 | `Identity` | `users.export` | `users` | `Identity.Users.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/DataExchange/UserDataExchangeProvider.cs:258` |
| 321 | `Identity` | `users.impersonate` | `users` | `Identity.Impersonation.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 322 | `Identity` | `users.import` | `users` | `Identity.BulkProvisioning` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/DataExchange/UserDataExchangeProvider.cs:257` |
| 323 | `Identity` | `users.reset_password` | `users` | `Identity.Users.Enabled` | no | **Active** | `ConsolidatedIntoSiblingPermission` |
| 324 | `Identity` | `users.unlock` | `users` | `Identity.Users.Unlock.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UsersController.cs:157` |
| 325 | `Identity` | `users.update` | `users` | `Identity.Users.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UsersController.cs:97` |
| 326 | `Identity` | `users.view` | `users` | `Identity.Users.Enabled` | no | **Active** | `src/Host/API/Controllers/Identity/UsersController.cs:59` |
| 327 | `Integrations` | `apikeys.create` | `apikeys` | `Integrations.ApiKeys.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:200` |
| 328 | `Integrations` | `apikeys.delete` | `apikeys` | `Integrations.ApiKeys.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:232` |
| 329 | `Integrations` | `apikeys.update` | `apikeys` | `Integrations.ApiKeys.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:296` |
| 330 | `Integrations` | `apikeys.view` | `apikeys` | `Integrations.ApiKeys.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:176` |
| 331 | `Integrations` | `integrations.create` | `integrations` | `Integrations.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:106` |
| 332 | `Integrations` | `integrations.delete` | `integrations` | `Integrations.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:161` |
| 333 | `Integrations` | `integrations.update` | `integrations` | `Integrations.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:130` |
| 334 | `Integrations` | `integrations.view` | `integrations` | `Integrations.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/IntegrationsController.cs:69` |
| 335 | `Integrations` | `webhooks.create` | `webhooks` | `Integrations.Webhooks.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/WebhooksController.cs:108` |
| 336 | `Integrations` | `webhooks.delete` | `webhooks` | `Integrations.Webhooks.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/WebhooksController.cs:157` |
| 337 | `Integrations` | `webhooks.update` | `webhooks` | `Integrations.Webhooks.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/WebhooksController.cs:132` |
| 338 | `Integrations` | `webhooks.view` | `webhooks` | `Integrations.Webhooks.Enabled` | no | **Active** | `src/Host/API/Controllers/Integrations/WebhooksController.cs:38` |
| 339 | `Marketplace` | `applistings.create` | `applistings` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppCatalogController.cs:98` |
| 340 | `Marketplace` | `applistings.delete` | `applistings` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppCatalogController.cs:245` |
| 341 | `Marketplace` | `applistings.update` | `applistings` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppCatalogController.cs:151` |
| 342 | `Marketplace` | `applistings.view` | `applistings` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppCatalogController.cs:31` |
| 343 | `Marketplace` | `apppurchases.create` | `apppurchases` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppFinancialsController.cs:70` |
| 344 | `Marketplace` | `apppurchases.view` | `apppurchases` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppFinancialsController.cs:41` |
| 345 | `Marketplace` | `appreviews.create` | `appreviews` | ANY(`Marketplace.Enabled`, `Marketplace.Reviews`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppReviewController.cs:46` |
| 346 | `Marketplace` | `appreviews.delete` | `appreviews` | ANY(`Marketplace.Enabled`, `Marketplace.Reviews`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppReviewController.cs:88` |
| 347 | `Marketplace` | `appreviews.update` | `appreviews` | ANY(`Marketplace.Enabled`, `Marketplace.Reviews`) | no | **Disabled-Module** | `PolymorphicEntityBridge` |
| 348 | `Marketplace` | `appreviews.view` | `appreviews` | ANY(`Marketplace.Enabled`, `Marketplace.Reviews`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppReviewController.cs:26` |
| 349 | `Marketplace` | `appsubmissions.create` | `appsubmissions` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppSubmissionController.cs:65` |
| 350 | `Marketplace` | `appsubmissions.update` | `appsubmissions` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppSubmissionController.cs:100` |
| 351 | `Marketplace` | `appsubmissions.view` | `appsubmissions` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppSubmissionController.cs:31` |
| 352 | `Marketplace` | `developerpayouts.process` | `developerpayouts` | `Marketplace.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Marketplace/AppFinancialsController.cs:138` |
| 353 | `Marketplace` | `developerpayouts.view` | `developerpayouts` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/AppFinancialsController.cs:109` |
| 354 | `Marketplace` | `developerprofiles.create` | `developerprofiles` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/DeveloperProfileController.cs:83` |
| 355 | `Marketplace` | `developerprofiles.update` | `developerprofiles` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/DeveloperProfileController.cs:114` |
| 356 | `Marketplace` | `developerprofiles.verify` | `developerprofiles` | `Marketplace.Enabled` | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/DeveloperProfileController.cs:144` |
| 357 | `Marketplace` | `developerprofiles.view` | `developerprofiles` | ANY(`Marketplace.Enabled`, `Marketplace.SubmitApps`) | no | **Disabled-Module** | `src/Host/API/Controllers/Marketplace/DeveloperProfileController.cs:30` |
| 358 | `Marketplace` | `marketplacesettings.manage` | `marketplacesettings` | `Marketplace.Enabled` | YES | **Blocked-PlatformOnly** | `src/Host/API/Controllers/Marketplace/AppFinancialsController.cs:193` |
| 359 | `Media` | `medias.create` | `medias` | `Media.Enabled` | no | **Active** | `src/Host/API/Controllers/Media/MediasController.cs:79` |
| 360 | `Media` | `medias.delete` | `medias` | `Media.Enabled` | no | **Active** | `src/Host/API/Controllers/Media/MediasController.cs:133` |
| 361 | `Media` | `medias.update` | `medias` | `Media.Enabled` | no | **Active** | `src/Host/API/Controllers/Media/MediasController.cs:103` |
| 362 | `Media` | `medias.view` | `medias` | `Media.Enabled` | no | **Active** | `src/Host/API/Controllers/Media/DownloadsController.cs:339` |
| 363 | `OrganizationCore` | `branches.create` | `branches` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BranchesController.cs:88` |
| 364 | `OrganizationCore` | `branches.delete` | `branches` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BranchesController.cs:144` |
| 365 | `OrganizationCore` | `branches.update` | `branches` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BranchesController.cs:117` |
| 366 | `OrganizationCore` | `branches.view` | `branches` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BranchesController.cs:38` |
| 367 | `OrganizationCore` | `business-units.create` | `business-units` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BusinessUnitsController.cs:72` |
| 368 | `OrganizationCore` | `business-units.delete` | `business-units` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BusinessUnitsController.cs:128` |
| 369 | `OrganizationCore` | `business-units.update` | `business-units` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BusinessUnitsController.cs:101` |
| 370 | `OrganizationCore` | `business-units.view` | `business-units` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/BusinessUnitsController.cs:38` |
| 371 | `OrganizationCore` | `departments.create` | `departments` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/DepartmentsController.cs:72` |
| 372 | `OrganizationCore` | `departments.delete` | `departments` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/DepartmentsController.cs:128` |
| 373 | `OrganizationCore` | `departments.update` | `departments` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/DepartmentsController.cs:101` |
| 374 | `OrganizationCore` | `departments.view` | `departments` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/DepartmentsController.cs:38` |
| 375 | `OrganizationCore` | `legal-entities.create` | `legal-entities` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/LegalEntitiesController.cs:72` |
| 376 | `OrganizationCore` | `legal-entities.delete` | `legal-entities` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/LegalEntitiesController.cs:130` |
| 377 | `OrganizationCore` | `legal-entities.update` | `legal-entities` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/LegalEntitiesController.cs:102` |
| 378 | `OrganizationCore` | `legal-entities.view` | `legal-entities` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/LegalEntitiesController.cs:38` |
| 379 | `OrganizationCore` | `sites.create` | `sites` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/SitesController.cs:72` |
| 380 | `OrganizationCore` | `sites.delete` | `sites` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/SitesController.cs:130` |
| 381 | `OrganizationCore` | `sites.update` | `sites` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/SitesController.cs:102` |
| 382 | `OrganizationCore` | `sites.view` | `sites` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/SitesController.cs:38` |
| 383 | `OrganizationCore` | `teams.create` | `teams` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/TeamsController.cs:72` |
| 384 | `OrganizationCore` | `teams.delete` | `teams` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/TeamsController.cs:119` |
| 385 | `OrganizationCore` | `teams.update` | `teams` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/TeamsController.cs:97` |
| 386 | `OrganizationCore` | `teams.view` | `teams` | `OrganizationCore.Enabled` | no | **Active** | `src/Host/API/Controllers/OrganizationCore/TeamsController.cs:38` |
| 387 | `PartyKernel` | `contact-points.create` | `contact-points` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/ContactPointsController.cs:103` |
| 388 | `PartyKernel` | `contact-points.delete` | `contact-points` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/ContactPointsController.cs:181` |
| 389 | `PartyKernel` | `contact-points.export` | `contact-points` | `PartyKernel.Enabled` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs:128` |
| 390 | `PartyKernel` | `contact-points.import` | `contact-points` | `PartyKernel.DataImport` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyContactPointDataExchangeProvider.cs:127` |
| 391 | `PartyKernel` | `contact-points.update` | `contact-points` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/ContactPointsController.cs:140` |
| 392 | `PartyKernel` | `contact-points.view` | `contact-points` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/ContactPointsController.cs:51` |
| 393 | `PartyKernel` | `merge-candidates.create` | `merge-candidates` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/MergeCandidatesController.cs:95` |
| 394 | `PartyKernel` | `merge-candidates.delete` | `merge-candidates` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/MergeCandidatesController.cs:190` |
| 395 | `PartyKernel` | `merge-candidates.update` | `merge-candidates` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/MergeCandidatesController.cs:137` |
| 396 | `PartyKernel` | `merge-candidates.view` | `merge-candidates` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/MergeCandidatesController.cs:41` |
| 397 | `PartyKernel` | `parties.audit` | `parties` | `PartyKernel.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 398 | `PartyKernel` | `parties.create` | `parties` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:185` |
| 399 | `PartyKernel` | `parties.delete` | `parties` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:466` |
| 400 | `PartyKernel` | `parties.export` | `parties` | `PartyKernel.Enabled` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 401 | `PartyKernel` | `parties.import` | `parties` | `PartyKernel.DataImport` | no | **Active** | `DataExchangeOrReservedActionVariant` |
| 402 | `PartyKernel` | `parties.update` | `parties` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:222` |
| 403 | `PartyKernel` | `parties.view` | `parties` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:48` |
| 404 | `PartyKernel` | `party-organizations.create` | `party-organizations` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:186` |
| 405 | `PartyKernel` | `party-organizations.delete` | `party-organizations` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyOrganizationsController.cs:165` |
| 406 | `PartyKernel` | `party-organizations.export` | `party-organizations` | `PartyKernel.Enabled` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyOrganizationDataExchangeProvider.cs:146` |
| 407 | `PartyKernel` | `party-organizations.import` | `party-organizations` | `PartyKernel.DataImport` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyOrganizationDataExchangeProvider.cs:145` |
| 408 | `PartyKernel` | `party-organizations.update` | `party-organizations` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:223` |
| 409 | `PartyKernel` | `party-organizations.view` | `party-organizations` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:149` |
| 410 | `PartyKernel` | `party-people.create` | `party-people` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:254` |
| 411 | `PartyKernel` | `party-people.delete` | `party-people` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyPeopleController.cs:173` |
| 412 | `PartyKernel` | `party-people.export` | `party-people` | `PartyKernel.Enabled` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyPersonDataExchangeProvider.cs:172` |
| 413 | `PartyKernel` | `party-people.import` | `party-people` | `PartyKernel.DataImport` | no | **Active** | `src/Modules/PartyKernel/PartyKernel.Infrastructure/DataExchange/PartyPersonDataExchangeProvider.cs:171` |
| 414 | `PartyKernel` | `party-people.update` | `party-people` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:307` |
| 415 | `PartyKernel` | `party-people.view` | `party-people` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartiesController.cs:124` |
| 416 | `PartyKernel` | `party-relationships.create` | `party-relationships` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRelationshipsController.cs:96` |
| 417 | `PartyKernel` | `party-relationships.delete` | `party-relationships` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRelationshipsController.cs:191` |
| 418 | `PartyKernel` | `party-relationships.update` | `party-relationships` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRelationshipsController.cs:138` |
| 419 | `PartyKernel` | `party-relationships.view` | `party-relationships` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRelationshipsController.cs:42` |
| 420 | `PartyKernel` | `party-roles.create` | `party-roles` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRolesController.cs:95` |
| 421 | `PartyKernel` | `party-roles.delete` | `party-roles` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRolesController.cs:170` |
| 422 | `PartyKernel` | `party-roles.update` | `party-roles` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRolesController.cs:127` |
| 423 | `PartyKernel` | `party-roles.view` | `party-roles` | `PartyKernel.Enabled` | no | **Active** | `src/Host/API/Controllers/PartyKernel/PartyRolesController.cs:41` |
| 424 | `Plugins` | `plugins_catalog.install` | `plugins_catalog` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:90` |
| 425 | `Plugins` | `plugins_catalog.uninstall` | `plugins_catalog` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:129` |
| 426 | `Plugins` | `plugins_catalog.view` | `plugins_catalog` | `Plugins.MarketplaceBrowse` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:41` |
| 427 | `Plugins` | `plugins_data_store.manage` | `plugins_data_store` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `UnimplementedOrDeferredApiSurface` |
| 428 | `Plugins` | `plugins_data_store.view` | `plugins_data_store` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `UnimplementedOrDeferredApiSurface` |
| 429 | `Plugins` | `plugins_definition.create` | `plugins_definition` | `Plugins.CustomDevelop` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:352` |
| 430 | `Plugins` | `plugins_definition.delete` | `plugins_definition` | `Plugins.CustomDevelop` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:442` |
| 431 | `Plugins` | `plugins_definition.update` | `plugins_definition` | `Plugins.CustomDevelop` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:401` |
| 432 | `Plugins` | `plugins_definition.view` | `plugins_definition` | `Plugins.CustomDevelop` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:324` |
| 433 | `Plugins` | `plugins_execution_logs.view` | `plugins_execution_logs` | `Plugins.MarketplaceBrowse` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:255` |
| 434 | `Plugins` | `plugins_installed.configure` | `plugins_installed` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `UnimplementedOrDeferredApiSurface` |
| 435 | `Plugins` | `plugins_installed.manage` | `plugins_installed` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:157` |
| 436 | `Plugins` | `plugins_installed.update` | `plugins_installed` | `Plugins.MarketplaceInstall` | no | **Disabled-Module** | `PolymorphicEntityBridge` |
| 437 | `Plugins` | `plugins_installed.view` | `plugins_installed` | `Plugins.MarketplaceBrowse` | no | **Disabled-Module** | `src/Host/API/Controllers/Plugins/PluginCatalogController.cs:74` |
| 438 | `Venue` | `availability-calendars.create` | `availability-calendars` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityCalendarsController.cs:86` |
| 439 | `Venue` | `availability-calendars.update` | `availability-calendars` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityCalendarsController.cs:120` |
| 440 | `Venue` | `availability-calendars.view` | `availability-calendars` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityCalendarsController.cs:42` |
| 441 | `Venue` | `availability-exceptions.create` | `availability-exceptions` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityExceptionsController.cs:86` |
| 442 | `Venue` | `availability-exceptions.update` | `availability-exceptions` | `Venue.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 443 | `Venue` | `availability-exceptions.view` | `availability-exceptions` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityExceptionsController.cs:41` |
| 444 | `Venue` | `availability-search.view` | `availability-search` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/AvailabilityController.cs:31` |
| 445 | `Venue` | `blackouts.create` | `blackouts` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BlackoutsController.cs:51` |
| 446 | `Venue` | `blackouts.delete` | `blackouts` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BlackoutsController.cs:105` |
| 447 | `Venue` | `blackouts.update` | `blackouts` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BlackoutsController.cs:80` |
| 448 | `Venue` | `blackouts.view` | `blackouts` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BlackoutsController.cs:26` |
| 449 | `Venue` | `booking-holds.create` | `booking-holds` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BookingHoldsController.cs:86` |
| 450 | `Venue` | `booking-holds.view` | `booking-holds` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BookingHoldsController.cs:47` |
| 451 | `Venue` | `booking-requests.create` | `booking-requests` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BookingRequestsController.cs:83` |
| 452 | `Venue` | `booking-requests.view` | `booking-requests` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/BookingRequestsController.cs:45` |
| 453 | `Venue` | `facilities.create` | `facilities` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilitiesController.cs:74` |
| 454 | `Venue` | `facilities.delete` | `facilities` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilitiesController.cs:120` |
| 455 | `Venue` | `facilities.update` | `facilities` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilitiesController.cs:100` |
| 456 | `Venue` | `facilities.view` | `facilities` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilitiesController.cs:40` |
| 457 | `Venue` | `facility-resource-profiles.create` | `facility-resource-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilityResourceProfilesController.cs:75` |
| 458 | `Venue` | `facility-resource-profiles.delete` | `facility-resource-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilityResourceProfilesController.cs:142` |
| 459 | `Venue` | `facility-resource-profiles.update` | `facility-resource-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilityResourceProfilesController.cs:109` |
| 460 | `Venue` | `facility-resource-profiles.view` | `facility-resource-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/FacilityResourceProfilesController.cs:40` |
| 461 | `Venue` | `maintenance-blocks.create` | `maintenance-blocks` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/MaintenanceBlocksController.cs:54` |
| 462 | `Venue` | `maintenance-blocks.delete` | `maintenance-blocks` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/MaintenanceBlocksController.cs:108` |
| 463 | `Venue` | `maintenance-blocks.update` | `maintenance-blocks` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/MaintenanceBlocksController.cs:83` |
| 464 | `Venue` | `maintenance-blocks.view` | `maintenance-blocks` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/MaintenanceBlocksController.cs:26` |
| 465 | `Venue` | `reservations.cancel` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.ChangesAndGuestAccess.cs:94` |
| 466 | `Venue` | `reservations.change-resource` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.ChangesAndGuestAccess.cs:48` |
| 467 | `Venue` | `reservations.check-in` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.cs:156` |
| 468 | `Venue` | `reservations.complete` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.cs:175` |
| 469 | `Venue` | `reservations.confirm` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.cs:135` |
| 470 | `Venue` | `reservations.create` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.cs:99` |
| 471 | `Venue` | `reservations.no-show` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.cs:197` |
| 472 | `Venue` | `reservations.reschedule` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/ReservationsController.ChangesAndGuestAccess.cs:20` |
| 473 | `Venue` | `reservations.update` | `reservations` | `Venue.Enabled` | no | **Active** | `PolymorphicEntityBridge` |
| 474 | `Venue` | `reservations.view` | `reservations` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/OperationsCalendarController.cs:31` |
| 475 | `Venue` | `schedulable-resources.create` | `schedulable-resources` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/SchedulableResourcesController.cs:92` |
| 476 | `Venue` | `schedulable-resources.delete` | `schedulable-resources` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/SchedulableResourcesController.cs:171` |
| 477 | `Venue` | `schedulable-resources.update` | `schedulable-resources` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/SchedulableResourcesController.cs:135` |
| 478 | `Venue` | `schedulable-resources.view` | `schedulable-resources` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/SchedulableResourcesController.cs:40` |
| 479 | `Venue` | `venue-attention.view` | `venue-attention` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueAttentionController.cs:23` |
| 480 | `Venue` | `venue-dashboard.view` | `venue-dashboard` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueOverviewController.cs:35` |
| 481 | `Venue` | `venue-profiles.create` | `venue-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueProfilesController.cs:77` |
| 482 | `Venue` | `venue-profiles.delete` | `venue-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueProfilesController.cs:144` |
| 483 | `Venue` | `venue-profiles.update` | `venue-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueProfilesController.cs:113` |
| 484 | `Venue` | `venue-profiles.view` | `venue-profiles` | `Venue.Enabled` | no | **Active** | `src/Host/API/Controllers/Venue/VenueProfilesController.cs:40` |
| 485 | `Venue` | `venue-reports.view` | `venue-reports` | `Venue.Enabled` | no | **Active** | `MenuResourceConvention` |
| 486 | `Venue` | `venue.scope.override` | `venue.scope` | `Venue.Enabled` | no | **Active** | `src/Modules/Identity/Identity.Infrastructure/Services/OperationalScopeAccessResolver.cs:15` |
| 487 | `WorkManagement` | `work-items.create` | `work-items` | `WorkManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/WorkManagement/WorkItemsController.cs:77` |
| 488 | `WorkManagement` | `work-items.delete` | `work-items` | `WorkManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/WorkManagement/WorkItemsController.cs:144` |
| 489 | `WorkManagement` | `work-items.update` | `work-items` | `WorkManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/WorkManagement/WorkItemsController.cs:110` |
| 490 | `WorkManagement` | `work-items.view` | `work-items` | `WorkManagement.Enabled` | no | **Active** | `src/Host/API/Controllers/WorkManagement/WorkItemsController.cs:39` |
