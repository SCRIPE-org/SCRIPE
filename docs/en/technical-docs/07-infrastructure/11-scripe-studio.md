# SCRIPE Studio

## [Current Implementation]

| Area | Verified source | Current status |
| --- | --- | --- |
| Page route | /docs/infrastructure/scripe-studio | Registered route preserved; this page body now points to current source evidence rather than stale narrative claims. |
| Canonical content file | SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/scripe-studio.ts | This TypeScript file is the portal source of truth for the page body. |
| Registry and navigation | SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts; SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts | The page is registered and navigated through the docs portal runtime. |
| Studio engine | tools/scripe-studio/engine/src/server.ts | Studio uses Express 5.1.0 with Socket.IO 4.8.1, token-protected /api routes, WebSocket command execution, request logging, basic rate limiting, and controller-based routing. |
| Studio UI | tools/scripe-studio/ui/package.json + tools/scripe-studio/ui/src/app | Studio UI is a Next.js 16.2.2 app with pages for modules, generators, database, documentation, architecture, localization, packages, terminal, quality, and monitoring. |
| Studio controllers | tools/scripe-studio/engine/src/controllers | Engine controllers cover health, config, commands, modules, database, generators, actions, packages, environment, diagnostics, docs, security, enterprise, and locale operations. |

## [Evidence Boundaries]

- The executable source tree is authoritative for behavior; this page avoids exact counts unless they are generated from source during the audit.
- Configuration-dependent features are described as configuration-dependent. Database provider, Redis, background job, payment, identity-provider, and observability behavior still depends on runtime settings and credentials.
- Legacy Markdown under docs/ and docs-export/ is treated as generated or reference material. Canonical documentation lives in SCRIPE-Frontend/src/modules/docs/src/data/content.
- Commercial language is constrained to implemented source evidence and should not be read as a guarantee for roadmap, compliance certification, deployment timing, or ROI.

## [Verified Commands]

<!-- Studio commands verified from tools/scripe-cli/src/commands/studio.ts -->
```bash
scripe studio
scripe studio --dev
scripe studio build
```

## [Technology Snapshot]

| Component | Current evidence | Source |
| --- | --- | --- |
| Backend target framework | net10.0 | SCRIPE-Backend/**/*.csproj |
| Frontend framework | Next.js 16.1.7 with React 19.2.4 | SCRIPE-Frontend/package.json |
| CLI package | scripe-cli 4.0.0, Node >=20.0.0 | tools/scripe-cli/package.json |
| Studio | Engine/UI package version 4.0.0; Express + Socket.IO engine and Next.js UI | tools/scripe-studio/package.json; tools/scripe-studio/engine/package.json; tools/scripe-studio/ui/package.json |
| Docs locale runtime | Eager docs registry for en, ar, fr, ru, zh, es, and de | SCRIPE-Frontend/src/modules/docs/src/presentation/providers/DocsI18nProvider.tsx |

---

## See Also

- [SCRIPE Cli](../../technical-docs/07-infrastructure)
- [Overview](../../technical-docs/01-get-started)

