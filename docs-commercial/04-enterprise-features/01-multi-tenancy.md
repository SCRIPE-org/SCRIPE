# Multi-Tenancy

## What is Multi-Tenancy?

Multi-tenancy allows a single NEXORA deployment to serve multiple independent organizations (tenants), each with complete data isolation and customization.

## Key Features

### Complete Data Isolation
Every database query is automatically filtered by tenant. An admin in Tenant A can **never** access Tenant B's data — even through direct API calls.

### Tenant Hierarchy
- **Parent tenants** can manage child tenants
- **Child tenants** operate independently
- Multi-level nesting supported (parent → child → grandchild)

### Per-Tenant Customization

| Feature | Customizable? | How |
|---------|--------------|-----|
| Logo & Branding | ✅ | Upload via admin panel |
| Menu Structure | ✅ | Hide/rename/reorder menu items |
| Available Permissions | ✅ | Tenant permission sets |
| Available Modules | ✅ | Module activation per tenant |
| Admin Limits | ✅ | Configurable max admin count |
| User Limits | ✅ | Configurable max user count |

### White-Label Deployment
Each tenant can have:
- Custom logo and branding
- Unique subdomain
- Customized navigation menu
- Tailored permission sets

## Use Cases

| Scenario | How NEXORA Helps |
|----------|-----------------|
| **MSP managing clients** | Each client is a tenant with isolated data |
| **Multi-branch company** | Each branch is a child tenant |
| **SaaS provider** | Each subscriber is an independent tenant |
| **Franchise network** | HQ is parent tenant, locations are children |
