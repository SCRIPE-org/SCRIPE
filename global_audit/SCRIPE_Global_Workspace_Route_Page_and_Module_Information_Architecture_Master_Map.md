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
| **Authentication & Flow** | | | | |
| `src/app/(auth)/login` | `/login` | `(auth)` | Identity | *Public / Anonymous* |
| `src/app/(auth)/signup` | `/signup` | `(auth)` | Entitlements | *Public / Anonymous* |
| `src/app/(hub)/hub` | `/hub` | `(hub)` | Identity | `dashboard` (Authenticated) |
| `src/app/(hub)/activate-workspace` | `/activate-workspace` | `(hub)` | Entitlements | `dashboard` (Authenticated) |
| **Administration Workspace** | | | | |
| `src/app/(modules)/(workspace-admin)/overview` | `/overview` | `(workspace-admin)` | Identity | `dashboard` |
| `src/app/(modules)/(workspace-admin)/users` | `/users` | `(workspace-admin)` | Identity | `users.view` |
| `src/app/(modules)/(workspace-admin)/admins` | `/admins` | `(workspace-admin)` | Identity | `admins.view` |
| `src/app/(modules)/(workspace-admin)/roles` | `/roles` | `(workspace-admin)` | Identity | `roles.manage` |
| `src/app/(modules)/(workspace-admin)/tenants` | `/tenants` | `(workspace-admin)` | Identity | `tenants.view` |
| `src/app/(modules)/(workspace-admin)/compliance` | `/compliance` | `(workspace-admin)` | Compliance | `compliance_dashboard` |
| `src/app/(modules)/(workspace-admin)/compliance/dsr` | `/compliance/dsr` | `(workspace-admin)` | Compliance | `compliance_dsr` |
| `src/app/(modules)/(workspace-admin)/compliance/consent` | `/compliance/consent` | `(workspace-admin)` | Compliance | `compliance_consent` |
| `src/app/(modules)/(workspace-admin)/compliance/data-inventory` | `/compliance/data-inventory`| `(workspace-admin)` | Compliance | `compliance_data_inventory` |
| `src/app/(modules)/(workspace-admin)/compliance/retention` | `/compliance/retention` | `(workspace-admin)` | Compliance | `compliance_retention` |
| `src/app/(modules)/(workspace-admin)/compliance/regulations` | `/compliance/regulations` | `(workspace-admin)` | Compliance | `compliance_regulations` |
| `src/app/(modules)/(workspace-admin)/integrations` | `/settings/oauth-apps` | `(workspace-admin)` | Integrations | `apikeys.view` |
| `src/app/(modules)/(workspace-admin)/communication` | `/settings/communication` | `(workspace-admin)` | Communication | `templates.manage` |
| `src/app/(modules)/(workspace-admin)/recycle-bin` | `/recycle-bin` | `(workspace-admin)` | Identity | `recycle_bin` |
| **Billing Workspace** | | | | |
| `src/app/(modules)/(workspace-billing)/my-subscription` | `/my-subscription` | `(workspace-billing)` | Entitlements | `dashboard` (Tenant Owner) |
| `src/app/(modules)/(workspace-billing)/my-payment-methods` | `/my-payment-methods` | `(workspace-billing)` | Entitlements | `tenant_payment_gateways` |
| `src/app/(modules)/(workspace-billing)/my-stripe-account` | `/my-stripe-account` | `(workspace-billing)` | Entitlements | `tenant_stripe_connect` |
| `src/app/(modules)/(workspace-billing)/entitlements` | `/entitlements` | `(workspace-billing)` | Entitlements | `editions.manage` |
| **Operational Workspaces** | | | | |
| `src/app/(modules)/(workspace-hrms)/hrms` | `/hrms` | `(workspace-hrms)` | HRMS | `hrms.staff.view` |
| `src/app/(modules)/(workspace-party-kernel)/party-kernel` | `/party-kernel` | `(workspace-party-kernel)`| PartyKernel | `parties.view` |
| `src/app/(modules)/(workspace-custom-fields)/custom-fields`| `/custom-fields` | `(workspace-custom-fields)`| CustomFields | `custom-fields.view` |
| `src/app/(modules)/(workspace-work-management)/work-management` | `/work-items` | `(workspace-work-management)`| WorkManagement | `work-items.view` |
| `src/app/(modules)/(workspace-analytics)/dashboard` | `/analytics` | `(workspace-analytics)` | Analytics | `analytics` |
| `src/app/(modules)/(workspace-media)/media` | `/media` | `(workspace-media)` | Media | `media` |
| **Marketplace & Plugins (Ecosystem)** | | | | |
| `src/app/(modules)/(workspace-marketplace)/marketplace` | `/marketplace` | `(workspace-marketplace)`| Marketplace (Unfinished) | `marketplace.access` |
| `src/app/(modules)/(workspace-plugins)/plugins` | `/plugins` | `(workspace-plugins)`| Plugins (Unfinished) | `plugins.access` |
| **Documentation & Studio** | | | | |
| `src/app/(docs)/docs` | `/docs` | `(docs)` | Docs (Technical) | *Public / Authenticated* |
| `src/app/(com-docs)/com-docs` | `/com-docs` | `(com-docs)` | Docs (Commercial) | *Public / Authenticated* |
| `src/app/(studio)/customizer` | `/customizer` | `(studio)` | Identity | `tenant_settings` |

---

## 3. Workspace Grouping and IA Rationale

1. **Logical Separation**: Separate workspace groups (`(workspace-hrms)`, `(workspace-party-kernel)`, etc.) isolate feature areas completely. This allows developers to work inside independent directories and prevents CSS/Layout styling leakage between pages.
2. **Global Admin Grouping**: Administrative tools (`admins`, `users`, `roles`, `tenants`, `compliance`, `integrations`) are grouped together under `(workspace-admin)` to share a unified layout rail.
3. **Ecosystem Placement**: `Marketplace` and `Plugins` are grouped as independent workspaces (`(workspace-marketplace)` and `(workspace-plugins)` respectively) to support their deferred architecture rollout without cluttering administrative panels.
