# Getting Started Journey

End-to-end journey from initial repository clone to spinning up multi-tenant infrastructure and logging into SCRIPE Studio.

Experience a comprehensive walkthrough bootstrapping the complete SCRIPE ecosystem, verifying health checks, and provisioning your first tenant.

> [!TIP]
> **Quick Start Note**
> 
> Ensure Docker Desktop is running before launching developer infrastructure services.

## Step 1: Developer CLI & Local Platform Boot

Clone the repository, boot PostgreSQL, Redis, MinIO, RabbitMQ, and launch development servers.

<!-- Terminal -->
```bash
# 1. Clone the repository and initialize environment configurations
git clone https://github.com/scripe/scripe.git && cd scripe

# 2. Run developer bootstrap to spin up PostgreSQL, Redis, MinIO & RabbitMQ
scripe dev init --with-infrastructure

# 3. Apply baseline database schema migrations across all modular monolith layers
scripe dev db migrate

# 4. Start frontend and backend concurrently with hot reloading
scripe dev start
```

## Step 2: Exploring Swagger, API Playground & CLI Tools

Access Swagger documentation, verify cluster readiness probes, and interact with the CLI tool suite.

### Terminal SCRIPE CLI

Powerful command-line tooling for module generation, migrations, and developer workflows.

### Code Swagger & OpenAPI

Interactive REST API explorer detailing endpoints, authentication, and request schemas.

### Activity Readiness Probes

Live health checking monitoring PostgreSQL, Redis, RabbitMQ, and MinIO availability.

<!-- Health Verification Probe -->
```bash
# Inspect cluster readiness and individual component health
curl -X GET http://localhost:5000/health/ready

# Response:
# {
#   "status": "Healthy",
#   "totalDuration": "00:00:00.0124",
#   "entries": {
#     "postgres": { "status": "Healthy", "duration": "00:00:00.003" },
#     "redis": { "status": "Healthy", "duration": "00:00:00.001" },
#     "rabbitmq": { "status": "Healthy", "duration": "00:00:00.002" },
#     "minio": { "status": "Healthy", "duration": "00:00:00.004" }
#   }
# }
```

## Step 3: Super-Admin First Login & Security Setup

Create or authenticate the root platform super-administrator account with mandatory two-factor authentication.

> [!WARNING]
> **MFA Security Requirement**
> 
> Platform SuperAdmin roles strictly require time-based one-time password (TOTP) verification for all write actions.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Prerequisite: Defining Editions & Entitlements

Establish commercial editions, feature gates, and resource quota constraints via the Entitlements module.

<!-- Create Commercial Edition (POST /api/v1/entitlements/editions) -->
```json
{
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "description": "Full access to multi-campus venue operations, dynamic surge pricing, double-entry ledger, and workforce HRMS.",
  "monthlyPrice": 599.00,
  "annualPrice": 5990.00,
  "currency": "USD",
  "features": [
    { "key": "venue.operations", "isEnabled": true },
    { "key": "catalog.pricing", "isEnabled": true },
    { "key": "finance.ledger", "isEnabled": true },
    { "key": "hrms.workforce", "isEnabled": true },
    { "key": "customfields.encrypted", "isEnabled": true },
    { "key": "compliance.dsr", "isEnabled": true }
  ],
  "quotas": {
    "maxVenues": 50,
    "maxCoaches": 500,
    "maxMonthlyBookings": 50000,
    "storageGb": 500
  }
}
```

<!-- Edition Response Output (Copy editionId for Step 4) -->
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "status": "Active",
  "createdAt": "2026-10-03T12:00:00Z"
}
```

## Step 4: Multi-Tenant Provisioning & Domain Binding

Provision tenant organizations, assign commercial tiers, configure custom subdomains, and isolate data schemas.

<!-- Tenant Provisioning Payload (POST /api/v1/tenancy/tenants) -->
```json
{
  "name": "Acme Athletics Worldwide",
  "identifier": "acme-athletics",
  "customDomain": "portal.acmeathletics.com",
  "editionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "adminEmail": "director@acmeathletics.com",
  "timeZone": "America/New_York",
  "currency": "USD",
  "isolationMode": "SharedDatabaseTenantSchema"
}
```

## Step 5: 5-Tier Organizational Hierarchy

Model business units, regional branches, departments, cost centers, and teams in the Organization Core.

<!-- Organization Core Topology (/api/v1/legal-entities, /api/v1/business-units, /api/v1/branches, /api/v1/departments, /api/v1/teams) -->
```json
{
  "organization": {
    "name": "Acme Global Sports Corporation",
    "businessUnits": [
      {
        "name": "North American Athletics",
        "code": "BU-NA",
        "departments": [
          {
            "name": "East Coast Facilities",
            "costCenters": [
              {
                "code": "CC-NY-ARENA",
                "budgetAmount": 1500000.00,
                "teams": [
                  { "name": "Facility Maintenance Team", "leadEmail": "ops.lead@acmeathletics.com" },
                  { "name": "Coaching & Training Staff", "leadEmail": "coaching.head@acmeathletics.com" }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## Step 6: Visual Branding & Studio Login Customization

Customize color palettes, typography, organization logos, and authentication split-panel layouts.

<!-- Tenant Studio Branding (PUT /api/v1/tenancy/branding) -->
```json
{
  "primaryColorHex": "#0ea5e9",
  "accentColorHex": "#f59e0b",
  "logoLightUrl": "https://assets.acmeathletics.com/brand/logo-light.svg",
  "logoDarkUrl": "https://assets.acmeathletics.com/brand/logo-dark.svg",
  "fontFamily": "Inter, system-ui, sans-serif",
  "borderRadius": "0.5rem",
  "loginLayout": "SplitPanelWithHeroImage",
  "customCssTokens": {
    "--brand-gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)"
  }
}
```

---

## See Also

- [Quick Start](../../technical-docs/01-get-started)
- [Authentication](../../technical-docs/03-module-identity)
- [Multi-Tenancy](../../technical-docs/03-module-identity)
- [Enterprise Platform Configuration (appsettings.json)](../../technical-docs/23-infrastructure)

