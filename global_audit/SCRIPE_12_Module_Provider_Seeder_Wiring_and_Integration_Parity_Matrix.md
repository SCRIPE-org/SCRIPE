# SCRIPE 12-Module Provider, Seeder, Wiring, and Integration Parity Matrix

This document presents the integration wiring and runtime parity mapping for all 12 active modules in the SCRIPE modular monolith, verifying that each module is fully bound across backend layers, providers, database seeders, feature flags, menus, and frontend routes.

---

## 1. Global Integration Parity Matrix

The following table documents the exact runtime wiring of each active module across the backend-to-frontend chain:

| Module | Permission Keys | Seeder Classes | Feature Flags | Quotas Enforced | Menu Workspace | Home Route |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Identity** | `users.{view,create,update,delete}`<br>`roles.{manage}` | `DatabaseSeeder`, `PermissionSeeder`, `WorkspaceSeeder`, `MenuItemSeeder` | *Core system (Not Gated)* | Max active sessions, password strength | `admin` (Administration) | `/overview` |
| **2. Entitlements** | `subscriptions.{view,edit}`<br>`editions.manage` | `EditionSeeder`, `FeatureSeeder`, `SubscriptionSeeder`, `ConnectSettingsSeeder` | `Entitlements.Access` | Feature gates, trial expiry dates | `admin` (Administration) | `/my-subscription` |
| **3. Compliance** | `compliance_dsr`, `compliance_consent`, `compliance_reports` | `ComplianceModuleSeeder`, `RegulationProfileSeeder`, `ConsentPurposeSeeder` | `Compliance.Enabled`, `Compliance.Dsr.Enabled`, `Compliance.Consent.Enabled` | GDPR retention window limits | `compliance` (Compliance) | `/compliance` |
| **4. Communication** | `messages.{view,send}`<br>`templates.manage` | `CommunicationModuleSeeder`, `MessageTemplateSeeder` | `Communication.Access` | Daily email/SMS send limits | `admin` (Administration) | `/profile/notifications` |
| **5. Integrations** | `apikeys.{view,manage}`<br>`webhooks.manage` | `IntegrationsModuleSeeder` | `Integrations.Access` | Rate limiting per API Key | `admin` (Administration) | `/settings/oauth-apps` |
| **6. Media** | `media.{upload,download,delete}` | `MediaModuleSeeder` | `Media.Access` | Max total storage, max file upload size | `admin` (Administration) | `/media` |
| **7. OrganizationCore**| `organization.{view,create,update}` | `OrganizationCoreModuleSeeder` | `OrganizationCore.Access` | Max business units/sites per tenant | `admin` (Administration) (Backend-Only) | *Swagger Verification Only* |
| **8. PartyKernel** | `parties.{view,create,update,delete}`<br>`parties.merge` | `PartyKernelModuleSeeder` | `PartyKernel.Access` | Max customer/payer profiles | `party-kernel` (Party Kernel) | `/party-kernel` |
| **9. Hrms** | `hrms.staff.{view,create,update,delete}` | `HrmsModuleSeeder` | `Hrms.Access` | Max active staff profiles per tenant | `hrms` (HRMS) | `/hrms` |
| **10. CustomFields** | `custom-fields.{view,create,update,delete}` | `CustomFieldsModuleSeeder` | `CustomFields.Access` | Max custom fields per entity type | `custom-fields` (CustomFields) | `/custom-fields` |
| **11. WorkManagement**| `work-items.{view,create,update,delete}` | `WorkManagementModuleSeeder` | `WorkManagement.Access` | Max open tasks per tenant | `work-management` (Work Management) | `/work-items` |
| **12. Analytics** | `analytics-events.view` | `AnalyticsModuleSeeder` | `Analytics.Access` | Metric storage retention window | `analytics` (Analytics) | `/analytics/events` |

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
