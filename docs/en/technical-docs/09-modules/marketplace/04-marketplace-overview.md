# Marketplace Overview

## [Current Implementation]

| Area | Verified source | Current status |
| --- | --- | --- |
| Page route | /docs/modules/marketplace-overview | Registered route preserved; this page body now points to current source evidence rather than stale narrative claims. |
| Canonical content file | SCRIPE-Frontend/src/modules/docs/src/data/content/modules/marketplace/marketplace-overview.ts | This TypeScript file is the portal source of truth for the page body. |
| Registry and navigation | SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts; SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts | The page is registered and navigated through the docs portal runtime. |
| Marketplace module | SCRIPE-Backend/src/Modules/Marketplace | Marketplace owns catalog listings, submissions, reviews, developer profiles, categories, earnings, payouts, and financial reporting. |
| Marketplace controllers | SCRIPE-Backend/src/Host/API/Controllers/Marketplace | Controller endpoints expose listing/catalog, submissions, reviews, developer, category, earnings, payout, and financial workflows. |
| Frontend marketplace routes | SCRIPE-Frontend/src/app/(modules)/marketplace | UI routes cover catalog, item detail, submissions, my submissions, reviews, developers, categories, financials, earnings, and profile. |

## [Evidence Boundaries]

- The executable source tree is authoritative for behavior; this page avoids exact counts unless they are generated from source during the audit.
- Configuration-dependent features are described as configuration-dependent. Database provider, Redis, background job, payment, identity-provider, and observability behavior still depends on runtime settings and credentials.
- Legacy Markdown under docs/ and docs-export/ is treated as generated or reference material. Canonical documentation lives in SCRIPE-Frontend/src/modules/docs/src/data/content.
- Commercial language is constrained to implemented source evidence and should not be read as a guarantee for roadmap, compliance certification, deployment timing, or ROI.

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

- [Marketplace Catalog](../../technical-docs/09-modules/marketplace)
- [Marketplace Submissions](../../technical-docs/09-modules/marketplace)
- [Marketplace Financials](../../technical-docs/09-modules/marketplace)
- [Background Jobs](../../technical-docs/07-infrastructure)

