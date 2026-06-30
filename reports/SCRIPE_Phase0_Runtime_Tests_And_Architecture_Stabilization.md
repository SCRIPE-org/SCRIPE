# SCRIPE Phase 0 Runtime Tests And Architecture Stabilization

## /goal

Phase 0 Stabilization means making the current backend runtime truthful and safer before any CRM, Organization, Documents, Service Management, Finance, Catalog, HRMS, Inventory, or Workflow work begins.

Allowed changes in this phase:
- Safe runtime/controller exposure fixes.
- Focused tests that lock runtime behavior.
- Signup topology guard fixes.
- Gateway registration truth fixes.
- Entitlements boundary comments/fencing.
- Feature flag defaults for not-yet-built modules.
- Frontend docs portal corrections that match verified code.
- Reports describing what is real, partial, and still risky.

Not allowed in this phase:
- Building new horizontal business modules.
- Mass extracting Entitlements tables or APIs.
- Renaming public APIs with migration impact.
- Claiming true microservices readiness without distributed messaging tests.
- Rotating or printing secrets.

Must be tested:
- All Host/API controllers have a runtime module label via BelongsToModule.
- Controller exposure for monolith, Identity, Auth, Entitlements, Compliance, Plugins, Marketplace, and Gateway roles.
- Server-role service mapping for DynamicModuleName.
- Signup controller visibility and RequireSignupRuntime behavior.
- Gateway YARP registration boundaries.
- RabbitMQ/distributed event truth: current code must not be described as proven distributed messaging.
- Future/mock module feature flags for CRM, HRMS, Inventory, Accounting, and Payroll must not be declared until real backend modules exist.
- Entitlements boundary comments protect known misplaced/fenced concepts.

Must be documented:
- Monolith, modular monolith, server role, future microservices, and Gateway definitions.
- Current modules vs future modules.
- Signup topology.
- Entitlements boundary and platform billing vs tenant business billing.
- Plugin sandbox limitation.
- Marketplace payout/commerce limitation.

Definitions:
- Monolith ready: one API host with empty MODULE_NAME builds, registers all current modules, and exposes all labeled controllers.
- Modular monolith ready: modules are separated in code and can be registered together with tested controller labels and service registration boundaries.
- Server role: a composed runtime role selected by MODULE_NAME. It may load multiple module services and expose selected controller labels. Identity/Auth are composite roles, not pure Identity microservices.
- True microservices ready: independently deployed processes with tested API or distributed event communication, outbox/inbox semantics, isolated data boundaries, and no reliance on in-process mediator delivery.
- Gateway ready: MODULE_NAME=Gateway with Architecture:Mode=Microservice and ServiceDiscovery routes maps YARP and exposes no business controllers.
- Signup topology is consistent: signup endpoints are visible only where Identity and Entitlements services are both available, or return 503 if invoked in an unsupported role.
- Entitlements boundary is fenced: platform billing and feature gating remain, but tenant business CRM/Catalog/Finance concepts are explicitly marked as temporary/future-extraction areas.
- Documentation matches code when every runtime/module claim has code or test evidence. Where docs and code disagree, docs were corrected or given explicit current-reality notes.

## Files Changed

Backend:
- `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/SignupCheckoutController.cs`
- `SCRIPE-Backend/src/Host/API/Filters/RequireSignupRuntimeAttribute.cs`
- `SCRIPE-Backend/src/Host/API/Extensions/GatewayConfiguration.cs`
- `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs`
- `SCRIPE-Backend/src/Host/API/Extensions/PostBuildInitialization.cs`
- `SCRIPE-Backend/src/Host/API/appsettings.example.json`
- `SCRIPE-Backend/src/Host/API/appsettings.Oracle.example.json`
- `SCRIPE-Backend/src/Host/API/.env.example`
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs`
- `SCRIPE-Backend/tests/API.IntegrationTests/Runtime/RuntimeArchitectureTests.cs`

Frontend docs portal:
- `SCRIPE-Frontend/src/modules/docs/src/data/content/architecture/modules.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/get-started/overview.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/gateway-deployment.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/deployment-modes.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/modules/entitlements/entitlements-overview.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/modules/plugins/plugins-overview.ts`
- `SCRIPE-Frontend/src/modules/docs/src/data/content/modules/marketplace/marketplace-overview.ts`
- `SCRIPE-Frontend/src/modules/docs/src/locales/pages/architecture/{ar,de,en,es,fr,ru,zh}.ts`
- `SCRIPE-Frontend/src/modules/docs/src/locales/pages/infrastructure/{ar,de,en,es,fr,ru,zh}.ts`

## Runtime Changes

### Controller labels

`SignupCheckoutController` is now tagged as `BelongsToModule("Auth")` and protected by `RequireSignupRuntime`. This makes it part of the public signup/auth surface instead of an Entitlements-only controller that would disappear in Identity/Auth server roles.

The new architecture test fails if any Host/API controller with `ApiControllerAttribute` lacks `BelongsToModuleAttribute`.

### Signup topology decision

Decision: Option A - Monolith/composite-role signup only.

Signup is supported in:
- Empty MODULE_NAME monolith.
- `MODULE_NAME=Identity` when the server-role config resolves both Identity and Entitlements.
- `MODULE_NAME=Auth` when the server-role config resolves both Identity and Entitlements.

Signup is not claimed as distributed across separately deployed Identity and Entitlements services. Unsupported runtime roles are blocked by `RequireSignupRuntime` with 503 instead of silently failing or relying on controller disappearance.

### Gateway truth

`GatewayConfiguration` now only registers/maps YARP when all are true:
- `Architecture:Mode=Microservice`
- `MODULE_NAME=Gateway`
- `ServiceDiscovery:Services` has at least one configured service

Gateway role exposes no business controllers in the new controller exposure tests.

### Future module feature flags

CRM, HRMS, Inventory, Accounting, and Payroll module feature flag keys were removed from backend example config. This prevents example config from implying those backend modules exist today.

## Tests Added

`RuntimeArchitectureTests.cs` adds 35 tests covering:
- Controller module tagging guard.
- Controller exposure by server role.
- Signup controller visibility.
- DynamicModuleName server-role service mapping.
- Gateway YARP registration gates.
- RequireSignupRuntime behavior.
- RabbitMQ event-bus truth guard.
- Future/mock module feature flag absence.
- Entitlements boundary comment guard.

## Tests Run

Passed:
- `dotnet build SCRIPE-Backend.sln --no-restore` - passed, 0 warnings, 0 errors.
- `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --filter Category=RuntimeArchitecture` - passed 35/35.
- `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-build` - passed 28/28.
- `dotnet test tests\Entitlements.Application.Tests\Entitlements.Application.Tests.csproj --no-build` - passed 121/121.
- `dotnet test tests\Plugins.Application.Tests\Plugins.Application.Tests.csproj --no-build` - passed 4/4.
- `dotnet test tests\Marketplace.Application.Tests\Marketplace.Application.Tests.csproj --no-build` - passed 2/2.
- `scripe validate-locales` - passed, 0 missing EN/AR keys, 0 undefined used keys, 5750 dead keys existing.
- `scripe build frontend` - passed, Next.js production build completed.

Partially blocked by environment:
- `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --no-build` - 114 passed, 30 failed because Testcontainers could not connect to Docker/PostgreSQL. The failure starts in `TestWebApplicationFactory` before those tests execute. This is an environment limitation, not evidence of a new Phase 0 code failure.

## Runtime Modes Verified

| Runtime | Current classification | Evidence |
|---|---|---|
| Empty MODULE_NAME | MONOLITH_READY | Controller exposure tests include all current labels; build passes. |
| Modular monolith | MODULAR_MONOLITH_READY | Module registration and controller label tests pass. |
| MODULE_NAME=Identity | SERVER_ROLE_READY, not pure microservice | Tests prove Identity/Auth/Entitlements-needed signup surface is visible and services resolve Identity + Entitlements. |
| MODULE_NAME=Auth | SERVER_ROLE_READY, not pure microservice | Tests prove Auth label exposure and signup-capable service composition. |
| MODULE_NAME=Entitlements | SERVER_ROLE_READY for Entitlements APIs | Signup hidden/blocked by tests. |
| MODULE_NAME=Compliance | SERVER_ROLE_READY for Compliance APIs | Controller exposure tests pass. |
| MODULE_NAME=Plugins | SERVER_ROLE_READY for Plugins APIs | Controller exposure tests pass. |
| MODULE_NAME=Marketplace | SERVER_ROLE_READY for Marketplace APIs | Controller exposure tests pass. |
| MODULE_NAME=Gateway | GATEWAY_PARTIAL | YARP gating and controller exclusion tested; full proxy behavior still requires deployed downstream services. |
| True microservices | MICROSERVICE_PARTIAL | Process roles exist, but distributed event bus/outbox/inbox behavior is not proven. |

## Remaining Risks

- True microservices are still not production-proven. Current server roles are safer to describe as modular deployment roles.
- Gateway proxy runtime still needs an end-to-end test with downstream services running.
- Full API integration suite needs Docker/Testcontainers available to verify DB-backed endpoints.
- Entitlements remains broad; Phase 0 fenced it, but did not split tables or APIs.
- Generated/localized docs still contain old marketing phrasing in some commercial locales. High-risk technical pages were corrected, but full multilingual copy cleanup remains a separate docs task.

## Next Recommended Actions

1. Keep SCRIPE positioned as modular monolith plus tested server roles, not full microservices.
2. Add a Docker-available CI lane for full API integration tests.
3. Start Phase 1 with Organization or CRM only after product decisions on tenant customer model and platform sales vs tenant CRM boundary.
4. Do not build tenant Finance Lite on Entitlements invoices or payment transactions.
5. Before any public microservices claim, implement and test distributed event delivery with outbox/inbox across real processes.
