---
title: "Enterprise Multi-Tenancy"
description: "Military-grade enterprise multi-tenancy featuring strict row-level isolation, infinite hierarchical inheritance, and massive per-tenant configuration overrides."
category: "commercial-enterprise"
order: 1
last_updated: "2026-03-16"
lang: "en"
slug: "commercial/multi-tenancy"
health_score: 90
health_grade: "Excellent"
---

# Enterprise Multi-Tenancy

Military-grade enterprise multi-tenancy featuring strict row-level isolation, infinite hierarchical inheritance, and massive per-tenant configuration overrides.

NEXORA was engineered for B2B scale. It provides a true, hierarchical multi-tenant architecture that allows you to confidently host Fortune 500 clients within the same global deployment while guaranteeing absolute cryptographic isolation.

## Mathematically Provable Isolation

We abandoned the risky 'shared-database, soft-delete' approach. NEXORA implements strict, row-level discriminator tenancy physically enforced by the Entity Framework global query filters. Developers literally cannot query another tenant's data, eliminating the most devastating class of SaaS vulnerabilities.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## The Isolation Guarantee

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Autonomous Tenant Overrides

Multi-tenancy goes far beyond data segregation. Every tenant in the system operates as an autonomous virtual application. They can independently define language defaults, feature flags, UI themes, and webhook subscriptions without impacting the global cluster.

### globe White-Label Deep Branding

Tenants can inject custom CSS variables, brand assets, and custom email domains transparently.

### shield Tenant-Specific Cryptography

Allow tenants to dictate their own password complexities, JWT lifetimes, and MFA requirements.

### zap Dynamic Feature Toggles

Granularly enable or disable specific platform modules on a strictly per-tenant basis.

### key Edition-Based Plan Management

Assign tenants to editions (plans) via the Entitlements module, with per-tenant feature overrides, subscription lifecycle management, and automatic quota enforcement.

## Frictionless White-Labeling

Deliver a premium, bespoke experience. Our architecture allows every route, email template, and React component to seamlessly adapt to the specific branding requirements of the currently authenticated tenant.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Hierarchical Control Plane

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Custom Domain Management

Each tenant automatically receives a branded subdomain at creation (e.g. acme.yourplatform.com), and can add unlimited custom domains (e.g. app.acme.com) with full DNS ownership verification. The entire domain system is driven purely by configuration — changing the platform domain, CNAME target, and verification prefix requires zero code changes.

### globe Auto-Generated Subdomains

Every tenant instantly receives a branded subdomain ({code}.{PlatformDomain}) at creation — always verified, always active, zero manual setup required.

### link Custom Domain Mapping

Tenants can bring their own domains (e.g. app.acme.com) for a fully white-labeled experience. Custom domains are added via API or the admin panel.

### shield DNS Ownership Verification

Cryptographic domain ownership verification via CNAME and TXT DNS records. Tamper-proof verification tokens ensure no domain can be hijacked.

### settings Zero-Code Configuration

The entire domain system is driven by appsettings.json — platform domain, CNAME target, verification prefix, and token format. No recompilation needed.

### zap Primary Domain Selection

Admins can designate any verified domain as primary. The primary domain is used for canonical URLs, email branding, and OAuth redirect resolution.

### key Instant Platform Rebranding

Rebrand the entire platform by changing 4 config values. All existing tenants, DNS instructions, and verification tokens automatically adapt.

### Enterprise White-Label Domain Architecture

The custom domain system enables true B2B white-labeling where your platform clients present your SaaS product under their own brand domain. The admin panel provides guided DNS setup instructions with copy-to-clipboard actions, and the verification flow is self-service — no support tickets required.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### Domain Management API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> B2B SaaS super-power: Your enterprise clients can bring their own custom domains, set them as primary, and present your platform to their end-users under their own corporate brand — all self-service from the admin panel.

---

## See Also

- [Granular Access Control](../../commercial-docs/12-enterprise)
- [Audit & Compliance Engine](../../commercial-docs/12-enterprise)

