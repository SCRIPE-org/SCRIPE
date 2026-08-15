# SCRIPE 14-Module Provider, Seeder, Wiring, and Integration Parity Matrix

This document presents the integration wiring and runtime parity mapping for all 14 active modules in the SCRIPE modular monolith, verifying that each module is fully bound across backend layers, providers, database seeders, feature flags, menus, and frontend routes.

---

## 1. Global Integration Parity Matrix

The following table documents the exact runtime wiring of each active module across the backend-to-frontend chain:

| Module | Permission Keys | Seeder Classes | Feature Flags | Quotas Enforced | Menu Workspace | Home Route |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Identity** | `admins.*`<br>`users.*`<br>`roles.*`<br>`user-groups.*`<br>`permissions.*`<br>`identity-providers.*`<br>`oauth-apps.*` | `DatabaseSeeder`, `PermissionSeeder`, `WorkspaceSeeder`, `MenuItemSeeder`, `RoleAndAdminSeeder`, `DashboardPresetSeeder`, `LoginThemeSeeder` | *Core system (Not Gated)* | **Yes (Checked in `TenantQuotaService.cs`):** `Identity.Admins.MaxPerTenant`, `Identity.Users.MaxPerTenant`, `Identity.Roles.MaxPerTenant`, `Identity.UserGroups.MaxPerTenant`, `Identity.IdentityProviders.MaxPerTenant`, `Identity.OAuthApps.MaxPerTenant` | `admin` (Administration) | `/overview` |
| **2. Entitlements** | `subscriptions.*`<br>`editions.*`<br>`features.*`<br>`billing.*`<br>`commissions.*`<br>`transactions.*`<br>`tenant-plans.*`<br>`tenant-feature-definitions.*`<br>`user-subscriptions.*`<br>`tenant_stripe_connect.*`<br>`leads.*`<br>`onboarding_questions.*`<br>`signup_content.*` | `EntitlementsStartupSeeder`, `EditionSeeder`, `FeatureSeeder`, `SubscriptionSeeder`, `ConnectSettingsSeeder`, `DevLeadSeeder`, `OnboardingQuestionSeeder`, `OnboardingRecommendationRuleSeeder`, `SignupWelcomeContentSeeder` | `Entitlements.Enabled`, `Entitlements.Features.Enabled`, `Entitlements.Editions.Enabled`, `Entitlements.Bundles.Enabled`, `Entitlements.Subscriptions.Enabled`, `Entitlements.Billing.Enabled`, `Entitlements.Billing.Export.Enabled`, `Entitlements.TenantOverrides.Enabled`, `Entitlements.TenantPlans.Enabled`, `Entitlements.UserSubscriptions.Enabled`, `Entitlements.StripeConnect.Enabled`, `Entitlements.TenantStripeConnect.Enabled`, `Entitlements.Commissions.Enabled`, `Entitlements.Analytics.Enabled`, `Entitlements.TenantGateways.Enabled`, `Entitlements.OnboardingEngine.Enabled` | **No enforcement code in backend:** `Entitlements.TenantPlans.MaxPerTenant`, `Entitlements.UserSubscriptions.MaxPerTenant` | `admin` (Administration) | `/my-subscription` |
| **3. Compliance** | `compliance_dashboard.*`<br>`compliance_regulations.*`<br>`compliance_dsr.*`<br>`compliance_consent.*`<br>`compliance_retention.*`<br>`compliance_data_inventory.*`<br>`compliance_reports.*` | `ComplianceModuleSeeder`, `RegulationProfileSeeder`, `ConsentPurposeSeeder`, `DataInventorySeeder`, `RetentionPolicySeeder` | `Compliance.Enabled`, `Compliance.Dsr.Enabled`, `Compliance.Consent.Enabled` | **No enforcement code in backend:** GDPR retention window limits (plans/overrides only check access boolean) | `compliance` (Compliance) | `/compliance` |
| **4. Communication** | `emails.*`<br>`notifications.*`<br>`message-templates.*` | `CommunicationModuleSeeder`, `MessageTemplateSeeder` | `Communication.Access` | **No enforcement code in backend:** `Communication.ManualEmails.MaxPerDay` (Seeded in editions but unsaved/unchecked during SMTP/SMS dispatch) | `admin` (Administration) | `/profile/notifications` |
| **5. Integrations** | `api_keys.*`<br>`webhooks.*` | `IntegrationsModuleSeeder` | `Integrations.Access` | **No enforcement code in backend:** Rate limiting per API Key (uses standard user-based rate limit middleware only) | `admin` (Administration) | `/settings/oauth-apps` |
| **6. Media** | `media.*` | `MediaModuleSeeder` | `Media.Access` | **No enforcement code in backend:** Total tenant storage limits and individual upload size limits are not verified in handlers | `admin` (Administration) | `/media` |
| **7. OrganizationCore**| `organization.*` | `OrganizationCoreModuleSeeder` | `OrganizationCore.Access` | **No enforcement code in backend:** Max business units/sites per tenant are not checked in commands | `admin` (Administration) (Backend-Only) | *Swagger Verification Only* |
| **8. PartyKernel** | `party.*`<br>`party_person.*`<br>`party_organization.*`<br>`party_role.*`<br>`party_relationship.*`<br>`contact_point.*`<br>`merge_candidate.*` | `PartyKernelModuleSeeder` | `PartyKernel.Access` | **No enforcement code in backend:** Max customer/payer profiles limits are not implemented | `party-kernel` (Party Kernel) | `/party-kernel` |
| **9. Hrms** | `staff_member.*`<br>`employment_record.*`<br>`staff_assignment.*`<br>`staff_competency.*`<br>`qualification.*`<br>`certification.*`<br>`staff_availability.*` | `HrmsModuleSeeder` | `Hrms.Access` | **No enforcement code in backend:** Max active staff profiles per tenant is unchecked | `hrms` (HRMS) | `/hrms` |
| **10. CustomFields** | `custom_field.*` | `CustomFieldsModuleSeeder` | `CustomFields.Access` | **No enforcement code in backend:** Max custom fields per entity type limits are not validated in handlers | `custom-fields` (CustomFields) | `/custom-fields` |
| **11. WorkManagement**| `work_item.*` | `WorkManagementModuleSeeder` | `WorkManagement.Access` | **No enforcement code in backend:** Max open tasks per tenant is unchecked in commands | `work-management` (Work Management) | `/work-items` |
| **12. Analytics** | `analytics.view` | `AnalyticsModuleSeeder` | `Analytics.Access` | **No enforcement code in backend:** Metric storage retention windows are not enforced by any retention job | `analytics` (Analytics) | `/analytics/events` |
| **13. Marketplace** | `marketplace.*` | `MarketplaceModuleSeeder`, `AppCategorySeeder` | `Marketplace.Access` | **No enforcement code in backend:** Developer payout and app transaction limits are deferred | `admin` (Administration) | `/marketplace` |
| **14. Plugins** | `plugins.*` | `PluginsStartupSeeder` | `Plugins.Access` | **No enforcement code in backend:** Plugin installation limits are not verified | `admin` (Administration) | `/plugins` |

---

## 2. Integration Alignment Flow

The diagram below illustrates the programmatic wiring chain ensuring frontend navigation and action gates correspond directly to backend security boundaries:

```mermaid
graph TD
    subgraph Frontend [Frontend Presentation & Security]
        A["Sidebar Menu (IModuleMenuProvider)"] -->|Declares Workspace Route| B["Next.js Route Page (page.tsx)"]
        B -->|Checks Permission Gate| C["usePermission Hook"]
        C -->|Validates Scope| D["API Axios Request"]
    end
    subgraph Backend [Backend Verification & Database]
        D -->|Validates JWT & Claims| E["API Controller ([PermissionRequired])"]
        E -->|Processes CQRS Command| F["AstraFlow Request Pipeline"]
        F -->|Enforces Feature Gating| G["FeatureCheckBehavior"]
        F -->|Enforces DB Transaction| H["UnitOfWork & DbContext"]
        H -->|Global Tenant Filter| I["ITenantAwareEntity Query Filter"]
        J["PermissionSeeder"] -->|Seeds Authorization Database| H
    end
    classDef highlight fill:#10b981,stroke:#047857,color:#fff;
    class I highlight;
```

---

## 3. Workspace Registration and Seeding Policy

1. **Smart Seeding Strategy**: Workspaces are declared by concrete implementations of `IModuleMenuProvider` inside each module's Infrastructure layer.
2. **De-duplication**: The `WorkspaceSeeder` runs dynamically on startup, aggregates all menu providers, groups by the unique `Key` attribute, and creates or updates system workspaces in the database.
3. **Preservation**: The sync algorithm preserves custom values modified by administrators on the live database (i.e. if `IsSystem = false` on a workspace or menu item, the seeder will skip updating it).
4. **Parity Check**: Any workspace added in the backend must be matched by a corresponding Next.js route group (e.g. `(workspace-hrms)`) to prevent routing errors or dead sidebar links.
