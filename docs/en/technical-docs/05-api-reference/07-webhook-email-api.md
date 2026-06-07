# Webhook Email API

## [Current Implementation]

| Area | Verified source | Current status |
| --- | --- | --- |
| Page route | /docs/api-reference/webhook-email-api | Registered route preserved; this page body now points to current source evidence rather than stale narrative claims. |
| Canonical content file | SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/webhook-email-api.ts | This TypeScript file is the portal source of truth for the page body. |
| Registry and navigation | SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts; SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts | The page is registered and navigated through the docs portal runtime. |
| Backend host | SCRIPE-Backend/src/Host/API/Program.cs | Startup delegates to host defaults, core services, conditional module registration, additional services, post-build initialization, and the middleware pipeline. |
| Backend modules | SCRIPE-Backend/src/Modules + SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs | Current backend modules are Compliance, Entitlements, Identity, Marketplace, and Plugins; module loading is controlled by MODULE_NAME. |
| Frontend app | SCRIPE-Frontend/src/app + SCRIPE-Frontend/package.json | Next.js 16.1.7 with React 19.2.4, App Router route groups, and module connectors under src/modules. |
| Documentation portal | SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts | Canonical documentation pages are TypeScript registrations; Markdown exports are generated/reference output. |

## [Evidence Boundaries]

- The executable source tree is authoritative for behavior; this page avoids exact counts unless they are generated from source during the audit.
- Configuration-dependent features are described as configuration-dependent. Database provider, Redis, background job, payment, identity-provider, and observability behavior still depends on runtime settings and credentials.
- Legacy Markdown under docs/ and docs-export/ is treated as generated or reference material. Canonical documentation lives in SCRIPE-Frontend/src/modules/docs/src/data/content.
- Commercial language is constrained to implemented source evidence and should not be read as a guarantee for roadmap, compliance certification, deployment timing, or ROI.

## [Representative Implemented API Evidence]

| Controller group | Verified source | Implemented surface |
| --- | --- | --- |
| Messaging/System controllers | SCRIPE-Backend/src/Host/API/Controllers | Webhook, notification, message-template, email, and dashboard/audit operations are implemented through host controllers and core/module services. |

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

- [System API](../../technical-docs/05-api-reference)
- [Audit Compliance](../../technical-docs/04-security)
- [Admin API](../../technical-docs/05-api-reference)

