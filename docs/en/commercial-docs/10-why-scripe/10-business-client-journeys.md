# Business Client Journeys

Discover how small businesses, enterprises, and B2B2C operators build and scale their workspaces on the SCRIPE platform.

Every business has a unique growth story. SCRIPE is built to serve all of them — from a 50-person team onboarding in minutes, to a 10,000-employee enterprise with complex departmental hierarchies, to a telecom operator managing millions of their own end customers through a fully white-labeled SCRIPE workspace. This page walks through three distinct client journeys, showing exactly how each type of business subscribes, configures, and scales on SCRIPE.

## Journey 1: Small Business (50–200 Employees)

Small and medium businesses subscribe to SCRIPE via self-service and are operational within hours — no implementation consultants, no lengthy onboarding. The platform auto-provisions a workspace, guides the admin through module selection, and enables team invitations in a single flow. Within a day, the entire team can be onboarded, roles assigned, and core modules running in production.

### zap Self-Service Signup

Subscribe to SCRIPE online, receive instant workspace provisioning, and complete first-time setup through an intuitive guided wizard.

### users Team Workspace

Import your team via CSV or invite by email. Bulk role assignment and department grouping is available out of the box.

### shield Role Assignment

Choose from pre-built roles (Admin, Manager, Staff, Viewer) or create custom roles with granular permission controls.

### settings Module Configuration

Select up to 3 core modules from the SCRIPE catalog. Enable or disable features within each module with a single toggle.

### bar-chart-2 Built-in Analytics

Real-time dashboards showing user activity, module usage, and team productivity metrics — no additional BI tooling needed.

### message-square Standard Support

Email-based support with 48-hour response SLA, guided help docs, and access to the SCRIPE community Discord.

## Journey 2: Enterprise (500+ Employees)

Large enterprises require infrastructure that matches their organizational complexity. SCRIPE supports multi-department tenant hierarchies where each department can have its own branding, modules, and permissions, while still being centrally governed. Enterprise clients typically integrate with their existing SSO provider (Azure AD, Okta, SAML 2.0), enforce advanced RBAC at the field level, and require forensic audit trails for compliance.

### building Multi-Department Hierarchy

Model your entire org chart in SCRIPE. Parent tenants govern child departments with inherited settings and permission delegation.

### palette Per-Department Branding

Each department or business unit can have its own logo, color scheme, email templates, and custom domain — all managed from a central admin.

### key SSO Integration

Integrate with Azure Active Directory, Okta, Google Workspace, or any SAML 2.0 / OIDC provider. Users log in with corporate credentials.

### lock Advanced RBAC

Fine-grained role-based access control with field-level restrictions. Define who can see, edit, or export specific data columns.

### globe Multi-Region Deployment

Deploy SCRIPE across multiple geographic regions to meet data residency requirements. Each region can run a fully isolated instance.

### file-text Forensic Audit Trail

4-source audit pipeline capturing HTTP requests, entity changes, security events, and business operations — all in real-time.

## Journey 3: B2B2C Operator (Managing Your Own Customers)

The most powerful SCRIPE use case is the B2B2C model. In this journey, your business subscribes to SCRIPE and uses it as the operational backbone for managing your own customers. Think of a telecom company managing subscriber accounts, a fintech firm managing client portfolios, or a healthcare provider managing patient records — all through a fully white-labeled SCRIPE workspace that their end customers experience as a completely branded product.

### users End-Customer Management

Your customers become tenants or users within your SCRIPE workspace. Full lifecycle management: onboard, suspend, upgrade, and offboard customers at scale.

### layout Full White-Label Experience

Your customers see only your brand. Custom domain, logo, color scheme, email templates, and login page — SCRIPE is completely invisible to end users.

### credit-card Customer Billing & Subscriptions

Manage your own subscription tiers for your customers using SCRIPE's Entitlements module. Define what features each of your plans includes.

### bell Customer Notifications

Branded email and in-app notifications flow from your domain. Use the Scriban template engine for rich bilingual customer communications.

### trending-up Operator Analytics

Monitor which of your customers are most active, which features they use, and where they need support — with tenant-scoped telemetry dashboards.

### plug Embedded API & SDK

Expose SCRIPE functionality to your own frontend or mobile app via REST APIs. Build completely custom customer experiences on top of the SCRIPE engine.

## Tier Capability Comparison

The table below summarizes what each business client type gets from their SCRIPE subscription. All tiers use the same production-grade infrastructure — only the feature scope, user limits, and support levels differ.

| Capability | Small Business (50-200 users) | Enterprise (500+ users) | B2B2C Operator |
| --- | --- | --- | --- |
| Tenant Hierarchy | Flat workspace | Multi-department hierarchy | Multi-tier (operator + end customers) |
| User Limit | Up to 200 | Unlimited | Unlimited + customer accounts |
| Branding | Shared platform branding | Per-department custom branding | Full white-label + custom domain |
| SSO / Identity | Email + 2FA | SSO (SAML, OIDC, Azure AD) | SSO + customer identity federation |
| RBAC Complexity | Role-based (5–10 roles) | Advanced RBAC + field-level security | Operator roles + end-user permission matrix |
| Modules Available | Up to 10 modules | All modules | All modules + customer-facing portals |
| API Access | Standard REST API | Full API + webhooks + audit | Full API + embedded SDKs + reseller APIs |
| Support Level | Standard (email) | Dedicated SLA + 4h response | White-glove + on-site incubation |
| Compliance | Basic audit trail | GDPR, SOX, HIPAA-ready | Full compliance suite + DPA agreements |
| Custom Domain | Optional add-on | Included | Mandatory (own branding) |

## Standard Onboarding Journey

Regardless of company size, all SCRIPE business clients follow the same core onboarding journey. The steps are designed to be self-service for small businesses and guided by the SCRIPE onboarding team for enterprise and B2B2C operators.

**Business Client Onboarding Journey**

```mermaid
graph TD
    signup(["Subscribe to SCRIPE Plan"])
    workspace(["Workspace Provisioned (auto)"])
    admin["Admin Account & First Login"]
    modules(["Select & Configure Modules"])
    users["Invite Team / Import Users"]
    roles{{"Assign Roles & Permissions"}}
    branding(["Configure Branding & Domain"])
    golive(["Go Live — Production Ready!"])
    signup --> workspace
    workspace --> admin
    admin --> modules
    modules --> users
    users --> roles
    roles --> branding
    branding --> golive
```

> [!TIP]
> Not sure which journey fits your business? Book a 30-minute discovery call with the SCRIPE team. We will map your organizational structure, compliance requirements, and growth trajectory to the optimal subscription tier — at no cost.

---

## See Also

- [Why Choose SCRIPE?](../../commercial-docs/10-why-scripe)
- [Enterprise Multi-Tenancy](../../commercial-docs/12-enterprise)
- [Workspace Tours](../../commercial-docs/10-why-scripe)

