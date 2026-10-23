# Stage 79 — Entitlements contact-sales validation

**Date:** 2026-10-15  
**State:** PASS for the corrected Entitlements module suite; full backend suite remains FAIL with independently identified environmental and pre-existing gaps.  
**Overall strict DoD:** 2/37 (5%), unchanged.

| Measure | Result |
|---|---:|
| Entitlements Release tests after fix | ✅ 353 passed; 0 failed; 0 skipped |
| Full backend Release test solution | ❌ Exit 1; mixed results and unresolved failures below |
| PostgreSQL / SQL Server / Oracle facts in the broad run | Skipped; provider opt-in was not set |
| Docker tests | Failed/skipped at Testcontainers boundary; user said skip Docker |
| Party source/tests/migrations/database changed | No |
| Strict acceptance DoD | 2/37 (5%) |

## Defect and correction

The existing security-focused tests for the public contact-sales form failed on malformed email, three known disposable domains, and a phone value longer than the test's 40-character contract. The validator only required a nonempty email and allowed 200-character phone values. It did not validate email syntax or disposable domains. Its message cap was also 200 even though the owning `PlatformLead.Message` field permits 4,000 characters.

`SubmitContactSalesLeadCommandValidator` now validates email syntax, rejects the domains already specified by its tests (`10minutemail.com`, `guerrillamail.com`, and `mailinator.com`), limits phone values to 40 characters, and matches the entity's 4,000-character message limit. No package, shared email framework, module boundary, persistence field, or public API shape was added. This domain list is deliberately described only as those three tested domains; it is not a comprehensive disposable-email catalogue.

Evidence: [SubmitContactSalesLeadCommandValidator.cs](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandValidator.cs:8), [SubmitContactSalesLeadCommandValidatorTests.cs](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Entitlements.Application.Tests/SubmitContactSalesLeadCommandValidatorTests.cs:1), and the current owning entity [PlatformLead.cs](D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs:20).

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`; Release; installed .NET SDK targeting `net10.0`.

| Command | Exit | Result |
|---|---:|---|
| `dotnet test SCRIPE-Backend\tests\Entitlements.Application.Tests\Entitlements.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` | 0 | Rebuilt affected project and passed **353/353**, 0 failed, 0 skipped; 22 seconds test duration. |
| `dotnet test SCRIPE-Backend\SCRIPE-Backend.slnx -c Release --no-build -m:1 -v:normal --logger 'console;verbosity=minimal'` | 1 | Completed broad suite with mixed outcomes. The source fix happened after this run, so its initial Entitlements result (348 passed, 5 failed of 353) is baseline evidence for the reproduced defect, not current status. |

The broad solution run's relevant observed results were:

| Suite | Observed result | Meaning |
|---|---|---|
| Core.Domain | 126 passed, 0 failed, 0 skipped | E2 unit evidence. |
| Core.Application | 331 passed, 0 failed, 0 skipped | E2 unit evidence. |
| Identity.Application | 347 passed, 0 failed, 0 skipped | E2 unit evidence. |
| API.IntegrationTests | 165 passed, 183 failed, 12 skipped (360 total) | Not a provider acceptance pass. The run encountered Testcontainers/Docker endpoint authentication failures. It also had a distinct `ModuleControllerFeatureProvider` catalog assertion: expected `ResourceSchedulingBooking`, absent from the loaded 20-label set. No attempt was made to install/use Docker. |
| Entitlements.Application.Tests before correction | 348 passed, 5 failed, 0 skipped (353 total) | Failures were exactly the validator defects described above; the complete suite passes after correction. |
| AuthorizationGates.Tests | 164 passed, 2 failed, 0 skipped (166 total) | Both failures identify Party-owned surfaces: `API.Controllers.PartiesController [HasPermission]` and `PartyKernel.Application.Queries.GetPartiesQueryHandler [HasPermission]`. Party code and its tests are outside this goal's edit boundary and remain unchanged. |
| API.UnitTests | 225 passed, 0 failed, 0 skipped | E2 unit evidence. |
| Finance.Application.Tests | 31 passed, 0 failed, 13 skipped (44 total) | All PostgreSQL and SQL Server acceptance facts were skipped in this invocation because no opt-in provider configuration was set. Stage 77's dedicated PostgreSQL Finance run remains separate historical E3 evidence. |
| OrganizationCore.Application.Tests | PostgreSQL, SQL Server, and Oracle acceptance facts skipped in this invocation | This broad command did not verify provider behavior. Dedicated earlier stages remain the evidence for previously executed PG/SQL Server cases; Oracle runtime remains unverified. |
| Venue.Application.Tests | 518 passed, 0 failed, 4 skipped (522 total) | Provider acceptance facts skipped in this invocation; unit/application evidence only. |

The restricted-runner solution test invocation exited 1 without stdout; a serial verbose retry showed VSTest timing out before testhost connected. The approved local runner then connected and produced the results above. A single backend full-suite attempt was made; no retry was made for Docker-dependent failures. No database connection or migration occurred in this stage. The full backend Release build is documented in Stage 78 (exit 0, 0 errors, 21 warnings), and the corrected Entitlements test command rebuilt its affected project after this change.

## Remaining failures and boundaries

The two authorization coverage failures are explicit protection gaps in Party-owned code/tests, but the goal forbids modifying Party source, tests, migrations, and database. They must be addressed by the Party owner or accepted as a documented owner action. The runtime module-label mismatch requires separate confirmation whether `ResourceSchedulingBooking` remains a registered public module label or the assertion is stale; this stage did not alter runtime registration or tests. Docker-dependent tests remain skipped per owner direction. Database integration facts in the broad run were not enabled and do not supersede dedicated provider acceptance reports.

This stage fixes a verified module-owned validation defect and produces E2 passing evidence for the full Entitlements test suite. It does not close a formal acceptance gate; strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is supported.
