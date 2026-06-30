# SCRIPE Frontend Docs Portal Truth Sync

## Scope

Target was the real frontend docs portal, not `/docs` markdown or exported HTML.

Inspected and changed content under:
- `SCRIPE-Frontend/src/modules/docs/src/data/content`
- `SCRIPE-Frontend/src/modules/docs/src/locales/pages/architecture`
- `SCRIPE-Frontend/src/modules/docs/src/locales/pages/infrastructure`

## Files Changed

Content pages:
- `data/content/architecture/modules.ts`
- `data/content/get-started/overview.ts`
- `data/content/infrastructure/gateway-deployment.ts`
- `data/content/commercial/deployment-modes.ts`
- `data/content/modules/entitlements/entitlements-overview.ts`
- `data/content/modules/plugins/plugins-overview.ts`
- `data/content/modules/marketplace/marketplace-overview.ts`

Localized technical pages:
- `locales/pages/architecture/ar.ts`
- `locales/pages/architecture/de.ts`
- `locales/pages/architecture/en.ts`
- `locales/pages/architecture/es.ts`
- `locales/pages/architecture/fr.ts`
- `locales/pages/architecture/ru.ts`
- `locales/pages/architecture/zh.ts`
- `locales/pages/infrastructure/ar.ts`
- `locales/pages/infrastructure/de.ts`
- `locales/pages/infrastructure/en.ts`
- `locales/pages/infrastructure/es.ts`
- `locales/pages/infrastructure/fr.ts`
- `locales/pages/infrastructure/ru.ts`
- `locales/pages/infrastructure/zh.ts`

## False Or Overbroad Claims Corrected

- Replaced claims that MODULE_NAME equals pure microservice extraction with server-role language.
- Clarified empty MODULE_NAME as monolith/modular monolith.
- Clarified Gateway requires `Architecture:Mode=Microservice`, `MODULE_NAME=Gateway`, and ServiceDiscovery routes.
- Clarified Identity/Auth as composite server roles for signup, not pure Identity microservices.
- Replaced examples claiming Inventory/Orders/HR/Finance are current deployable backend modules.
- Marked CRM, HRMS, Inventory, Finance, Documents, Workflow, and Service Management as future/not current where touched.
- Added Entitlements current-reality table separating platform billing from missing tenant business billing.
- Added Plugins current-reality table: current sandbox is gateway/auth/rate/log/data-boundary control, not process/container isolation.
- Added Marketplace current-reality table: listings/reviews/etc. exist, but production commerce and payout settlement are not fully proven.

## Current Docs Runtime Language

The docs now describe:
- Monolith: one process loads all verified backend modules.
- Modular monolith: current safe default architecture.
- Server role: MODULE_NAME-selected composed host role.
- Gateway: YARP-only host with no business controllers.
- Future microservices: partial until distributed messaging/outbox/inbox and real cross-process tests exist.

## Current Vs Future Module Language

Current backend modules shown in docs:
- Identity
- Entitlements
- Compliance
- Plugins
- Marketplace

Host/controller labels also called out:
- Auth
- System
- Communication
- Media
- Customization

Future/not current modules called out where relevant:
- CRM
- HRMS
- Inventory
- Finance
- Documents
- Workflow
- Service Management
- Organization

## Verification

- `scripe validate-locales` passed with 0 missing EN/AR keys and 0 undefined used keys.
- `scripe build frontend` passed and generated the docs routes.

## Remaining Docs Follow-Up

- Some commercial multilingual locale files still contain broad marketing claims. Phase 0 corrected the highest-risk technical docs and direct module/runtime pages, but a full commercial copy audit across all 7 languages should be a separate task.
- Some docs examples still use generated/tutorial modules such as Inventory as code-generation examples. That is acceptable only when clearly framed as an example, not as a current installed backend module.
- Existing docs still contain a large number of dead locale keys. This is not a Phase 0 runtime blocker but should be cleaned later.
