# SCRIPE Global Workspace, Route, Page, and Module Information Architecture Master Map

This document establishes the canonical route and workspace map of the SCRIPE Sports Operations OS frontend. It groups all App Router page components by route groups and maps them to their respective workspace containers, module owners, and access permission requirements.

---

## 1. Information Architecture Map

The Next.js frontend uses **Route Groups** to logically organize layout boundaries and workspace permissions without affecting the URL path.

```mermaid
graph TD
    subgraph Root [Next.js App Router root]
        R["src/app"] --> RG1["(auth) - Public Auth"]
        R --> RG2["(modules) - Workspace Core"]
        R --> RG3["(docs) - Technical Docs"]
        R --> RG4["(com-docs) - Commercial Docs"]
        R --> RG5["(hub) - Tenant Handoff"]
        R --> RG6["(studio) - Customizer Studio"]
    end
    subgraph Workspaces [Modules Workspace Groups]
        RG2 --> W1["(workspace-admin)"]
        RG2 --> W2["(workspace-billing)"]
        RG2 --> W3["(workspace-hrms)"]
        RG2 --> W4["(workspace-party-kernel)"]
        RG2 --> W5["(workspace-custom-fields)"]
        RG2 --> W6["(workspace-work-management)"]
        RG2 --> W7["(workspace-analytics)"]
        RG2 --> W8["(workspace-media)"]
        RG2 --> W9["(workspace-marketplace)"]
        RG2 --> W10["(workspace-plugins)"]
    end
```

---

## 2. Route & Workspace Page Catalog

The following catalog lists all physical directory routes, their corresponding public URLs, and the security rules governing access:

| Physical Directory Path | Public URL | Route Group | Module Owner | Required Permission Key |
| :--- | :--- | :--- | :--- | :--- |
| `src/app/(auth)/authorize/page.tsx` | `/authorize` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/change-password/page.tsx` | `/change-password` | `(auth)` | Identity | `*Authenticated Only (System Page)*` |
| `src/app/(auth)/dashboard-preview/page.tsx` | `/dashboard-preview` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/forgot-password/page.tsx` | `/forgot-password` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/login/page.tsx` | `/login` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/magic-link/page.tsx` | `/magic-link` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/not-authorized/page.tsx` | `/not-authorized` | `(auth)` | Identity | `*Public / Anonymous*` |
| `src/app/(auth)/privacy/page.tsx` | `/privacy` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/qr-approve/page.tsx` | `/qr-approve` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/reset-password/page.tsx` | `/reset-password` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/setup-account/page.tsx` | `/setup-account` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/signup/page.tsx` | `/signup` | `(auth)` | Entitlements | *Public / Anonymous* |
| `src/app/(auth)/signup/complete/page.tsx` | `/signup/complete` | `(auth)` | Entitlements | *Public / Anonymous* |
| `src/app/(auth)/signup/finalize/page.tsx` | `/signup/finalize` | `(auth)` | Entitlements | *Authenticated Only* |
| `src/app/(auth)/sso/callback/page.tsx` | `/sso/callback` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/sso/saml/callback/page.tsx` | `/sso/saml/callback` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/studio-preview/page.tsx` | `/studio-preview` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/terms/page.tsx` | `/terms` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(com-docs)/commercial/page.tsx` | `/commercial` | `(com-docs)` | Docs (Commercial) | *Public / Anonymous* |
| `src/app/(com-docs)/commercial/[...slug]/page.tsx` | `/commercial/[...slug]` | `(com-docs)` | Docs (Commercial) | *Public / Anonymous* |
| `src/app/(docs)/docs/page.tsx` | `/docs` | `(docs)` | Docs (Technical) | *Public / Anonymous* |
| `src/app/(docs)/docs/[...slug]/page.tsx` | `/docs/[...slug]` | `(docs)` | Docs (Technical) | *Public / Anonymous* |
| `src/app/(hub)/activate-workspace/page.tsx` | `/activate-workspace` | `(hub)` | Identity | *Authenticated Only (System Page)* |
| `src/app/(hub)/hub/page.tsx` | `/hub` | `(hub)` | Identity | *Authenticated Only (System Page)* |
| `src/app/(modules)/page.tsx` | `/` | `(modules)` | Identity | *Authenticated Only* |
| `src/app/(modules)/(workspace-admin)/admins/page.tsx` | `/admins` | `(modules) / (workspace-admin)` | Identity | `admins.view` |
| `src/app/(modules)/(workspace-admin)/analytics/page.tsx` | `/analytics` | `(modules) / (workspace-admin)` | Analytics | `analytics.view` |
| `src/app/(modules)/(workspace-admin)/analytics/events/page.tsx` | `/analytics/events` | `(modules) / (workspace-admin)` | Analytics | `analytics.view` |
| `src/app/(modules)/(workspace-admin)/audit/page.tsx` | `/audit` | `(modules) / (workspace-admin)` | Identity | `audit.view` |
| `src/app/(modules)/(workspace-admin)/communication/message-composer/page.tsx` | `/communication/message-composer` | `(modules) / (workspace-admin)` | Communication | `emails.view` |
| `src/app/(modules)/(workspace-admin)/communication/notifications/page.tsx` | `/communication/notifications` | `(modules) / (workspace-admin)` | Communication | `notifications.view` |
| `src/app/(modules)/(workspace-admin)/communication/templates/page.tsx` | `/communication/templates` | `(modules) / (workspace-admin)` | Communication | `message-templates.view` |
| `src/app/(modules)/(workspace-admin)/communication/templates/new/page.tsx` | `/communication/templates/new` | `(modules) / (workspace-admin)` | Communication | `message-templates.create` |
| `src/app/(modules)/(workspace-admin)/communication/templates/[id]/edit/page.tsx` | `/communication/templates/[id]/edit` | `(modules) / (workspace-admin)` | Communication | `message-templates.update` |
| `src/app/(modules)/(workspace-admin)/compliance/page.tsx` | `/compliance` | `(modules) / (workspace-admin)` | Compliance | `compliance_dashboard.view` |
| `src/app/(modules)/(workspace-admin)/compliance/consent/page.tsx` | `/compliance/consent` | `(modules) / (workspace-admin)` | Compliance | `compliance_consent.view` |
| `src/app/(modules)/(workspace-admin)/compliance/data-inventory/page.tsx` | `/compliance/data-inventory` | `(modules) / (workspace-admin)` | Compliance | `compliance_data_inventory.view` |
| `src/app/(modules)/(workspace-admin)/compliance/dsr/page.tsx` | `/compliance/dsr` | `(modules) / (workspace-admin)` | Compliance | `compliance_dsr.view` |
| `src/app/(modules)/(workspace-admin)/compliance/dsr/[id]/page.tsx` | `/compliance/dsr/[id]` | `(modules) / (workspace-admin)` | Compliance | `compliance_dsr.view` |
| `src/app/(modules)/(workspace-admin)/compliance/regulations/page.tsx` | `/compliance/regulations` | `(modules) / (workspace-admin)` | Compliance | `compliance_regulations.view` |
| `src/app/(modules)/(workspace-admin)/compliance/reports/page.tsx` | `/compliance/reports` | `(modules) / (workspace-admin)` | Compliance | `compliance_reports.view` |
| `src/app/(modules)/(workspace-admin)/compliance/reports/[id]/page.tsx` | `/compliance/reports/[id]` | `(modules) / (workspace-admin)` | Compliance | `compliance_reports.view` |
| `src/app/(modules)/(workspace-admin)/compliance/retention/page.tsx` | `/compliance/retention` | `(modules) / (workspace-admin)` | Compliance | `compliance_retention.view` |
| `src/app/(modules)/(workspace-admin)/customization/branding/page.tsx` | `/customization/branding` | `(modules) / (workspace-admin)` | Identity | `tenant_settings.view` |
| `src/app/(modules)/(workspace-admin)/customization/gallery/page.tsx` | `/customization/gallery` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-admin)/customization/menus/page.tsx` | `/customization/menus` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-admin)/customization/menus/customize/page.tsx` | `/customization/menus/customize` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-admin)/customization/themes/page.tsx` | `/customization/themes` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-admin)/integrations/apikeys/page.tsx` | `/integrations/apikeys` | `(modules) / (workspace-admin)` | Integrations | `api_keys.view` |
| `src/app/(modules)/(workspace-admin)/integrations/apikeys/[id]/page.tsx` | `/integrations/apikeys/[id]` | `(modules) / (workspace-admin)` | Integrations | `api_keys.view` |
| `src/app/(modules)/(workspace-admin)/integrations/webhooks/page.tsx` | `/integrations/webhooks` | `(modules) / (workspace-admin)` | Integrations | `webhooks.view` |
| `src/app/(modules)/(workspace-admin)/integrations/webhooks/[id]/page.tsx` | `/integrations/webhooks/[id]` | `(modules) / (workspace-admin)` | Integrations | `webhooks.view` |
| `src/app/(modules)/(workspace-admin)/overview/page.tsx` | `/overview` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only (System Page)*` |
| `src/app/(modules)/(workspace-admin)/recycle-bin/page.tsx` | `/recycle-bin` | `(modules) / (workspace-admin)` | Identity | `recycle_bin.view` |
| `src/app/(modules)/(workspace-admin)/roles/page.tsx` | `/roles` | `(modules) / (workspace-admin)` | Identity | `roles.view` |
| `src/app/(modules)/(workspace-admin)/roles/[id]/page.tsx` | `/roles/[id]` | `(modules) / (workspace-admin)` | Identity | `roles.view` |
| `src/app/(modules)/(workspace-admin)/security/page.tsx` | `/security` | `(modules) / (workspace-admin)` | Identity | `security.view` |
| `src/app/(modules)/(workspace-admin)/settings/page.tsx` | `/settings` | `(modules) / (workspace-admin)` | Identity | `*Authenticated Only (System Page)*` |
| `src/app/(modules)/(workspace-admin)/settings/identity-providers/page.tsx` | `/settings/identity-providers` | `(modules) / (workspace-admin)` | Identity | `identity-providers.view` |
| `src/app/(modules)/(workspace-admin)/settings/identity-providers/create/page.tsx` | `/settings/identity-providers/create` | `(modules) / (workspace-admin)` | Identity | `identity-providers.create` |
| `src/app/(modules)/(workspace-admin)/settings/identity-providers/[id]/page.tsx` | `/settings/identity-providers/[id]` | `(modules) / (workspace-admin)` | Identity | `identity-providers.view` |
| `src/app/(modules)/(workspace-admin)/settings/oauth-apps/page.tsx` | `/settings/oauth-apps` | `(modules) / (workspace-admin)` | Identity | `oauth-apps.view` |
| `src/app/(modules)/(workspace-admin)/settings/oauth-apps/create/page.tsx` | `/settings/oauth-apps/create` | `(modules) / (workspace-admin)` | Identity | `oauth-apps.create` |
| `src/app/(modules)/(workspace-admin)/settings/oauth-apps/[id]/page.tsx` | `/settings/oauth-apps/[id]` | `(modules) / (workspace-admin)` | Identity | `oauth-apps.view` |
| `src/app/(modules)/(workspace-admin)/settings/permissions/page.tsx` | `/settings/permissions` | `(modules) / (workspace-admin)` | Identity | `permissions.view` |
| `src/app/(modules)/(workspace-admin)/tenants/page.tsx` | `/tenants` | `(modules) / (workspace-admin)` | Identity | `tenants.view` |
| `src/app/(modules)/(workspace-admin)/tenants/create/page.tsx` | `/tenants/create` | `(modules) / (workspace-admin)` | Identity | `tenants.create` |
| `src/app/(modules)/(workspace-admin)/tenants/[id]/page.tsx` | `/tenants/[id]` | `(modules) / (workspace-admin)` | Identity | `tenants.view` |
| `src/app/(modules)/(workspace-admin)/user-groups/page.tsx` | `/user-groups` | `(modules) / (workspace-admin)` | Identity | `user-groups.view` |
| `src/app/(modules)/(workspace-admin)/user-groups/[id]/page.tsx` | `/user-groups/[id]` | `(modules) / (workspace-admin)` | Identity | `user-groups.view` |
| `src/app/(modules)/(workspace-admin)/users/page.tsx` | `/users` | `(modules) / (workspace-admin)` | Identity | `users.view` |
| `src/app/(modules)/(workspace-analytics)/dashboard/page.tsx` | `/dashboard` | `(modules) / (workspace-analytics)` | Analytics | `dashboard.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/analytics/page.tsx` | `/entitlements/analytics` | `(modules) / (workspace-billing)` | Entitlements | `analytics_revenue.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/billing-hub/page.tsx` | `/entitlements/billing-hub` | `(modules) / (workspace-billing)` | Entitlements | `billing_dashboard.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/commission-invoices/page.tsx` | `/entitlements/commission-invoices` | `(modules) / (workspace-billing)` | Entitlements | `commissions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/commission-ledger/page.tsx` | `/entitlements/commission-ledger` | `(modules) / (workspace-billing)` | Entitlements | `commissions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/commissions/page.tsx` | `/entitlements/commissions` | `(modules) / (workspace-billing)` | Entitlements | `commissions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/edition-categories/page.tsx` | `/entitlements/edition-categories` | `(modules) / (workspace-billing)` | Entitlements | `editions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/page.tsx` | `/entitlements/editions` | `(modules) / (workspace-billing)` | Entitlements | `editions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/compare/page.tsx` | `/entitlements/editions/compare` | `(modules) / (workspace-billing)` | Entitlements | `editions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/create/page.tsx` | `/entitlements/editions/create` | `(modules) / (workspace-billing)` | Entitlements | `editions.create` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/[id]/page.tsx` | `/entitlements/editions/[id]` | `(modules) / (workspace-billing)` | Entitlements | `editions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/[id]/edit/page.tsx` | `/entitlements/editions/[id]/edit` | `(modules) / (workspace-billing)` | Entitlements | `editions.update` |
| `src/app/(modules)/(workspace-billing)/entitlements/editions/[id]/overview/page.tsx` | `/entitlements/editions/[id]/overview` | `(modules) / (workspace-billing)` | Entitlements | `editions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/features/page.tsx` | `/entitlements/features` | `(modules) / (workspace-billing)` | Entitlements | `features.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/invoices/page.tsx` | `/entitlements/invoices` | `(modules) / (workspace-billing)` | Entitlements | `invoices.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/leads/page.tsx` | `/entitlements/leads` | `(modules) / (workspace-billing)` | Entitlements | `leads.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/onboarding/questions/page.tsx` | `/entitlements/onboarding/questions` | `(modules) / (workspace-billing)` | Entitlements | `onboarding_questions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/onboarding/rules/page.tsx` | `/entitlements/onboarding/rules` | `(modules) / (workspace-billing)` | Entitlements | `onboarding_questions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/overrides/[tenantId]/page.tsx` | `/entitlements/overrides/[tenantId]` | `(modules) / (workspace-billing)` | Entitlements | `features.override` |
| `src/app/(modules)/(workspace-billing)/entitlements/payouts/page.tsx` | `/entitlements/payouts` | `(modules) / (workspace-billing)` | Entitlements | `billing_manage` |
| `src/app/(modules)/(workspace-billing)/entitlements/platform-stripe/page.tsx` | `/entitlements/platform-stripe` | `(modules) / (workspace-billing)` | Entitlements | `platform_stripe.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/signup-content/page.tsx` | `/entitlements/signup-content` | `(modules) / (workspace-billing)` | Entitlements | `signup_content.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/subscriptions/[tenantId]/page.tsx` | `/entitlements/subscriptions/[tenantId]` | `(modules) / (workspace-billing)` | Entitlements | `subscriptions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-feature-definitions/page.tsx` | `/entitlements/tenant-feature-definitions` | `(modules) / (workspace-billing)` | Entitlements | `tenant-feature-definitions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-feature-definitions/create/page.tsx` | `/entitlements/tenant-feature-definitions/create` | `(modules) / (workspace-billing)` | Entitlements | `tenant-feature-definitions.create` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-feature-definitions/[id]/page.tsx` | `/entitlements/tenant-feature-definitions/[id]` | `(modules) / (workspace-billing)` | Entitlements | `tenant-feature-definitions.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-feature-definitions/[id]/edit/page.tsx` | `/entitlements/tenant-feature-definitions/[id]/edit` | `(modules) / (workspace-billing)` | Entitlements | `tenant-feature-definitions.update` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-plans/page.tsx` | `/entitlements/tenant-plans` | `(modules) / (workspace-billing)` | Entitlements | `tenant-plans.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-plans/compare/page.tsx` | `/entitlements/tenant-plans/compare` | `(modules) / (workspace-billing)` | Entitlements | `tenant-plans.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-plans/create/page.tsx` | `/entitlements/tenant-plans/create` | `(modules) / (workspace-billing)` | Entitlements | `tenant-plans.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-plans/[id]/page.tsx` | `/entitlements/tenant-plans/[id]` | `(modules) / (workspace-billing)` | Entitlements | `tenant-plans.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/tenant-plans/[id]/edit/page.tsx` | `/entitlements/tenant-plans/[id]/edit` | `(modules) / (workspace-billing)` | Entitlements | `tenant-plans.view` |
| `src/app/(modules)/(workspace-billing)/entitlements/user-subscriptions/page.tsx` | `/entitlements/user-subscriptions` | `(modules) / (workspace-billing)` | Entitlements | `user-subscriptions.view` |
| `src/app/(modules)/(workspace-billing)/my-payment-methods/page.tsx` | `/my-payment-methods` | `(modules) / (workspace-billing)` | Entitlements | `tenant_payment_gateways.view` |
| `src/app/(modules)/(workspace-billing)/my-stripe-account/page.tsx` | `/my-stripe-account` | `(modules) / (workspace-billing)` | Entitlements | `tenant_stripe_connect.view` |
| `src/app/(modules)/(workspace-billing)/my-subscription/page.tsx` | `/my-subscription` | `(modules) / (workspace-billing)` | Entitlements | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-billing)/payment-gateways/page.tsx` | `/payment-gateways` | `(modules) / (workspace-billing)` | Entitlements | `payment-gateways.manage` |
| `src/app/(modules)/(workspace-custom-fields)/custom-fields/page.tsx` | `/custom-fields` | `(modules) / (workspace-custom-fields)` | CustomFields | `custom_field.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/page.tsx` | `/hrms` | `(modules) / (workspace-hrms)` | HRMS | `staff_member.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/certifications/page.tsx` | `/hrms/certifications` | `(modules) / (workspace-hrms)` | HRMS | `certification.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/employment-records/page.tsx` | `/hrms/employment-records` | `(modules) / (workspace-hrms)` | HRMS | `employment_record.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/qualifications/page.tsx` | `/hrms/qualifications` | `(modules) / (workspace-hrms)` | HRMS | `qualification.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/staff-assignments/page.tsx` | `/hrms/staff-assignments` | `(modules) / (workspace-hrms)` | HRMS | `staff_assignment.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/staff-availabilities/page.tsx` | `/hrms/staff-availabilities` | `(modules) / (workspace-hrms)` | HRMS | `staff_availability.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/staff-competencies/page.tsx` | `/hrms/staff-competencies` | `(modules) / (workspace-hrms)` | HRMS | `staff_competency.view` |
| `src/app/(modules)/(workspace-hrms)/hrms/staff-members/page.tsx` | `/hrms/staff-members` | `(modules) / (workspace-hrms)` | HRMS | `staff_member.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/page.tsx` | `/marketplace` | `(modules) / (workspace-marketplace)` | Marketplace | `app_listings.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/categories/page.tsx` | `/marketplace/categories` | `(modules) / (workspace-marketplace)` | Marketplace | `app_listings.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/developers/page.tsx` | `/marketplace/developers` | `(modules) / (workspace-marketplace)` | Marketplace | `developer_profiles.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/financials/page.tsx` | `/marketplace/financials` | `(modules) / (workspace-marketplace)` | Marketplace | `app_purchases.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/my-earnings/page.tsx` | `/marketplace/my-earnings` | `(modules) / (workspace-marketplace)` | Marketplace | `app_purchases.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/my-profile/page.tsx` | `/marketplace/my-profile` | `(modules) / (workspace-marketplace)` | Marketplace | `developer_profiles.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/my-submissions/page.tsx` | `/marketplace/my-submissions` | `(modules) / (workspace-marketplace)` | Marketplace | `app_submissions.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/reviews/page.tsx` | `/marketplace/reviews` | `(modules) / (workspace-marketplace)` | Marketplace | `app_reviews.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/submissions/page.tsx` | `/marketplace/submissions` | `(modules) / (workspace-marketplace)` | Marketplace | `app_submissions.view` |
| `src/app/(modules)/(workspace-marketplace)/marketplace/[id]/page.tsx` | `/marketplace/[id]` | `(modules) / (workspace-marketplace)` | Marketplace | `app_listings.view` |
| `src/app/(modules)/(workspace-media)/media/page.tsx` | `/media` | `(modules) / (workspace-media)` | Media | `media.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/page.tsx` | `/party-kernel` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/contact-points/page.tsx` | `/party-kernel/contact-points` | `(modules) / (workspace-party-kernel)` | PartyKernel | `contact_point.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/merge-candidates/page.tsx` | `/party-kernel/merge-candidates` | `(modules) / (workspace-party-kernel)` | PartyKernel | `merge_candidate.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/parties/page.tsx` | `/party-kernel/parties` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/party-organizations/page.tsx` | `/party-kernel/party-organizations` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party_organization.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/party-people/page.tsx` | `/party-kernel/party-people` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party_person.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/party-relationships/page.tsx` | `/party-kernel/party-relationships` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party_relationship.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel/party-roles/page.tsx` | `/party-kernel/party-roles` | `(modules) / (workspace-party-kernel)` | PartyKernel | `party_role.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/catalog/page.tsx` | `/plugins/catalog` | `(modules) / (workspace-plugins)` | Plugins | `plugins_catalog.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/definitions/page.tsx` | `/plugins/definitions` | `(modules) / (workspace-plugins)` | Plugins | `plugins_definition.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/installed/page.tsx` | `/plugins/installed` | `(modules) / (workspace-plugins)` | Plugins | `plugins_installed.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/logs/page.tsx` | `/plugins/logs` | `(modules) / (workspace-plugins)` | Plugins | `plugins_execution_logs.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/[installationId]/page.tsx` | `/plugins/[installationId]` | `(modules) / (workspace-plugins)` | Plugins | `plugins_installed.view` |
| `src/app/(modules)/(workspace-plugins)/plugins/[installationId]/logs/page.tsx` | `/plugins/[installationId]/logs` | `(modules) / (workspace-plugins)` | Plugins | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-plugins)/plugins/[installationId]/settings/page.tsx` | `/plugins/[installationId]/settings` | `(modules) / (workspace-plugins)` | Plugins | `*Authenticated Only*` |
| `src/app/(modules)/(workspace-work-management)/work-items/page.tsx` | `/work-items` | `(modules) / (workspace-work-management)` | WorkManagement | `work_item.view` |
| `src/app/(studio)/customizer/page.tsx` | `/customizer` | `(studio)` | Identity | `tenant_settings.view` |

---

## 3. Workspace Grouping and IA Rationale

1. **Logical Separation**: Separate workspace groups (`(workspace-hrms)`, `(workspace-party-kernel)`, etc.) isolate feature areas completely. This allows developers to work inside independent directories and prevents CSS/Layout styling leakage between pages.
2. **Global Admin Grouping**: Administrative tools (`admins`, `users`, `roles`, `tenants`, `compliance`, `integrations`) are grouped together under `(workspace-admin)` to share a unified layout rail.
3. **Ecosystem Placement**: `Marketplace` and `Plugins` are grouped as independent workspaces (`(workspace-marketplace)` and `(workspace-plugins)` respectively) to support their deferred architecture rollout without cluttering administrative panels.

---

## 4. Route & Workspace Resolution Reference

To resolve potential menu, routing, or layout configuration conflicts, follow this canonical specification:

| Concept / Route | Primary Workspace / Layout | Module Owner | Access & Guard Behavior |
| :--- | :--- | :--- | :--- |
| **Communication Home Route** | `(workspace-admin)` / `/communication/notifications` | Communication | Requires `notifications.view`. Defaults to the user notifications view. There is no generic `/communication` route. |
| **Integrations Home Route** | `(workspace-admin)` / `/integrations/apikeys` | Integrations | Requires `api_keys.view` (for developers/keys) or `webhooks.view` (for webhooks). There is no root `/integrations` page. |
| **Analytics Routing** | `/analytics` maps to platform-wide metrics.<br>`/analytics/events` maps to raw event grids.<br>`/dashboard` maps to tenant dashboard. | Analytics | All routes require respective view permissions (`analytics.view` or `dashboard.view`). |
| **Entitlements Billing Hub** | `(workspace-billing)` / `/entitlements/billing-hub` | Entitlements | The admin workspace is at `/entitlements/*`. Tenant billing and self-subscription management use `/my-subscription`, `/my-payment-methods`, and `/entitlements/billing-hub`. |
| **Marketplace / Plugins** | `(workspace-marketplace)` and `(workspace-plugins)` | Marketplace / Plugins | Business-deferred. Their workspaces are kept isolated to avoid visual pollution of standard administrative layouts. |
| **`/overview` page** | `(workspace-admin)` / `/overview` | Identity | Serves as the global tenant landing dashboard for authenticated actors. |
| **`/setup-account` & `/signup`** | `(auth)` layout | Identity / Entitlements | Classified as **Public / Anonymous** in the `RouteGuard` configuration to permit self-service onboarding. |
| **`/privacy` & `/terms`** | `(auth)` layout | Identity | Classified as **Public / Anonymous** to ensure policy compliance before registration. |
| **`/activate-workspace` & `/hub`** | `(hub)` layout | Identity | Requires authenticated session. Guards handle redirection to complete onboarding or choose a workspace. |
