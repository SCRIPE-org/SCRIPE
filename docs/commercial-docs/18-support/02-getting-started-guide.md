---
title: "Enterprise Deployment Guide"
description: "From clone to production. The definitive, step-by-step masterclass to deploying the NEXORA architectural foundation."
category: "commercial-support"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/getting-started-guide"
health_score: 60
health_grade: "Good"
---

# Enterprise Deployment Guide

From clone to production. The definitive, step-by-step masterclass to deploying the NEXORA architectural foundation.

Time to value is the only metric that matters. This comprehensive guide accelerates your engineering team from pulling the repository to successfully executing their first authenticated API invocation against a fully seeded database in under 15 minutes.

## System Prerequisites

| commercial.gettingStartedGuide.tblPrereqHeader1 | commercial.gettingStartedGuide.tblPrereqHeader2 | commercial.gettingStartedGuide.tblPrereqHeader3 |
| --- | --- | --- |
| commercial.gettingStartedGuide.tblPrereqR1C1 | commercial.gettingStartedGuide.tblPrereqR1C2 | commercial.gettingStartedGuide.tblPrereqR1C3 |
| commercial.gettingStartedGuide.tblPrereqR2C1 | commercial.gettingStartedGuide.tblPrereqR2C2 | commercial.gettingStartedGuide.tblPrereqR2C3 |
| commercial.gettingStartedGuide.tblPrereqR3C1 | commercial.gettingStartedGuide.tblPrereqR3C2 | commercial.gettingStartedGuide.tblPrereqR3C3 |
| commercial.gettingStartedGuide.tblPrereqR4C1 | commercial.gettingStartedGuide.tblPrereqR4C2 | commercial.gettingStartedGuide.tblPrereqR4C3 |
| commercial.gettingStartedGuide.tblPrereqR5C1 | commercial.gettingStartedGuide.tblPrereqR5C2 | commercial.gettingStartedGuide.tblPrereqR5C3 |
| commercial.gettingStartedGuide.tblPrereqR6C1 | commercial.gettingStartedGuide.tblPrereqR6C2 | commercial.gettingStartedGuide.tblPrereqR6C3 |

## The 15-Minute Quick Start

### Step 1: 1. Toolchain Verification

Ensure the .NET 9 SDK, Node.js 20+, and your preferred Docker engine are installed and globally accessible on your development machine.

### Step 2: 2. Automated Bootstrapping

Execute the proprietary NEXORA initialization script. This automatically provisions local development certificates, executes initial EF Core migrations, and seeds the root SuperAdmin tenant.

### Step 3: 3. Concurrent Service Launch

Launch the backend API and Next.js frontend concurrently using the provided Docker Compose topology or native IDE launch profiles.

### Step 4: 4. Cryptographic Authentication

Authenticate against the Swagger UI or Postman collection using the generated SuperAdmin credentials to acquire your first JWT.

### Step 5: 5. Module Generation

Utilize the NEXORA CLI to immediately generate your first custom business module, seamlessly extending the core architecture.

## Scaffolding Your First Bounded Context

<!-- Create Your First Module -->
```bash
# 1. Use NEXORA CLI to scaffold
nexora new-module --name "MyFirstModule"

# 2. Run both backend and frontend
nexora dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## Solution Topography

<!-- Repository Structure -->
```text
NEXORA/
├── NEXORA-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── NEXORA-Frontend/         # Next.js 16 frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # Next.js routing
│   └── package.json
│
└── tools/nexora-cli/        # CLI scaffolding tool
```

## Environment Initialization

| commercial.gettingStartedGuide.tblCredHeader1 | commercial.gettingStartedGuide.tblCredHeader2 |
| --- | --- |
| commercial.gettingStartedGuide.tblCredR1C1 | commercial.gettingStartedGuide.tblCredR1C2 |
| commercial.gettingStartedGuide.tblCredR2C1 | commercial.gettingStartedGuide.tblCredR2C2 |
| commercial.gettingStartedGuide.tblCredR3C1 | commercial.gettingStartedGuide.tblCredR3C2 |
| commercial.gettingStartedGuide.tblCredR4C1 | commercial.gettingStartedGuide.tblCredR4C2 |
| commercial.gettingStartedGuide.tblCredR5C1 | commercial.gettingStartedGuide.tblCredR5C2 |
| commercial.gettingStartedGuide.tblCredR6C1 | commercial.gettingStartedGuide.tblCredR6C2 |

> [!WARNING]
> Important: Never commit sensitive connection strings or JWT secrets to source control. Always utilize Azure Key Vault, AWS Secrets Manager, or HashiCorp Vault for production deployments.

## Architectural Next Steps

1. commercial.gettingStartedGuide.lstNextI1
2. commercial.gettingStartedGuide.lstNextI2
3. commercial.gettingStartedGuide.lstNextI3
4. commercial.gettingStartedGuide.lstNextI4
5. commercial.gettingStartedGuide.lstNextI5
6. commercial.gettingStartedGuide.lstNextI6

---

## See Also

- [Documentation & Technical Training](../../commercial-docs/18-support)
- [FAQ](../../commercial-docs/18-support)

