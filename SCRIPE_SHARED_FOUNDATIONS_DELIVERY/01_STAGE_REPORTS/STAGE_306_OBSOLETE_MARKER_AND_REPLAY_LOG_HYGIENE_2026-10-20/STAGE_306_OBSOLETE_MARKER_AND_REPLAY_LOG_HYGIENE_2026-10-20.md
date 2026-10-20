# Stage 306 — Obsolete marker and replay-log hygiene

**Date:** 2026-10-20  
**Scope:** Remove stale `[Obsolete]` attributes from still-supported implementations and redact replay-sensitive values from middleware warnings. No API, route, persistence, or replay decision behavior changed.

## Findings and changes

- Removed stale attributes from the Core image service implementation, PDF export implementation/delegator, chart renderer, Entitlements subscription PDF exporter, and private PDF rendering helpers. Their current interfaces and active application handlers still expose and call these capabilities; the attributes were inconsistent with those contracts and produced misleading caller warnings.
- Removed `CancelStripeSubscriptionRequest`, an explicitly obsolete alias with no source consumers anywhere in the SCRIPE monorepo; its replacement `CancelGatewaySubscriptionRequest` is used by both billing endpoints.
- Kept the explicit deprecation on `AdminsController.Impersonate`: it is a public HTTP compatibility route, still documented in the Docs Portal, and points to the cookie-based `AdminAuthController` route. Removing it could break external clients even though the current SCRIPE frontend uses the replacement.
- Stage 301 already removed the proven-dead, unregistered Venue catalogs and deprecated unit-of-work aliases after migrating their in-repository consumers. No Venue cleanup was repeated here.
- Replay-protection warning logs no longer include a request path, nonce, or other dynamic user-controlled value. Duplicate rejection records the HTTP method only. A regression test proves a phone-like path segment and nonce do not appear in captured warnings; status remains HTTP 409 for the duplicate.

## Verification

| Command | Result |
|---|---|
| `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-restore --filter FullyQualifiedName~ReplayProtectionMiddlewareAtomicNonceTests --logger 'console;verbosity=minimal'` from `SCRIPE-Backend` | Exit 0; 5 passed, 0 failed, 0 skipped. Builds API/Core/Entitlements dependency graph. |
| `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Identity.Application.Tests/Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~UpdateAdminAvatarCommandHandlerTests|FullyQualifiedName~AccountSetupCommandHandlerTests' --logger 'console;verbosity=minimal'` from `SCRIPE-Backend` | Exit 0; 8 passed, 0 failed, 0 skipped. |

The first API test attempt exited 1 because the new recording logger test lacked `using Microsoft.Extensions.Logging;`; this compile error was corrected and the exact focused command then passed. The API test was rerun after deleting the unused billing DTO alias and again passed 5/5, exit 0, compiling the API and Entitlements dependency graph. Builds report the existing NuGet vulnerability-feed timeout (`NU1900`), SkiaSharp API obsolescence warnings, EF raw-SQL analyzer warnings, and lowercase generated migration type-name warnings. No new dependency was added.

## Boundaries and remaining status

- The only remaining `[Obsolete]` source marker is the old impersonation HTTP route. It remains intentionally available for external-client compatibility.
- Redis multi-host runtime acceptance, PostgreSQL integration acceptance, and the wider Shared Foundations DoD were not run or promoted by this stage. Historical DoD remains **2/37**.
- No Party-owned source, migrations, or database state was changed. Git provenance is not asserted because nested backend Git metadata access is still unavailable under the recorded environment restriction.
