# STAGE 52 — Provider Lookup Field-Level Security

**State:** PARTIAL

**Actual stage scope:** Closed the same restricted-field search/count/by-ID exposure pattern in the Identity user, Identity admin, and HRMS staff lookup providers, following the earlier OrganizationCore branch/team correction. This stage did not change PartyKernel.

**Decisions and ownership:** Each provider uses the existing Core `IRestrictedFieldsResolver` and checks restrictions under its owning resource (`users`, `admins`, `staffmembers`). Search is suppressed before repository access when a restricted field participates in matching, sorting, or the fixed projection. By-ID resolution is suppressed when a restricted field is required for the label or fixed status field. HRMS masks `JobTitle` when that field alone is restricted. No shared FLS abstraction or new persistence layer was introduced.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityUserLookupProvider.cs`: checks user field restrictions before search/count and by-ID repository calls.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityAdminLookupProvider.cs`: applies the equivalent checks using the `admins` resource.
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsStaffLookupProvider.cs`: blocks matching/count when protected search fields are restricted, prevents resolving protected labels, and omits restricted `JobTitle` from both projections.
- Corresponding tests in `tests/Identity.Application.Tests/IdentityUserLookupProviderTests.cs`, `tests/Identity.Application.Tests/IdentityAdminLookupProviderTests.cs`, and `tests/Hrms.Application.Tests/Services/HrmsStaffLookupProviderTests.cs` verify blocked repository calls and masking behavior.
- `tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs` updates provider construction for the existing resolver dependency.
- `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/modules/custom-fields/custom-fields-reference-lookups.ts` adds a field-access note to the existing lookup documentation page; the English, Arabic, German, Spanish, French, Russian, and Chinese locale files provide matching localized content.

**Before → after behavior:** Before, the shared lookup dispatcher’s generic FLS resource did not necessarily match module-specific resources, so provider search predicates, counts, and projections could use fields restricted under the owning resource. Now the affected providers query the owning resource’s restrictions themselves. A protected search field returns an empty page/count without invoking the repository. A protected display field cannot be resolved by ID. HRMS `JobTitle` is omitted when restricted.

**Production adopter / module impact:** Identity users, Identity admins, and HRMS staff are existing lookup providers registered through the current application composition. Their own repositories and tenant filters remain the data owners. OrganizationCore branch/team FLS is covered separately in Stage 51. No Party files were edited in this slice. The isolated backend checkout has pre-existing PartyKernel diffs; their provenance is not established here. The active Party checkout was not inspected or modified.

**Security, architecture and Party compatibility:** The fix adds no cross-module repository/context access, DTO change, migration, or global middleware behavior. It relies on the existing Core resolver contract and performs provider-local checks before sensitive matching and projection. This stage made no Party changes; full Party worktree isolation is not certified by this report. Full authenticated HTTP dispatch and authorization ordering remain unverified.

**PostgreSQL evidence:** No Identity or HRMS PostgreSQL acceptance test was executed for this stage. The provider FLS checks run before repository access and are covered by unit tests; this is not PostgreSQL runtime proof. OrganizationCore’s separate PostgreSQL evidence is in Stage 51. No database was migrated or seeded for this stage.

**Other provider status:** SQL Server NOT_RUN; Oracle NOT_RUN. No provider-specific SQL was added.

**Build and test evidence:** The following executions completed in the current implementation session; no output log files were generated:

| Command | Result |
|---|---|
| `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-restore --filter 'FullyQualifiedName~IdentityUserLookupProviderTests|FullyQualifiedName~IdentityAdminLookupProviderTests' --logger "console;verbosity=minimal" -m:1` | 58 passed, 0 failed, 0 skipped. |
| `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-build --no-restore --logger "console;verbosity=minimal" -m:1` | 347 passed, 0 failed. |
| `dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj --no-restore --filter FullyQualifiedName~HrmsStaffLookupProviderTests --logger "console;verbosity=minimal" -m:1` | 22 passed, 0 failed, 0 skipped. |
| `dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj --no-build --no-restore --logger "console;verbosity=minimal" -m:1` | 253 passed, 0 failed. |
| `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore --filter FullyQualifiedName~EntityExistenceRegistryCompletenessTests --logger "console;verbosity=minimal" -m:1` | 7 passed, 0 failed. |
| `pnpm exec vitest run src/modules/shared/docs/src/locales/pages/custom-fields/customFieldsDocs.locale.test.ts --reporter=dot` | 7 passed, 0 failed; localized docs keys/content verified. |
| `node .\node_modules\typescript\bin\tsc --noEmit` | Exit 0; frontend TypeScript check passed. |

**Checkpoint rerun:** A later bounded no-build rerun of the Identity provider tests used `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-build --no-restore --filter 'FullyQualifiedName~IdentityUserLookupProviderTests|FullyQualifiedName~IdentityAdminLookupProviderTests' --logger "console;verbosity=minimal" -m:1`. VSTest failed to connect to its testhost after 90 seconds (exit 1) before reporting any test results. This attempt is not a test failure or pass. The HRMS and API reruns did not start because execution stopped on the first command. No retry was made under the unchanged condition.

The equivalent package-wrapper typecheck command `pnpm exec tsc --noEmit` failed before starting TypeScript because the wrapper reported `unable to open database file` (exit 1). Running the already-installed TypeScript binary directly completed successfully as shown above; no dependency installation or lockfile change was made.

**Known problems and unverified claims:** No PostgreSQL-backed Identity/HRMS FLS assertion was run, and these tests do not prove the full HTTP middleware/controller path or all authenticated roles. A bounded source inventory found no additional registered non-Party `IEntityLookupProvider`; Party providers and non-lookup endpoints are outside this stage. The full backend Release solution build remains subject to the earlier restore-graph blocker; this stage’s test projects compiled through their test commands.

**Acceptance IDs closed / still open:** `SRCH-04` gains E2 provider-level evidence for Identity and HRMS; remains PARTIAL platform-wide. `SRCH-03`, `SRCH-06`, `PARTY-01`, all database/provider-wide gates, and overall strict DoD remain open. Strict DoD stays **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** The current registered non-Party lookup provider inventory is covered across Stages 51–52; continue with the host HTTP FLS path only if an isolated integration setup can exercise it without shared-database effects. Then prioritize independent database-backed idempotency/reliability gaps. Do not describe Identity/HRMS providers as PostgreSQL-verified until those exact module paths have live PostgreSQL assertions.
