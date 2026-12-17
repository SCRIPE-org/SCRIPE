# SCRIPE

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-111827.svg)](./LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4.svg)](./SCRIPE-Backend)
[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000.svg)](./SCRIPE-Frontend)
[![Flutter](https://img.shields.io/badge/Flutter-Dart%203.13%2B-02569B.svg)](./SCRIPE-Coach-App)

**Enterprise Modular Monolith Platform** — unified SCRIPE foundation for identity, multi-tenancy, entitlements, compliance, catalog pricing, CRM, finance, HRMS, marketplace, plugins, sports operations, and vertical applications.

```text
SCRIPE is the platform.
Football Academy OS is the first vertical wedge.
```

Football Academy OS Release 1 planning lives under `SCRIPE-Vertical/` (Academy Web Portal, Flutter Coach App, SCRIPE horizontal foundation, Sports Core, and Football Intelligence Engine). See [`SCRIPE-Vertical/README.md`](./SCRIPE-Vertical/README.md) before starting Football OS work.

---

## Repository Structure

```text
SCRIPE/
├── SCRIPE-Backend/        <- .NET 10 · 21 Sovereign Modules · AstraFlow 2.4.7 · Multi-DB + RLS
├── SCRIPE-Frontend/       <- Next.js 16.4.6 · React 19.3.1 · Tailwind 4.3.5 · 17 Sub-Modules (MVVM)
├── SCRIPE-Coach-App/      <- Flutter Mobile Client (Dart ^3.13.0) · Offline-First + BLoC
├── SCRIPE-Docs-Portal/    <- Dedicated Docs Portal (:3002) · 7 Languages · Integrated /archify SSOT
├── SCRIPE-Dev-Tools/      <- Developer Toolchain (v5.x)
│   ├── scripe-cli/        <- CLI v5.1.3 — 202 commands across 11 categories (111 templates)
│   ├── scripe-codegen/    <- @scripe/codegen v5.0.0 — Pure SSOT codegen & blueprint engine
│   └── scripe-studio/     <- Visual Developer Dashboard v5.1.0 (Next.js 16 + Express 5)
├── SCRIPE-Website/        <- Public Marketing Website (scripe.org)
├── SCRIPE-Vertical/       <- Vertical strategy, validation, showcase, and handoff specs
├── docs/                  <- Architecture Decision Records (docs/adr/INDEX.md) & exported references
├── docker-compose.microservices.yml
└── scripe.config.json     <- Monorepo configuration
```

---

## Quick Start

### 1. Clone with Submodules

```bash
git clone --recurse-submodules https://github.com/SCRIPE-org/SCRIPE.git
cd SCRIPE
```

### 2. Restore Dependencies & Verify Toolchain

```bash
scripe restore
scripe doctor --full
```

*(If `scripe` is not globally linked, run `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js <cmd>` from the monorepo root.)*

### 3. Run Development Stack

```bash
# Start Backend + Frontend (+ Docs Portal when needed)
scripe dev all

# Or start individually
scripe dev backend     # .NET 10 API (:5035)
scripe dev frontend    # Next.js 16 Web App (:3000)
scripe dev docs        # Docs Portal + /archify SSOT (:3002)
scripe studio --dev    # SCRIPE Studio UI (:4200) + Engine (:4201)
```

---

## Platform Architecture

| Layer | Technology | Scope & Capabilities |
|---|---|---|
| **Backend** | .NET 10, EF Core, AstraFlow 2.4.7 | 21 sovereign DDD/CQRS modules, `Result<T>`, 5-layer PBAC, 3-TX idempotency, Outbox/Inbox |
| **Frontend** | Next.js 16.4.6, React 19.3.1, TS 5, Tailwind 4.3.5 | 17 sub-modules, strict 5-layer SOLID MVVM, `@core/ui/*`, TanStack Query v5, Zustand v5, EN/AR RTL |
| **Database** | SQL Server, PostgreSQL, Oracle | Multi-DB parity migrations (`scripe db diff --all-providers`) + database-enforced RLS |
| **Mobile** | Flutter (Dart `^3.13.0`), BLoC, Drift | Offline-first pitch-side coaching app with secure token vault & bilingual RTL |
| **Docs Portal** | Next.js 16.4.6, Vitest, Archify | 260+ modular docs specs, 7 languages (`en/ar/fr/ru/zh/es/de`), integrated `/archify` hub |
| **Toolchain** | `scripe-cli` v5.1.3, `@scripe/codegen` v5.0.0, `scripe-studio` v5.1.0 | 202 commands, 111 templates, 99 `arch-check` rules, 22 Studio routes / 182 endpoints |

---

## Quality & Verification Gates

```bash
scripe build backend
scripe build frontend
scripe arch-check
scripe check --quick
```

---

## Repository Ecosystem & Governance

All SCRIPE repositories share unified commercial licensing, security reporting, and engineering governance:

| Repository | Role | Governance Policies |
|---|---|---|
| **SCRIPE** (Monorepo) | Root orchestration & `.agents/` governance | [LICENSE](./LICENSE) · [SECURITY](./SECURITY.md) · [CONTRIBUTING](./CONTRIBUTING.md) · [CODE_OF_CONDUCT](./CODE_OF_CONDUCT.md) |
| **SCRIPE-Backend** | `.NET 10` Modular Monolith API | [`SCRIPE-Backend/README.md`](./SCRIPE-Backend/README.md) |
| **SCRIPE-Frontend** | `Next.js 16` Web Platform | [`SCRIPE-Frontend/README.md`](./SCRIPE-Frontend/README.md) |
| **SCRIPE-Dev-Tools** | CLI, Codegen & Studio | [`SCRIPE-Dev-Tools/README.md`](./SCRIPE-Dev-Tools/README.md) |
| **SCRIPE-Docs-Portal** | Docs Portal & `/archify` SSOT | [`SCRIPE-Docs-Portal/README.md`](./SCRIPE-Docs-Portal/README.md) |
| **SCRIPE-Coach-App** | Flutter Coach Mobile App | [`SCRIPE-Coach-App/README.md`](./SCRIPE-Coach-App/README.md) |
| **SCRIPE-Website** | Public Marketing Site (`scripe.org`) | [`SCRIPE-Website/README.md`](./SCRIPE-Website/README.md) |

---

## License & Legal

**Proprietary & Confidential** — Copyright (c) 2025-2026 SCRIPE. All rights reserved.  
This software is closed-source commercial intellectual property. See [LICENSE](./LICENSE) for full terms.

- [Security Policy](./SECURITY.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Engineering Code of Conduct](./CODE_OF_CONDUCT.md)
- [Changelog](./CHANGELOG.md)
