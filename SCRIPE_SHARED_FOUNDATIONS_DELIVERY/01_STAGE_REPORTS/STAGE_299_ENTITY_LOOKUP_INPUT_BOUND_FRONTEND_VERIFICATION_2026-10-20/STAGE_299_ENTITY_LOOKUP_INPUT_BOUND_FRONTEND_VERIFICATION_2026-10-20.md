# STAGE 299 — Entity Lookup Input Bound and Frontend Verification

**State:** COMPLETE for this bounded slice.

**Actual stage scope:** Align the Custom Fields entity-reference search control with the 256-character limit already enforced by the shared backend entity-lookup registry, expose that constant through the Entity Lookup submodule's public API, and verify the changed frontend path.

**Decisions and ownership:** The shared lookup contract owns the maximum length (`ENTITY_LOOKUP_MAX_SEARCH_LENGTH`); the Custom Fields view consumes that contract. The backend registry rejects an oversized raw search before provider dispatch. This UI limit improves input behavior but is not a substitute for server-side validation.

**Files and real code changes:**

- `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/domain/entities/EntityLookup.ts` defines and documents the 256-character contract constant.
- `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/src/data/models/EntityLookupModel.ts` re-exports the constant for the existing data-model boundary.
- `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/entity-lookup/index.ts` publishes the constant through the submodule's existing public export barrel.
- `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferencePanel.tsx` imports through that public API and passes the contract constant as `maxLength` to the existing `CommandInput`.
- `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx` imports through the public API and verifies the rendered lookup input exposes the configured maximum.
- Backend counterpart from Stage 298: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs` and `Services/EntityLookupRegistry.cs`; boundary tests in `SCRIPE-Backend/tests/Core.Application.Tests/EntityLookupRegistryTests.cs`.

**Before → after behavior:** Before, the generic frontend lookup control accepted arbitrarily long input even though the shared backend now rejects raw searches over 256 characters; the constant was also imported from an internal domain path across a submodule boundary. After, the UI's shared design-system input presents the same limit and consumes it through the Entity Lookup public API, while the backend remains authoritative for all callers.

**Production adopter / module impact:** The existing non-Party Custom Fields entity-reference picker consumes the constant. No Party-owned source, test, migration, or UI was intentionally changed. Nested frontend Git metadata is inaccessible in this environment, so whole-worktree provenance/status was not independently verified in this stage.

**Security, architecture and Party compatibility:** This does not change authorization, scope, tenant filtering, searchable fields, or result shape. It preserves the existing module/submodule location and `CommandInput` design-system component. Party compatibility is unchanged; the shared backend limit applies to provider requests while Party remains responsible for its owned UI and caller behavior.

**PostgreSQL evidence:** Not applicable to this UI-boundary change. No database was accessed.

**Other provider status:** Not applicable. This stage makes no provider-specific change.

**Build and test evidence:**

- Frontend focused test, working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`: `& '.\node_modules\.bin\vitest.cmd' run 'src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx'`; **exit 0**, 1 file / **53 passed**, 0 failed. The first attempt hit a sandbox `EPERM` while Vitest renamed a temporary browser-client file before tests ran. The successful retry set `TEMP` and `TMP` to a temporary directory inside the workspace and removed that directory afterward.
- Frontend TypeScript, same working directory: `& '.\node_modules\.bin\tsc.cmd' --noEmit`; **exit 0**.
- Changed-file ESLint, same working directory: `& '.\node_modules\.bin\eslint.cmd' 'src/modules/custom-fields/custom-fields/entity-lookup/index.ts' 'src/modules/custom-fields/custom-fields/entity-lookup/src/domain/entities/EntityLookup.ts' 'src/modules/custom-fields/custom-fields/entity-lookup/src/data/models/EntityLookupModel.ts' 'src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferencePanel.tsx' 'src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx'`; **exit 0**, no diagnostics.
- Frontend production build, same working directory: `& '.\node_modules\.bin\next.cmd' build`; **exit 0** on Next.js 16.2.5. Compilation succeeded in 70 seconds, TypeScript completed in 2.1 minutes, and static-page generation completed **149/149**. The first sandboxed attempt failed before build completion because Turbopack could not start/connect to its local Node worker; one locally authorized retry completed successfully.
- Backend boundary verification recorded in Stage 298: stable .NET SDK 10.0.400; `dotnet test 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Core.Application.Tests\Core.Application.Tests.csproj' -c Release --no-restore -p:NoWarn=NU1900 --logger 'console;verbosity=minimal'`; **exit 0**, **365/365 passed**. NuGet vulnerability-feed status was suppressed for that invocation and is not verified.

**Known problems and unverified claims:** The complete frontend Vitest suite was not rerun after this focused change. No HTTP endpoint, database, authorization, provider, or Party-owned consumer behavior was exercised by this stage. The initial sandbox-specific Vitest and Turbopack failures had no passing assertions; the focused Vitest retry and locally authorized production build are the passing evidence.

**Acceptance IDs closed / still open:** No historical 37-gate acceptance ID is promoted by this stage. Shared lookup input length has focused E2 evidence; end-to-end search/security/provider gates remain as recorded in the acceptance ledger.

**Next stage dependencies and concrete owner actions:** None for this bounded UI slice. Continue with the highest-value open acceptance item from the current ledger; do not infer broader search completion from the input bound.
