---
title: "Quick Start"
description: "Get NEXORA running locally in under 5 minutes with backend, frontend, and verification steps."
category: "get-started"
order: 3
last_updated: "2026-02-19"
lang: "en"
slug: "get-started/quick-start"
health_score: 60
health_grade: "Good"
---

# Quick Start

Get NEXORA running locally in under 5 minutes with backend, frontend, and verification steps.

This guide walks you through starting both the backend API server and the frontend development server, then verifying everything works with health checks and API tests.

## Start the Backend

### Step 1: Restore Dependencies

Restore all NuGet packages for the solution.

```bash
cd NEXORA-Backend
dotnet restore
```

### Step 2: Apply Migrations

Run Entity Framework migrations to create or update the database schema.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: Run the API Server

Start the backend API server on https://localhost:5001.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> The API server will start on https://localhost:5001 by default. Swagger UI is available at /swagger in development mode.

## Start the Frontend

### Step 1: Install Dependencies

Install all npm dependencies using pnpm for faster, disk-efficient installation.

```bash
cd NEXORA-Frontend
pnpm install
```

### Step 2: Configure Environment

Create a .env.local file with the API URL and app name.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=NEXORA
```

### Step 3: Start Dev Server

Start the Next.js development server on http://localhost:3000.

```bash
pnpm dev
```

## Default Credentials

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@nexora.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@nexora.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@nexora.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> Change these passwords immediately in production! The default credentials are seeded by the database migration and should only be used for local development.

## Verify Installation

Once both servers are running, verify the installation using these checks.

#### Health Check

```bash
curl https://localhost:5001/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5001/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexora.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## NEXORA CLI

The NEXORA CLI (nexora-cli) provides scaffolding commands to generate modules, entities, commands, queries, and more. It follows the project's architecture conventions automatically.

<!-- NEXORA CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
nexora new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
nexora new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
nexora db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
nexora db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
nexora build all
```

---

## See Also

- [Prerequisites](../../technical-docs/01-get-started)
- [Project Structure](../../technical-docs/01-get-started)

