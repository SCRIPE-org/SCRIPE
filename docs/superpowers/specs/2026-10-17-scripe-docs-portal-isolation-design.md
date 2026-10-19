# Architecture Design: SCRIPE-Docs-Portal Isolation & Governance

**Date:** 2026-10-17  
**Status:** Approved Design  
**Target Submodule:** `SCRIPE-Docs-Portal` (`https://github.com/SCRIPE-org/SCRIPE-Docs-Portal.git`)  
**Target Domain:** `docs.scripe.org` (Local: `http://localhost:3002`)  

---

## 1. Executive Summary & Context

SCRIPE is a multi-tenant Sports Operations OS currently composed of five core Git submodules (`SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Website`, `SCRIPE-Coach-App`).

Previously, technical and commercial documentation were housed directly inside `SCRIPE-Frontend/src/modules/shared/docs` and served via route groups `(docs)` and `(com-docs)`. While functional, this introduced architectural friction:
- Bundling 200+ static TypeScript content files and 7-language locale registries inside the SaaS web portal bloated production bundle sizes and slowed down HMR development builds.
- Coupling public documentation deployments with the authenticated SaaS enterprise frontend hindered independent release velocity, public SEO indexing, and edge-caching.
- `SCRIPE-Dev-Tools` had to reach into the internal directories of `SCRIPE-Frontend` to generate markdown (`scripe docs sync`) and export multi-format books (`scripe docs export`).

This design establishes **`SCRIPE-Docs-Portal`** as the 6th official repository pillar in the SCRIPE monorepo umbrella, completely isolating documentation into its own Next.js application, formalizing CLI orchestration, and updating engineering governance rules across `AGENTS.md` and `.agents/rules/`.

---

## 2. Monorepo Topology & Git Submodule Registration

### 2.1 Git Submodule Structure
The root SCRIPE repository registers `SCRIPE-Docs-Portal` in `.gitmodules`:
```ini
[submodule "SCRIPE-Docs-Portal"]
    path = SCRIPE-Docs-Portal
    url = https://github.com/SCRIPE-org/SCRIPE-Docs-Portal.git
    branch = main
```

Root `.gitignore` excludes build artifacts and dependencies:
```gitignore
SCRIPE-Docs-Portal/.next/
SCRIPE-Docs-Portal/node_modules/
SCRIPE-Docs-Portal/out/
```

### 2.2 Sibling Ecosystem Alignment
| Submodule Path | Stack | Role |
|---|---|---|
| `SCRIPE-Backend/` | .NET 10, EF Core, AstraFlow | Core modular monolith API |
| `SCRIPE-Frontend/` | Next.js 15/16, React 19, Tailwind | SaaS operational web portal |
| `SCRIPE-Coach-App/` | Flutter, Dart | Native pitch-side mobile app |
| `SCRIPE-Website/` | Next.js, Tailwind | Public marketing website |
| `SCRIPE-Dev-Tools/` | Node.js (`scripe.js`) | Universal developer CLI and code generators |
| **`SCRIPE-Docs-Portal/`** | Next.js 15/16, React 19, Tailwind | Public documentation portal (`docs.scripe.org`) |

---

## 3. Architecture of `SCRIPE-Docs-Portal`

### 3.1 Tech Stack & Dependencies
- **Framework:** Next.js 15/16 (App Router) + React 19.
- **Styling & Icons:** Tailwind CSS, Lucide React (matching SCRIPE aesthetic design tokens).
- **Engine:** Pure TypeScript Clean Architecture engine (`DocsRepository`, `DocsService`, `DocPage`, `DocCategory`).
- **Syntax Highlighting & Formatting:** Shiki / Prism for code blocks.
- **Lightweight Footprint:** Zero heavy SaaS dependencies (no Monaco editor, DnD-kit, SignalR, or tenant state stores).

### 3.2 Directory Layout
```
SCRIPE-Docs-Portal/
├── README.md                      # Architecture, setup, contributing guide
├── package.json                   # Scripts: dev (port 3002), build, start, export, lint
├── tsconfig.json                  # Path aliases: @/*, @engine/*, @content/*, @locales/*
├── next.config.ts                 # Next.js configuration (static export & standalone friendly)
├── tailwind.config.ts             # Tailwind configuration matching SCRIPE design tokens
├── postcss.config.mjs
├── public/
│   ├── brand/                     # App logo, icon, favicon
│   └── docs/                      # Diagrams, screenshots, and visual media
└── src/
    ├── app/
    │   ├── layout.tsx             # Root layout: html/body, ThemeProvider, DocsI18nProvider
    │   ├── page.tsx               # Developer Landing Hub (Technical vs Commercial cards)
    │   ├── technical/
    │   │   ├── page.tsx           # Redirects to /technical/get-started/overview
    │   │   └── [...slug]/page.tsx # Dynamic technical documentation renderer + SEO metadata
    │   └── commercial/
    │       ├── page.tsx           # Redirects to /commercial/overview
    │       └── [...slug]/page.tsx # Dynamic commercial documentation renderer + SEO metadata
    ├── engine/
    │   ├── domain/                # DocPage, DocSection, DocCategory entities & interfaces
    │   ├── data/                  # DocsRepository, DocsService, DocsMapper, Navigation tree
    │   └── presentation/          # DocsLayout, DocsHeader, DocsSidebar, DocsToc, DocContent
    ├── content/                   # Structured TypeScript content modules
    │   ├── modules/               # Per-module technical documentation (venue, identity, etc.)
    │   ├── commercial/            # Commercial training, onboarding, and workflows
    │   └── tutorials/             # Step-by-step development tutorials
    └── locales/                   # Multilingual registries (en, ar, fr, ru, zh, es, de)
```

### 3.3 Routing & Navigation Experience
- **Root Landing Hub (`/`):** A modern landing hub greeting developers and operators with two primary pathways:
  1. **Technical Documentation (`/technical/...`):** Architecture invariants, backend APIs, CQRS, frontend patterns, database migrations.
  2. **Commercial & Operational Documentation (`/commercial/...`):** Academy operations, venue bookings, workforce management, compliance.
- **Header Navigation:**
  - Dedicated toggle between **Technical** and **Commercial** portals.
  - Global Command Palette (`⌘K` / `Ctrl+K`) for client-side full-text search.
  - Language Switcher dropdown supporting 7 languages (`EN`, `AR`, `FR`, `RU`, `ZH`, `ES`, `DE`) with full RTL support for Arabic.
  - Light/Dark theme toggle persisting preference in localStorage.

---

## 4. Decoupling & Purging `SCRIPE-Frontend`

### 4.1 Deleted Assets from `SCRIPE-Frontend`
- `src/modules/shared/docs/` (all content files, repository, service, and registry bundles).
- `src/app/(docs)/` (route group and pages).
- `src/app/(com-docs)/` (route group and pages).

### 4.2 Cross-Linking & Safe Redirections
1. **Environment Configuration:**
   Add to `SCRIPE-Frontend/.env.example` and `.env.local`:
   ```bash
   NEXT_PUBLIC_DOCS_URL=http://localhost:3002
   ```
   (In production: `https://docs.scripe.org`).

2. **Next.js Redirects (`SCRIPE-Frontend/next.config.ts`):**
   ```typescript
   async redirects() {
     const docsBase = process.env.NEXT_PUBLIC_DOCS_URL || 'http://localhost:3002';
     return [
       {
         source: '/docs/:path*',
         destination: `${docsBase}/technical/:path*`,
         permanent: false,
       },
       {
         source: '/commercial/:path*',
         destination: `${docsBase}/commercial/:path*`,
         permanent: false,
       },
     ];
   }
   ```

3. **In-App Triggers:**
   Update navigation bars and user profile "Help" / "Documentation" buttons to open `process.env.NEXT_PUBLIC_DOCS_URL` in a new tab.

---

## 5. `SCRIPE-Dev-Tools` & CLI Integration

### 5.1 CLI Command Expansions
In `SCRIPE-Dev-Tools/scripe-cli/src/registrars/build-dev.ts`:
- **`scripe dev docs`**: Runs `pnpm --dir SCRIPE-Docs-Portal dev` on port `3002`.
- **`scripe build docs`**: Runs `pnpm --dir SCRIPE-Docs-Portal build`.
- **`scripe build all`**: Compiles `backend`, `frontend`, and `docs` sequentially.
- **`scripe check`**: Runs quality gating (lint, type-check, and build) across all projects including `SCRIPE-Docs-Portal`.

### 5.2 Docs Sync Pipeline (`scripe docs sync`)
- In `SCRIPE-Dev-Tools/scripe-cli/src/generators/docs-sync.ts`:
  - Update imports from `SCRIPE-Frontend/src/modules/shared/docs/...` to `SCRIPE-Docs-Portal/src/...`.
  - In watch mode (`scripe docs sync --watch`), update the watcher target to `SCRIPE-Docs-Portal/src/content`.
  - Pipeline remains clean and automated:  
    `SCRIPE-Docs-Portal/src/content` $\longrightarrow$ `scripe docs sync` $\longrightarrow$ `/docs/<lang>/*.md`.

### 5.3 Exporter Pipeline (`scripe docs export`)
- `scripe docs export` continues reading from the root `/docs/` markdown directory.
- Preserves all output formats: PDF books, Word DOCX documents, HTML single-pages, and chapter splits.

---

## 6. Engineering Governance, Rules & Agent Workflows

### 6.1 `AGENTS.md` (Engineering Constitution)
- **Section 1 (Monorepo Map):** Add `SCRIPE-Docs-Portal/` as the documentation pillar.
- **Section 2 (Commands):** Add docs build, dev, and check commands.
- **Section 3.2 (Frontend Invariants):** Codify invariant:  
  *"`SCRIPE-Frontend` MUST NOT host documentation manuals or static markdown content trees. All technical and commercial documentation belongs exclusively to `SCRIPE-Docs-Portal`."*

### 6.2 `.agents/rules/code-documentation.md`
- Add dedicated section **"Portal Documentation Standards (`SCRIPE-Docs-Portal`)"**:
  - Whenever a new feature, module, or public API is created:
    1. Author the documentation model in `SCRIPE-Docs-Portal/src/content/modules/{module}/{feature}.ts`.
    2. Add bilingual copy in `SCRIPE-Docs-Portal/src/locales/docs-registry/{en,ar,...}`.
    3. Run `scripe docs sync` to regenerate root `/docs/` markdown trees.

### 6.3 `.agents/rules/cli-tools.md` & Standard Workflows
- **`cli-tools.md`:** Document `dev docs`, `build docs`, `docs sync`, and `docs export`.
- **`add-feature.md` & `add-module.md`:** Include explicit documentation checklist steps targeting `SCRIPE-Docs-Portal`.

---

## 7. Verification & Quality Gates

The implementation must satisfy the following 5-stage verification gate:
1. **Compilation Gate:** `pnpm --dir SCRIPE-Docs-Portal build` compiles with 0 errors.
2. **Frontend Decoupling Gate:** `pnpm --dir SCRIPE-Frontend build` succeeds with 0 missing import errors and reduced bundle size.
3. **Docs Sync Gate:** `node SCRIPE-Dev-Tools/scripe.js docs sync` successfully generates all markdown trees into `/docs/`.
4. **Docs Export Gate:** `node SCRIPE-Dev-Tools/scripe.js docs export --scope both --format html` builds without error.
5. **Universal Gate:** `node SCRIPE-Dev-Tools/scripe.js check` passes across the monorepo.
