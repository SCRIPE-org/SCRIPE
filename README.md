# SCRIPE

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-111827.svg)](./LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4.svg)](./SCRIPE-Backend)
[![Vite](https://img.shields.io/badge/Vite-TanStack_Router-646CFF.svg)](./SCRIPE-Frontend)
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
├── SCRIPE-Frontend/       <- Vite + TanStack Router · React 19.3.1 · Tailwind 4.3.5 · 17 Sub-Modules (MVVM)
├── SCRIPE-Coach-App/      <- Flutter Mobile Client (Dart ^3.13.0) · Offline-First + BLoC
├── SCRIPE-Docs-Portal/    <- Dedicated Docs Portal (:3002) · 7 Languages · Integrated /archify SSOT
├── SCRIPE-Dev-Tools/      <- Developer Toolchain (v5.x)
│   ├── scripe-cli/        <- CLI v5.2.0 — 202 commands across 11 categories (111 templates)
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

For existing checkouts, commit or stash your work in both the root and any edited submodules first. Update the root before checking out its pinned revisions. If the pull cannot fast-forward, reconcile your branch with `development` before continuing.

```bash
git switch development
git pull --ff-only origin development
git submodule sync --recursive
git submodule update --init --recursive
git submodule status --recursive
```

Submodules normally open at a detached commit. Create a feature branch in the relevant repository before editing. Run the operations app from `SCRIPE-Frontend` on port 3000. Retire any local comparison server on 3001 after saving its work.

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
scripe dev frontend    # Vite + TanStack Router Web App (:3000)
scripe dev docs        # Docs Portal + /archify SSOT (:3002)
scripe studio --dev    # SCRIPE Studio UI (:4200) + Engine (:4201)
```

---

## Operations frontend

Use Node 26 and pnpm 12 in `SCRIPE-Frontend`. Run `scripe dev frontend` from the workspace for Vite on port 3000. Define protected pages under `src/routes/_modules/` with `createFileRoute`. Commit source routes under `src/routes/`. Leave `src/routeTree.gen.ts` ignored and never edit or stage it. Vite generates the tree on dev and build. In `SCRIPE-Frontend`, `pnpm typecheck` and `pnpm test` regenerate it automatically. Use `pnpm routes:generate` for a standalone refresh. Vitest checks route parity. The `getRouter` factory in `src/router.tsx` consumes the generated tree. Open `SCRIPE.code-workspace` to hide it in VS Code Explorer and search.

Routes compose feature views and shared components from `src/shell/`. Keep workspace-only imports out of the public login path. Auth translations load in English and Arabic before the first render. The workspace loads its full bilingual registry with the shell. Browser configuration uses public `VITE_*` values. Keep private relay configuration on the Node host with the five handlers in `server/session/`.

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend exec vitest run
pnpm --dir SCRIPE-Frontend test:relay
pnpm --dir SCRIPE-Frontend test:host
pnpm --dir SCRIPE-Frontend start
```

Stop the development server before starting the production host on the same port. Deploy the generated `dist/` and `build-server/` directories together. The Node host serves request-specific documents and session handlers. See the [frontend runbook](./SCRIPE-Frontend/README.md) for public build settings, server secrets and reverse proxy configuration. The documentation portal continues to use Next.js on 3002.

The relay and host checks exercise the built application with fixtures. For a live check, use the [migration audit](./SCRIPE-Frontend/docs/migration-audit.md) and a disposable tenant. Verify sign-in, refresh, sign-out and protected deep links in English and Arabic. Confirm CRM saves by reading the record back before any retry. Use Stripe test mode only and check the dashboard without initiating a payment.

## Platform Architecture

| Layer | Technology | Scope & Capabilities |
|---|---|---|
| **Backend** | .NET 10, EF Core, AstraFlow 2.4.7 | 21 sovereign DDD/CQRS modules, `Result<T>`, 5-layer PBAC, 3-TX idempotency, Outbox/Inbox |
| **Frontend** | Vite + TanStack Router, React 19.3.1, TypeScript 7, Tailwind 4.3.5 | 17 sub-modules, strict 5-layer SOLID MVVM, `@core/ui/*`, TanStack Query v5, Zustand v5, EN/AR RTL |
| **Database** | SQL Server, PostgreSQL, Oracle | Multi-DB parity migrations (`scripe db diff --all-providers`) + database-enforced RLS |
| **Mobile** | Flutter (Dart `^3.13.0`), BLoC, Drift | Offline-first pitch-side coaching app with secure token vault & bilingual RTL |
| **Docs Portal** | Next.js 16.4.6, Vitest, Archify | 260+ modular docs specs, 7 languages (`en/ar/fr/ru/zh/es/de`), integrated `/archify` hub |
| **Toolchain** | `scripe-cli` v5.2.0, `@scripe/codegen` v5.0.0, `scripe-studio` v5.1.0 | 202 commands, 111 templates, 99 `arch-check` rules, 22 Studio routes / 182 endpoints |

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
| **SCRIPE-Frontend** | `Vite + TanStack Router` Web Platform | [`SCRIPE-Frontend/README.md`](./SCRIPE-Frontend/README.md) |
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
