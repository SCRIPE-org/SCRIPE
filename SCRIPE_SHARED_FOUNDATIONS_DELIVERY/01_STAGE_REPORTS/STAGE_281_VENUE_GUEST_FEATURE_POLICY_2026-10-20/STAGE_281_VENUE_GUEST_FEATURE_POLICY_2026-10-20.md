# Stage 281 — Venue guest-experience feature policy

**State:** COMPLETE for command feature-policy classification and guest cancellation gate behavior.

## Scope and finding

A full Core.Application test run exposed five Venue guest-experience commands that had neither `IRequireFeature` nor a documented exclusion. Source review found one actual gap: guest cancellation checked the venue's local guest-experience setting but did not require the tenant's current `Venue.GuestExperience.Enabled` entitlement. The guest controller validates the session and puts its tenant in `HttpContext.Items["GuestTenantId"]` before mediator dispatch; `CurrentUserService.TenantId` resolves that verified tenant for anonymous guest requests.

## Change and ownership

- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/GuestExperienceCommands.cs`: `CancelGuestReservationCommand` now implements `IRequireFeature` with `Venue.GuestExperience.Enabled`. The registered `FeatureCheckBehavior` rejects the command before its handler when the current tenant lacks the entitlement, including guest cancellation retries.
- `SCRIPE-Backend/src/Core/Core.Application/Common/FeatureGatePolicyRegistry.cs`: records explicit policies for the other four commands. Exchange checks after resolving the tenant from its validated bearer token; generate checks in its handler; send delegates to Generate before sending mail; revoke remains a permission-controlled, tenant-scoped credential cleanup even after feature disablement.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/GuestCancellationFeatureGateTests.cs`: verifies the disabled-entitlement path returns failure, does not invoke the cancellation handler, and checks the feature for the current tenant.

No migrations, database operations, project target changes, or Party-owned source changes were made.

## Verification

All commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, using the installed stable .NET SDK **10.0.400**, Release configuration, `--no-restore`; project target framework is `net10.0`.

| Check | Result |
|---|---|
| Core Application full suite: `& 'C:\Program Files\dotnet\dotnet.exe' exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --logger 'console;verbosity=minimal' -m:1 -nr:false -p:UseSharedCompilation=false` | Exit 0; **361 passed, 0 failed, 0 skipped**. This includes the all-command feature policy and boolean-feature-key checks. |
| Venue guest handler suite: `& 'C:\Program Files\dotnet\dotnet.exe' exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~GuestExperienceCommandHandlerTests' --logger 'console;verbosity=minimal' -m:1 -nr:false -p:UseSharedCompilation=false` | Exit 0; **20 passed, 0 failed, 0 skipped**. |
| New cancellation entitlement regression: `& 'C:\Program Files\dotnet\dotnet.exe' exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~GuestCancellationFeatureGateTests' --logger 'console;verbosity=minimal' -m:1 -nr:false -p:UseSharedCompilation=false` | Exit 0; **1 passed, 0 failed, 0 skipped**. |
| Guest tenant context: `& 'C:\Program Files\dotnet\dotnet.exe' exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\API.UnitTests\API.UnitTests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CurrentUserServiceGuestTenantIsolationTests' --logger 'console;verbosity=minimal' -m:1 -nr:false -p:UseSharedCompilation=false` | Exit 0; **13 passed, 0 failed, 0 skipped**. |

The Core, Venue, and API test project build graphs compiled successfully with **0 errors**. The installed .NET 11 preview SDK was not used for this final evidence; the repository target remains `net10.0` and no project target files changed. Existing obsolete-member and EF1002 warnings remain; NuGet vulnerability-feed access timed out (`NU1900`). No PostgreSQL connection or provider behavior was exercised by these tests.

## Status

The previously failing feature-policy architecture gate now passes in the full Core suite. Strict historical DoD remains **2/37**; this correction does not promote a legacy acceptance gate. PostgreSQL cancellation authorization remains NOT_RUNTIME_VERIFIED until the API test host can reach the guarded PostgreSQL target. SQL Server and Oracle runtime status is unchanged.
