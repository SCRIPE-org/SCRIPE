# NEXORA

**Modular Monolith Platform** — Enterprise-grade Identity & Access Management with Dynamic RBAC, Multi-Tenancy, and Modular Architecture.

## Repository Structure

```
NEXORA/
├── NEXORA-Backend/     ← ASP.NET Core 10 · NEXORA · DDD · MediatR
├── NEXORA-Frontend/    ← Next.js 15 · TypeScript · Modular Clean Architecture
└── README.md
```

## Getting Started

### Clone with Submodules

```bash
git clone --recurse-submodules https://github.com/seifmoustafa/NEXORA.git
```

If already cloned without submodules:

```bash
git submodule update --init --recursive
```

### Backend

```bash
cd NEXORA-Backend
dotnet restore
dotnet run --project src/Host/API
```

### Frontend

```bash
cd NEXORA-Frontend
pnpm install
pnpm dev
```

## Architecture

| Layer | Technology | Description |
|---|---|---|
| **Backend** | ASP.NET Core 10, EF Core, MediatR | NEXORA + DDD, Dynamic RBAC, Versioned API (v1) |
| **Frontend** | Next.js 15, TypeScript | Modular Clean Architecture, MVVM |
| **Database** | SQL Server | Multi-tenant with data scoping |
| **Auth** | JWT + Refresh Tokens | 2FA, Session Management, Impersonation |

## Key Features

- 🔐 **Dynamic RBAC** — Role-based access with field-level restrictions
- 🏢 **Multi-Tenancy** — Hierarchical tenant tree with cascading permissions
- 🌍 **Localization** — Arabic + English with JSON-based locale engine
- 📊 **Audit System** — Full request/entity/security logging with SignalR
- 🔄 **API Versioning** — URL-based versioning (`/api/v1/...`)
- ♻️ **Recycle Bin** — Soft delete with bulk restore

## License

Private — All rights reserved.
